import CompulsionGames from "../../assets/company/CompulsionGames.png";
import SpritesAi from "../../assets/company/SpritesAi.jpg";
import SunnyBrook from "../../assets/company/SunnyBrook.png";
import TTC from "../../assets/company/TTC.png";
import BitGo from "../../assets/company/BitGo.jpg";
import Waterloo from "../../assets/company/UWaterloo.jpeg";
import Warp from "../../assets/company/Warp.svg";
import type { Experience } from "../../types";

const data: readonly Experience[] = [
  {
    date: "2022, 2023",
    company: "Sunnybrook Focused Ultrasound Lab",
    position: "Software Developer Intern",
    source: SunnyBrook,
    shortPosition: "SWE",
    shortCompany: "Sunnybrook",
  },
  {
    date: "2024",
    company: "Compulsion Games (Xbox)",
    position: "Engine/Tools Programmer",
    source: CompulsionGames,
    shortPosition: "Game Engine Programmer",
    shortCompany: "Compulsion",
  },
  {
    date: "2024",
    company: "Sprites Ai (Y Combinator)",
    position: "Software Engineer Intern",
    source: SpritesAi,
    shortPosition: "SWE",
    shortCompany: "Sprites AI (YC)",
  },
  {
    date: "2025",
    company: "Toronto Transit Commission",
    position: "Software Engineer Intern",
    source: TTC,
    shortPosition: "SWE",
    shortCompany: "TTC",
  },
  {
    date: "2026",
    company: "University of Waterloo",
    position: "Computer Graphics Research Assistant",
    source: Waterloo,
    shortPosition: "Graphics Research",
    shortCompany: "UWaterloo",
  },
  {
    date: "2026",
    company: "BitGo",
    position: "Software Engineer Intern",
    source: BitGo,
    shortPosition: "SWE",
  },
  {
    date: "2026",
    company: "Warp",
    position: "Software Engineer Intern",
    source: Warp,
    shortPosition: "SWE",
    logoBackground: "#000",
  },
];

export default data;
