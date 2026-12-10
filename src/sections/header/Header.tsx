import { useLayoutEffect, useRef, useState } from "react";
import BoardItem from "./BoardItem";
import WordMorph from "./WordMorph";
import portrait from "../../assets/portrait-overlook.jpg";
import waterloo from "../../assets/company/UWaterloo.jpeg";
import experiences from "../experiences/data";
import "./Header.css";

const BOARD_WIDTH = 1440;
const BOARD_HEIGHT = 900;
/** Below this the board would get too small to read; it overflows instead. */
const MIN_SCALE = 0.6;
const newestFirst = [...experiences].reverse();
const experienceKey = ({ company, position }: (typeof experiences)[number]) =>
  `${company}-${position}`;

const Goose = () => (
  <svg viewBox="-48 -48 96 100" aria-hidden="true" focusable="false">
    <path
      className="board-sticker__outline"
      d="M-34 14 L-26 8 C-18 0 -4 -2 6 0 C10 -10 12 -24 14 -32 C15 -38 20 -42 25 -40 C28 -39 30 -37 31 -35 L40 -33 L31 -30 C27 -28 24 -24 22 -16 C20 -6 22 2 26 8 C32 16 30 28 16 30 L-16 30 C-28 30 -34 24 -34 14 Z M-6 30 L-6 42 M8 30 L8 42"
    />
    <path
      className="board-sticker__line"
      d="M-34 14 L-26 8 C-18 0 -4 -2 6 0 C10 -10 12 -24 14 -32 C15 -38 20 -42 25 -40 C28 -39 30 -37 31 -35 L31 -30 C27 -28 24 -24 22 -16 C20 -6 22 2 26 8 C32 16 30 28 16 30 L-16 30 C-28 30 -34 24 -34 14 Z"
    />
    <path className="board-sticker__line" d="M-18 15 C-8 8 6 10 14 19" />
    <path className="board-sticker__line" d="M19 -27 C21 -23 24 -23 26 -27" />
    <path className="board-sticker__line" d="M-4 30 L-6 41 L-12 43 M-6 41 L-1 43 M8 30 L8 41 L2 43 M8 41 L13 43" />
    <path d="M31 -35 L40 -33 L31 -30 Z" fill="#f3a43b" stroke="#232222" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="25" cy="-35" r="1.8" fill="#232222" />
  </svg>
);

const Header = () => {
  const board = useRef<HTMLElement>(null);
  // The logo note shows the last hovered role (the latest role until you hover one).
  const [selected, setSelected] = useState<string | null>(null);
  const shown = newestFirst.find((experience) => experienceKey(experience) === selected)
    ?? newestFirst[0];

  useLayoutEffect(() => {
    const element = board.current;
    if (!element) return;
    // Fit the whole 1440×900 board inside the first screen (width and height).
    const update = () => {
      const scale = Math.min(
        1,
        element.clientWidth / BOARD_WIDTH,
        Math.max(MIN_SCALE, window.innerHeight / BOARD_HEIGHT),
      );
      element.style.setProperty("--board-scale", String(scale));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header id="header" ref={board} className="board" aria-label="About Isaac">
      <div className="board__stage" data-drag-bounds>
        <BoardItem as="figure" className="board-photo" x={560} y={214} rotate={-3}>
          <span className="board-photo__tape" aria-hidden="true" />
          <img
            src={portrait}
            alt="Isaac wearing a flower lei at a coastal overlook"
            width="900"
            height="1200"
            draggable={false}
          />
          <figcaption>
            <h1 className="board-photo__name">Isaac Yu</h1>
          </figcaption>
        </BoardItem>

        <BoardItem className="board-cta" x={589} y={714} rotate={-2}>
          <a href="#projects" draggable={false}>See my work ↘</a>
        </BoardItem>

        <BoardItem className="board-note board-note--yellow board-about" x={190} y={128} rotate={-4}>
          <p className="board-note__label">about me —</p>
          <p className="board-about__text">
            I like to make <WordMorph word="interactive" effect="shapes" /> things
            and <WordMorph word="architect" effect="graph" /> thoughtful systems.
          </p>
        </BoardItem>

        <BoardItem className="board-note board-note--purple board-school" x={168} y={500} rotate={3}>
          <p className="board-note__label">currently studying —</p>
          <div className="board-school__program">
            <img src={waterloo} alt="" width="44" height="44" draggable={false} />
            <p>Systems Design Engineering</p>
          </div>
          <p className="board-school__where">@ University of Waterloo</p>
          <span className="board-school__goose">
            <Goose />
          </span>
        </BoardItem>

        <BoardItem className="board-note board-note--blue board-logo" x={1150} y={110} rotate={5}>
          {shown && (
            <img
              src={shown.source}
              alt={`${shown.company} logo`}
              width="104"
              height="104"
              style={{ background: shown.logoBackground }}
              draggable={false}
            />
          )}
        </BoardItem>

        <BoardItem className="board-note board-note--green board-work" x={940} y={380} rotate={-2}>
          <p className="board-note__label">experience —</p>
          <ul>
            {newestFirst.map((experience) => (
              <li
                key={experienceKey(experience)}
                data-active={shown === experience}
                onPointerEnter={() => setSelected(experienceKey(experience))}
              >
                <span>
                  <strong>{experience.shortPosition ?? experience.position}</strong>
                  {" @ "}
                  {experience.shortCompany ?? experience.company}
                </span>
                <time>{experience.date}</time>
              </li>
            ))}
          </ul>
        </BoardItem>

        <BoardItem className="board-sticker" x={862} y={176} rotate={14} ariaHidden>
          <svg viewBox="-62 -42 124 84" focusable="false">
            <path className="board-sticker__outline" d="M-50 0 C-50 -25 -30 -30 -15 -25 L15 -25 C30 -30 50 -25 50 0 C55 30 35 40 25 25 L-25 25 C-35 40 -55 30 -50 0Z" />
            <path className="board-sticker__line" d="M-50 0 C-50 -25 -30 -30 -15 -25 L15 -25 C30 -30 50 -25 50 0 C55 30 35 40 25 25 L-25 25 C-35 40 -55 30 -50 0Z" />
            <path className="board-sticker__line" d="M-30 -2 H-16 M-23 -9 V5" />
            <circle cx="20" cy="-6" r="3.5" fill="#2454eb" />
            <circle cx="30" cy="3" r="3.5" fill="#ff4f9a" />
          </svg>
        </BoardItem>

        <BoardItem className="board-sticker board-sticker--cube" x={470} y={716} rotate={-8} ariaHidden>
          <svg viewBox="-44 -46 88 98" focusable="false">
            <path className="board-sticker__outline" d="M0 -34 L32 -16 L32 22 L0 40 L-32 22 L-32 -16 Z" />
            <path className="board-sticker__line" d="M0 -34 L32 -16 L32 22 L0 40 L-32 22 L-32 -16 Z M-32 -16 L0 2 L32 -16 M0 2 V40" />
          </svg>
        </BoardItem>
      </div>
    </header>
  );
};

export default Header;
