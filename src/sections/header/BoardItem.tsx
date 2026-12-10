import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useDraggable } from "../../components/useDraggable";

interface BoardItemProps {
  className: string;
  x: number;
  y: number;
  rotate?: number;
  children: ReactNode;
  as?: "div" | "figure";
  draggable?: boolean;
  ariaHidden?: boolean;
}

/**
 * A note, photo, or sticker pinned to the home board. On desktop it is placed at
 * (x, y) in the 1440×900 board coordinate space and can be dragged around with a
 * mouse or pen. Touch and the stacked mobile layout keep normal scrolling.
 */
const BoardItem = ({
  className,
  x,
  y,
  rotate = 0,
  children,
  as: Tag = "div",
  draggable = true,
  ariaHidden,
}: BoardItemProps) => {
  const element = useRef<HTMLElement | null>(null);
  const drag = useDraggable(element, draggable);

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        element.current = node;
      }}
      className={`board-item ${className}`}
      style={{ "--x": `${x}px`, "--y": `${y}px`, "--r": `${rotate}deg` } as CSSProperties}
      data-draggable={draggable}
      aria-hidden={ariaHidden}
      onPointerDown={drag.onPointerDown}
      onDragStart={drag.onDragStart}
    >
      {children}
    </Tag>
  );
};

export default BoardItem;
