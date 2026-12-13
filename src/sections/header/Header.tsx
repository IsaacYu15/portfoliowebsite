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

      </div>
    </header>
  );
};

export default Header;
