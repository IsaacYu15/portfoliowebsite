import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./WordMorph.css";

interface WordMorphProps {
  word: string;
  effect: "shapes" | "graph";
}

interface Geometry {
  width: number;
  height: number;
  points: { x: number; y: number; size: number }[];
}

const colors = ["#2454eb", "#e5b63a", "#7da6ff", "#83ad92", "#2454eb", "#7da6ff"];

const WordMorph = ({ word, effect }: WordMorphProps) => {
  const trigger = useRef<HTMLButtonElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const pointerType = useRef("");
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<
    "text" | "morphing" | "symbols" | "restoring"
  >("text");
  const [reducedMotion, setReducedMotion] = useState(false);
  const visualActive = phase === "morphing" || phase === "symbols";
  const transitionDuration = reducedMotion
    ? 0
    : (word.length - 1) * 40 + (effect === "graph" ? 280 : 240);
  const [geometry, setGeometry] = useState<Geometry>({
    width: 1,
    height: 1,
    points: [],
  });
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (phase === "text" && active) setPhase("morphing");
    if (phase === "symbols" && !active) setPhase("restoring");
  }, [active, phase]);

  useEffect(() => {
    if (phase !== "morphing" && phase !== "restoring") return;
    const timer = window.setTimeout(() => {
      setPhase(phase === "morphing" ? "symbols" : "text");
    }, transitionDuration);
    return () => window.clearTimeout(timer);
  }, [phase, transitionDuration]);

  useLayoutEffect(() => {
    const button = trigger.current;
    if (!button) return;
    let mounted = true;
    const measure = () => {
      if (!mounted) return;
      const bounds = button.getBoundingClientRect();
      setGeometry({
        width: bounds.width || 1,
        height: bounds.height || 1,
        points: Array.from(word, (_, index) => {
          const letter = letters.current[index]?.getBoundingClientRect();
          return {
            x: letter ? letter.left - bounds.left + letter.width / 2 : 0,
            y: bounds.height * (effect === "graph"
              ? ([0.4, 0.64, 0.34, 0.58, 0.4, 0.68, 0.35, 0.56, 0.4][index % 9] ?? 0.5)
              : 0.5),
            size: Math.max(2, Math.min(8, (letter?.width || 12) * 0.34)),
          };
        }),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    void document.fonts.ready.then(measure);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [word, effect]);

  useEffect(() => {
    if (!active) return;
    const dismiss = () => setActive(false);
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const outside = (event: PointerEvent) => {
      if (!trigger.current?.contains(event.target as Node)) dismiss();
    };
    document.addEventListener("keydown", keyDown);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", dismiss, true);
    return () => {
      document.removeEventListener("keydown", keyDown);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", dismiss, true);
    };
  }, [active]);

  const edges = geometry.points.flatMap((point, index, points) => {
    const next = points[index + 1];
    const branch = index % 3 === 0 ? points[index + 2] : undefined;
    return [next, branch].flatMap((end, branchIndex) => end ? [{
      key: `${index}-${branchIndex}`,
      path: `M${point.x} ${point.y}L${end.x} ${end.y}`,
      delay: (index + 1 + branchIndex) * 40,
    }] : []);
  });

  return (
    <span className="word-morph">
      <button
        ref={trigger}
        type="button"
        className={`word-morph__trigger word-morph__trigger--${effect}`}
        data-active={visualActive}
        data-phase={phase}
        aria-label={word}
        aria-pressed={active}
        onPointerDown={(event) => {
          pointerType.current = event.pointerType;
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") setActive(true);
        }}
        onPointerLeave={() => {
          if (!trigger.current?.matches(":focus-visible")) setActive(false);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setActive(true);
        }}
        onBlur={() => setActive(false)}
        onClick={(event) => {
          if (pointerType.current === "touch" || event.detail === 0) {
            setActive((current) => !current);
          } else {
            setActive(true);
          }
        }}
      >
        <em aria-hidden="true" className="word-morph__letters">
          {Array.from(word, (letter, index) => (
            <span
              key={`${index}-${letter}`}
              ref={(element) => {
                letters.current[index] = element;
              }}
              className="word-morph__letter"
              style={{ "--morph-delay": `${index * 40}ms` } as CSSProperties}
            >
              {letter}
            </span>
          ))}
        </em>
        <svg
          className="word-morph__symbols"
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          aria-hidden="true"
          focusable="false"
          fill="none"
        >
          {effect === "graph" && edges.map((edge) => (
            <path
              key={edge.key}
              className="word-morph__edge"
              d={edge.path}
              pathLength="1"
              stroke="#8ba7ee"
              strokeWidth="1.2"
              style={{ "--morph-delay": `${edge.delay}ms` } as CSSProperties}
            />
          ))}
          {geometry.points.map((point, index) => {
            const size = point.size;
            return (
              <g key={index} transform={`translate(${point.x} ${point.y})`}>
                <g
                  className="word-morph__symbol"
                  style={{ "--morph-delay": `${index * 40}ms` } as CSSProperties}
                  fill={colors[index % colors.length]}
                >
                  {effect === "graph" ? (
                    <circle
                      r={Math.min(size, index % 3 === 0 ? 4.5 : 3.2)}
                      fill={index % 3 === 0 ? "#2454eb" : "white"}
                      stroke="#2454eb"
                      strokeWidth="1.3"
                    />
                  ) : index % 6 === 0 ? (
                    <circle r={size} />
                  ) : index % 6 === 1 ? (
                    <rect x={-size} y={-size} width={size * 2} height={size * 2} rx="1" />
                  ) : index % 6 === 2 ? (
                    <path d={`M0 ${-size}L${size} ${size}H${-size}Z`} />
                  ) : index % 6 === 3 ? (
                    <path d={`M0 ${-size}L${size} 0L0 ${size}L${-size} 0Z`} />
                  ) : index % 6 === 4 ? (
                    <path d={`M${-size} 0H${size}M0 ${-size}V${size}`} stroke="#2454eb" strokeWidth="2" />
                  ) : (
                    <circle r={size} fill="none" stroke="#7da6ff" strokeWidth="2" />
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      </button>
    </span>
  );
};

export default WordMorph;
