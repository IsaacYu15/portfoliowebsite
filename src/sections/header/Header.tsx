import WordMorph from "./WordMorph";
import portrait from "../../assets/portrait-overlook.jpg";
import coastline from "../../assets/coastline.jpg";

const Header = () => {

  return (
    <header id="header" className="intro-header">
      <div className="intro-header__content">
        <div className="intro-header__identity-row">
          <p className="intro-header__identity">ISAAC YU</p>
          <div className="intro-header__photo-frame intro-header__photo-frame--portrait">
            <img
              className="intro-header__photo"
              src={portrait}
              tabIndex={0}
              alt="Isaac wearing a flower lei at a coastal overlook"
              width="900"
              height="1200"
            />
          </div>
        </div>
        <div className="intro-header__statement-row">
          <div className="intro-header__photo-frame intro-header__photo-frame--coast">
            <img
              className="intro-header__photo"
              src={coastline}
              tabIndex={0}
              alt="Green coastal cliffs and an ocean bay beneath cloudy skies"
              width="1400"
              height="1050"
            />
          </div>
          <h1 className="intro-header__headline">
            <span>
              I like to make <WordMorph word="interactive" effect="shapes" /> things
            </span>{" "}
            <span className="intro-header__second-line">
              and <WordMorph word="architect" effect="graph" />{" "}
              thoughtful systems.
            </span>
          </h1>
        </div>
        <div className="intro-header__metadata">
          <span>systems design engineering @ uwaterloo</span>
          <span>software engineer</span>
        </div>
      </div>
      <div className="intro-header__footer">
        <a className="intro-header__work-link" href="#projects">
          Projects
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M10 3V17M4 11L10 17L16 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </header>
  );
};

export default Header;
