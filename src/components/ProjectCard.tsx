import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "../types";
import ProjectPointer from "./ProjectPointer";
import { projectHref } from "../navigation/ProjectNavigation";

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const card = useRef<HTMLAnchorElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const point = useRef({ x: 0, y: 0 });
  const dismissedByKeyboard = useRef(false);
  const [mode, setMode] = useState<"pointer" | "focus" | null>(null);

  useLayoutEffect(() => {
    const imageFrame = frame.current;
    const link = card.current;
    if (!imageFrame || !link) return;
    const resize = () => {
      const gap = parseFloat(getComputedStyle(link).getPropertyValue("--feed-gap")) || 0;
      link.style.gridRowEnd = `span ${Math.ceil(imageFrame.getBoundingClientRect().height + gap)}`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(imageFrame);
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
      aria-label={`${project.title}: ${project.desc}`}
      onClick={() => setMode(null)}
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
      <div ref={frame} className="project-card__frame">
        <img
          src={project.source[0]}
          alt={`${project.title} preview`}
          loading="lazy"
          decoding="async"
        />
      </div>
      {mode && <ProjectPointer project={project} point={point} mode={mode} />}
    </a>
  );
};

export default ProjectCard;
