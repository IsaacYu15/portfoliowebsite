import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import type { Project } from "../types";
import "./ProjectPointer.css";

interface ProjectPointerProps {
  project: Project;
  point: RefObject<{ x: number; y: number }>;
  mode: "pointer" | "focus";
}

/**
 * A FigJam-style multiplayer cursor with a name tag. In pointer mode it replaces
 * the system cursor over a project card; in focus mode it sits on the card.
 */
const ProjectPointer = ({ project, point, mode }: ProjectPointerProps) => {
  const cursor = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = cursor.current;
    if (!element) return;
    let width = element.offsetWidth;
    let height = element.offsetHeight;
    const paint = () => {
      const { x, y } = point.current || { x: 0, y: 0 };
      const left = Math.max(4, Math.min(x - 2, window.innerWidth - width - 4));
      const top = Math.max(4, Math.min(y - 2, window.innerHeight - height - 4));
      element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    };
    paint();
    const observer = new ResizeObserver(() => {
      width = element.offsetWidth;
      height = element.offsetHeight;
    });
    observer.observe(element);
    let animationFrame = 0;
    const follow = () => {
      paint();
      animationFrame = requestAnimationFrame(follow);
    };
    animationFrame = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, [mode, point]);

  return (
    <span
      ref={cursor}
      className="project-pointer"
      aria-hidden="true"
      data-mode={mode}
      data-project={project.slug}
    >
      <svg viewBox="0 0 22 30" focusable="false">
        <path d="M1 1 L1 25 L7.5 18.5 L12 29 L16.5 27 L12 16.5 L20.5 16.5 Z" />
      </svg>
      <span className="project-pointer__tag">view project</span>
    </span>
  );
};

export default ProjectPointer;
