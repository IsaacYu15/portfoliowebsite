import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import type { Project } from "../types";
import "./ProjectPointer.css";

interface ProjectPointerProps {
  project: Project;
  point: RefObject<{ x: number; y: number }>;
  mode: "pointer" | "focus";
}

const ProjectPointer = ({ project, point, mode }: ProjectPointerProps) => {
  const label = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = label.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = element.offsetWidth;
    let height = element.offsetHeight;
    const target = () => {
      const cursor = point.current || { x: 0, y: 0 };
      const x = cursor.x + width + 20 > window.innerWidth
        ? cursor.x - width - 20
        : cursor.x + 20;
      const y = cursor.y + height + 24 > window.innerHeight
        ? cursor.y - height - 24
        : cursor.y + 24;
      return {
        x: Math.max(12, Math.min(x, window.innerWidth - width - 12)),
        y: Math.max(12, Math.min(y, window.innerHeight - height - 12)),
      };
    };
    const current = target();
    const paint = () => {
      element.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
    };
    paint();
    const observer = new ResizeObserver(() => {
      width = element.offsetWidth;
      height = element.offsetHeight;
    });
    observer.observe(element);
    let previousTime = performance.now();
    let animationFrame = 0;
    const follow = (now: number) => {
      const next = target();
      const factor = preference.matches || mode === "focus"
        ? 1
        : 1 - Math.exp(-Math.min(now - previousTime, 64) / 80);
      current.x += (next.x - current.x) * factor;
      current.y += (next.y - current.y) * factor;
      previousTime = now;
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
    <span ref={label} className="project-pointer" aria-hidden="true" data-mode={mode}>
      <span className="project-pointer__title">{project.title}</span>
    </span>
  );
};

export default ProjectPointer;
