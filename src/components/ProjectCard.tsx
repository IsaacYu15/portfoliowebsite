import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "../types";
import ProjectPointer from "./ProjectPointer";
import { projectHref } from "../navigation/ProjectNavigation";
import { imageProps } from "../media";

interface ProjectCardProps {
  project: Project;
}

/** Start year + type, e.g. duration "Mar 2025 - Sep 2025" → "2025 – Hack the North". */
const projectMeta = ({ duration, type }: Project) => {
  const startYear = duration?.match(/\d{4}/)?.[0];
  return [startYear, type].filter(Boolean).join(" – ");
};

const ProjectCard = ({ project }: ProjectCardProps) => {
  const card = useRef<HTMLAnchorElement>(null);
  const point = useRef({ x: 0, y: 0 });
  const dismissedByKeyboard = useRef(false);
  const [mode, setMode] = useState<"pointer" | "focus" | null>(null);
  const meta = projectMeta(project);

  useLayoutEffect(() => {
    const link = card.current;
    if (!link) return;
    const resize = () => {
      const gap = parseFloat(getComputedStyle(link).getPropertyValue("--feed-gap")) || 0;
      link.style.gridRowEnd = `span ${Math.ceil(link.getBoundingClientRect().height + gap)}`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(link);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mode) return;
    const dismiss = () => setMode(null);
    const onScroll = () => {
      if (mode === "pointer") {
        const underPointer = document.elementFromPoint(point.current.x, point.current.y);
        if (underPointer && card.current?.contains(underPointer)) return;
      }
      dismiss();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissedByKeyboard.current = true;
        dismiss();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [mode]);

  return (
    <a
      ref={card}
      className="project-card"
      href={projectHref(project.slug)}
      data-project-slug={project.slug}
      data-cursor={mode === "pointer"}
      aria-label={`${project.title}: ${project.desc}`}
      draggable={false}
      onClick={(event) => {
        // Selecting caption text shouldn't open the project on mouse-up.
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed &&
            event.currentTarget.contains(selection.anchorNode)) {
          event.preventDefault();
          return;
        }
        setMode(null);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        dismissedByKeyboard.current = false;
        point.current = { x: event.clientX, y: event.clientY };
        setMode("pointer");
      }}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        point.current = { x: event.clientX, y: event.clientY };
        if (mode !== "pointer" && !dismissedByKeyboard.current) setMode("pointer");
      }}
      onPointerLeave={() => {
        dismissedByKeyboard.current = false;
        if (mode === "pointer") setMode(null);
      }}
      onFocus={(event) => {
        if (!event.currentTarget.matches(":focus-visible")) return;
        dismissedByKeyboard.current = false;
        const bounds = event.currentTarget.getBoundingClientRect();
        point.current = {
          x: bounds.left + Math.min(bounds.width / 2, 160),
          y: Math.min(bounds.top + 80, window.innerHeight - 80),
        };
        setMode("focus");
      }}
      onBlur={() => setMode(null)}
    >
      <div className="project-card__frame">
        <img
          {...imageProps(project.source[0])}
          alt={`${project.title} preview`}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
      <div className="project-card__caption">
        {meta && <p className="project-card__date">{meta}</p>}
        <p className="project-card__desc">{project.desc}</p>
      </div>
      {mode && <ProjectPointer project={project} point={point} mode={mode} />}
    </a>
  );
};

export default ProjectCard;
