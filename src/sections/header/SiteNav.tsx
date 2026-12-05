import { useEffect, useRef, useState } from "react";
import { socialLinks } from "../contact/links";
import BubbleLink from "./BubbleLink";
import "./SiteNav.css";

const socialOrder = ["GitHub", "Email Isaac", "YouTube", "LinkedIn"];
const navSocialLinks = [...socialLinks].sort(
  (a, b) => socialOrder.indexOf(a.label) - socialOrder.indexOf(b.label),
);

const SiteNav = () => {
  const dock = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [peek, setPeek] = useState(false);
  const open = !scrolled || hovered || focused || peek;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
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
  }, []);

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
    <BubbleLink href="#projects" label="Projects" />
    <BubbleLink href="#experiences" label="Experience" />
    <span className="site-nav__divider" aria-hidden="true" />
    <div className="site-nav__social" role="group" aria-label="Social links">
      {navSocialLinks.map(({ label, href, icon: Icon }) => (
        <BubbleLink
          key={label}
          href={href}
          label={label}
          icon={<Icon aria-hidden="true" />}
          external={!href.startsWith("mailto:")}
        />
      ))}
    </div>
      </nav>
    </div>
  );
};

export default SiteNav;
