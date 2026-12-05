import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import "./PageTransition.css";

type Route =
  | { kind: "home"; anchor: string }
  | { kind: "project"; slug: string };

interface Position {
  left: number;
  top: number;
}

interface NavigationState {
  route: Route;
}

const NavigationContext = createContext<NavigationState | null>(null);
const homeAnchors = new Set(["#projects", "#experiences", "#header", "#contact"]);
const entryKey = "portfolioEntry";
let nextEntry = 0;
const createEntry = () => `portfolio-${Date.now()}-${nextEntry++}`;

export const projectHref = (slug: string) => `#/projects/${encodeURIComponent(slug)}`;

const readRoute = (): Route => {
  const match = /^#\/projects\/([^/]+)\/?$/.exec(window.location.hash);
  if (match?.[1]) {
    try {
      return { kind: "project", slug: decodeURIComponent(match[1]) };
    } catch {
      return { kind: "project", slug: "" };
    }
  }
  return { kind: "home", anchor: window.location.hash.slice(1) };
};

export const useProjectNavigation = () => {
  const value = useContext(NavigationContext);
  if (!value) throw new Error("Project navigation must be used inside its provider.");
  return value;
};

export const ProjectNavigationProvider = ({ children }: { children: ReactNode }) => {
  const [route, setRoute] = useState<Route>(readRoute);
  const currentRoute = useRef(route);

  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let currentEntry: string = history.state?.[entryKey] || createEntry();
    let renderedEntry = currentEntry;
    history.replaceState({ ...history.state, [entryKey]: currentEntry }, "", location.href);
    let currentUrl = location.href;
    const positions = new Map<string, Position>();
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    let sequence = 0;
    let stopped = false;

    const savePosition = () => {
      const position = { left: window.scrollX, top: window.scrollY };
      positions.set(renderedEntry, position);
    };
    const onMotionChange = () => {
      if (preference.matches) animation?.finish();
    };

    const changePage = (next: Route, position?: Position) => {
      const token = ++sequence;
      const entry = currentEntry;
      const view = document.querySelector<HTMLElement>("[data-page-view]");
      const currentOpacity = view ? getComputedStyle(view).opacity : "1";
      animation?.cancel();
      animation = undefined;
      const previous = currentRoute.current;
      const selectedSlug = next.kind === "project"
        ? next.slug
        : previous.kind === "project" ? previous.slug : null;
      const pageChanged = previous.kind !== next.kind ||
        (previous.kind === "project" && next.kind === "project" && previous.slug !== next.slug);

      const commit = () => {
        if (stopped || token !== sequence) return;
        flushSync(() => setRoute(next));
        currentRoute.current = next;
        renderedEntry = entry;
        if (position) {
          window.scrollTo({ ...position, behavior: "instant" });
        } else if (next.kind === "home" && next.anchor) {
          const target = document.getElementById(next.anchor);
          if (target) target.scrollIntoView({
            behavior: pageChanged || preference.matches ? "instant" : "smooth",
            block: "start",
          });
          else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        if (pageChanged) {
          const focusTarget = next.kind === "project"
            ? document.querySelector<HTMLElement>(".project-detail__title")
            : selectedSlug && position
              ? [...document.querySelectorAll<HTMLElement>("[data-project-slug]")]
                .find((element) => element.dataset.projectSlug === selectedSlug)
              : null;
          focusTarget?.focus({ preventScroll: true });
        }
      };
      const cleanup = () => {
        if (token !== sequence) return;
        view?.style.removeProperty("opacity");
        animation?.cancel();
        animation = undefined;
        view?.removeAttribute("data-navigating");
        view?.removeAttribute("aria-busy");
      };
      if (!pageChanged || preference.matches || !view || typeof view.animate !== "function") {
        commit();
        cleanup();
        return;
      }
      view.style.opacity = currentOpacity;
      view.setAttribute("data-navigating", "true");
      view.setAttribute("aria-busy", "true");
      const fade = async () => {
        try {
          animation = view.animate(
            [{ opacity: currentOpacity }, { opacity: 0 }],
            { duration: 150, easing: "ease-out", fill: "forwards" },
          );
          await animation.finished;
          if (stopped || token !== sequence) return;
          view.style.opacity = "0";
          animation.cancel();
          animation = undefined;
          commit();
          if (!preference.matches) {
            animation = view.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              { duration: 240, easing: "ease-in", fill: "forwards" },
            );
            await animation.finished;
          }
        } catch {
          if (!stopped && token === sequence) commit();
        } finally {
          if (!stopped) cleanup();
        }
      };
      void fade();
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.altKey || event.shiftKey) return;
      const anchor = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[href]")
        : null;
      if (!anchor || anchor.hasAttribute("download") ||
          (anchor.target && anchor.target !== "_self")) return;
      const href = anchor.getAttribute("href") || "";
      if (!href.startsWith("#/projects/") && !homeAnchors.has(href)) return;
      event.preventDefault();
      savePosition();
      if (href !== location.hash) {
        currentEntry = createEntry();
        history.pushState({ [entryKey]: currentEntry }, "", href);
      }
      currentUrl = location.href;
      changePage(readRoute());
    };

    const onHistory = () => {
      if (location.href === currentUrl) return;
      savePosition();
      currentEntry = history.state?.[entryKey] || createEntry();
      history.replaceState({ ...history.state, [entryKey]: currentEntry }, "", location.href);
      currentUrl = location.href;
      changePage(readRoute(), positions.get(currentEntry));
    };

    const initial = currentRoute.current;
    if (initial.kind === "project") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } else if (initial.anchor) {
      document.getElementById(initial.anchor)?.scrollIntoView({ behavior: "instant" });
    }
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    preference.addEventListener("change", onMotionChange);
    return () => {
      stopped = true;
      sequence += 1;
      animation?.cancel();
      const view = document.querySelector<HTMLElement>("[data-page-view]");
      view?.style.removeProperty("opacity");
      view?.removeAttribute("data-navigating");
      view?.removeAttribute("aria-busy");
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
      preference.removeEventListener("change", onMotionChange);
      history.scrollRestoration = previousRestoration;
    };
  }, []);

  return (
    <NavigationContext.Provider value={{ route }}>
      {children}
    </NavigationContext.Provider>
  );
};
