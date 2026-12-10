import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

/** Dragging is a desktop, mouse/pen interaction; touch keeps normal scrolling. */
export const DRAG_QUERY = "(min-width: 961px)";
const DRAG_THRESHOLD = 4;
/** Pressing on text selects it; items are dragged from their paper/edges instead. */
const TEXT_TARGETS = "p, h1, li, figcaption, time, strong, button";
let topLayer = 20;

/**
 * Lets an element be dragged around with `translate`, FigJam-style.
 * - Movement is clamped to the nearest `[data-drag-bounds]` ancestor (if any).
 * - Inside the scaled home board, pointer movement is divided by `--board-scale`.
 * - The click that ends a drag is swallowed so links inside don't fire.
 */
export function useDraggable<T extends HTMLElement>(
  element: RefObject<T | null>,
  enabled = true,
) {
  const offset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const query = window.matchMedia(DRAG_QUERY);
    const reset = () => {
      offset.current = { x: 0, y: 0 };
      element.current?.style.removeProperty("translate");
      element.current?.style.removeProperty("z-index");
    };
    query.addEventListener("change", reset);
    return () => query.removeEventListener("change", reset);
  }, [element]);

  const onPointerDown = (event: ReactPointerEvent<T>) => {
    const item = element.current;
    if (!enabled || !item || event.pointerType === "touch" || event.button !== 0 ||
        !window.matchMedia(DRAG_QUERY).matches) return;
    const textTarget = (event.target as Element).closest(TEXT_TARGETS);
    if (textTarget && item.contains(textTarget)) return;
    // Stop the gesture from turning into a text selection while dragging.
    event.preventDefault();
    window.getSelection()?.removeAllRanges();
    document.documentElement.dataset.boardDragging = "true";

    const board = item.closest<HTMLElement>(".board");
    const scale = board
      ? parseFloat(getComputedStyle(board).getPropertyValue("--board-scale")) || 1
      : 1;
    const bounds = item.parentElement?.closest<HTMLElement>("[data-drag-bounds]");
    const startPointer = { x: event.clientX, y: event.clientY };
    const startOffset = { ...offset.current };
    const itemBox = item.getBoundingClientRect();
    const boundsBox = bounds?.getBoundingClientRect();
    const limits = boundsBox ? {
      minX: Math.min(0, boundsBox.left - itemBox.left),
      maxX: Math.max(0, boundsBox.right - itemBox.right),
      minY: Math.min(0, boundsBox.top - itemBox.top),
      maxY: Math.max(0, boundsBox.bottom - itemBox.bottom),
    } : { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity };
    let dragging = false;

    const onMove = (move: PointerEvent) => {
      const dx = Math.min(limits.maxX, Math.max(limits.minX, move.clientX - startPointer.x));
      const dy = Math.min(limits.maxY, Math.max(limits.minY, move.clientY - startPointer.y));
      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        dragging = true;
        item.dataset.dragging = "true";
        item.style.zIndex = String(++topLayer);
      }
      move.preventDefault();
      offset.current = {
        x: startOffset.x + dx / scale,
        y: startOffset.y + dy / scale,
      };
      item.style.translate = `${offset.current.x}px ${offset.current.y}px`;
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      delete document.documentElement.dataset.boardDragging;
      if (!dragging) return;
      delete item.dataset.dragging;
      const swallow = (click: MouseEvent) => {
        click.preventDefault();
        click.stopPropagation();
      };
      item.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => item.removeEventListener("click", swallow, { capture: true }), 0);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  return {
    onPointerDown,
    onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
  };
}
