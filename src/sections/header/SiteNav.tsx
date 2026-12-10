import { useEffect, useRef, useState } from "react";
import { useProjectNavigation } from "../../navigation/ProjectNavigation";
import BubbleLink from "./BubbleLink";
import "./SiteNav.css";

const SiteNav = () => {
  const dock = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [peek, setPeek] = useState(false);
  const [section, setSection] = useState<"home" | "projects">("home");
  const { route } = useProjectNavigation();
  // On the home page the nav starts open; on project pages it starts tucked away.
  const open = (route.kind === "home" && !scrolled) || hovered || focused || peek;
  const active = route.kind === "home" ? section : null;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
      const projects = document.getElementById("projects");
      setSection(
        projects && projects.getBoundingClientRect().top <= window.innerHeight * 0.45
          ? "projects"
          : "home",
      );
      setHovered(false);
      setPeek(false);
    };
    const onOutsidePointer = (event: PointerEvent) => {
      if (!dock.current?.contains(event.target as Node)) {
        setPeek(false);
        setHovered(false);
        setFocused(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onOutsidePointer);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onOutsidePointer);
    };
  }, [route]);

  return (
    <div
      ref={dock}
      className="nav-dock"
      data-open={open}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={() => setFocused(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setPeek(false);
          setHovered(false);
          setFocused(false);
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        }
      }}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setPeek(false);
      }}
    >
      <button
        className="nav-dock__notch"
        type="button"
        aria-label="Show navigation"
        aria-expanded={open}
        aria-controls="main-navigation"
        tabIndex={-1}
        onClick={() => setPeek((current) => !current)}
      >
        <span aria-hidden="true" />
      </button>
      <nav id="main-navigation" className="site-nav" aria-label="Main navigation">
        <BubbleLink href="#header" label="Home" active={active === "home"} />
        <BubbleLink href="#projects" label="Projects" active={active === "projects"} />
      </nav>
    </div>
  );
};

export default SiteNav;
