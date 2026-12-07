import RaytracingMonkey from "../../assets/projects/animation/monkey.png";
import ProceduralAnimation from "../../assets/projects/animation/procedural.png";
import FlockingModel from "../../assets/projects/animation/flocking.png";
import StaticSite from "../../assets/projects/fullstack/hackthenorth-staticsite.png";
import Splat from "../../assets/projects/games/splat.png";
import Gestures from "../../assets/projects/games/gestureControlled.jpg";
import RoboticsAnimator from "../../assets/projects/fullstack/animator.png";
import type { Project } from "../../types";

const data: readonly Project[] = [
  {
    source: [RoboticsAnimator],
    title: "Robotics Animator",
    slug: "robotics-animator",
    contributors: ["Isaac Yu"],
    desc: "digital twin interface for animating robots",
    link: "https://github.com/IsaacYu15/RoboticsAnimator",
  },
  {
    source: [StaticSite],
    title: "Hack the North",
    slug: "hack-the-north",
    contributors: ["Isaac Yu"],
    desc: "frontend for canada's largest hackathon",
    link: "https://www.loom.com/share/88193fd39f2248a9aaa46972b54be6d6",
  },
  {
    source: [RaytracingMonkey],
    title: "Raytracing",
    slug: "raytracing",
    contributors: ["Isaac Yu"],
    duration: "May - Aug 2024",
    desc: "rendering 3D models",
    link: "https://github.com/IsaacYu15/RaytracingFromScratch",
    disciplines: ["Computer graphics", "Rendering"],
    tools: ["C++", "CMake", "Blender"],
    links: [
      {
        label: "Notes",
        href: "https://hungry-tray-2e2.notion.site/RAYTRACING-FROM-SCRATCH-4053ea725f994ca787ef0a7a890eeb55?pvs=74",
        icon: "notes",
      },
    ],
  },
  {
    source: [ProceduralAnimation],
    title: "Procedural Animation",
    slug: "procedural-animation",
    contributors: ["Isaac Yu"],
    desc: "real time walking animations for spiders",
    link: "https://github.com/IsaacYu15/ProceduralWalkingAnimation",
  },
  {
    source: [FlockingModel],
    title: "Flocking Model",
    slug: "flocking-model",
    contributors: ["Isaac Yu"],
    desc: "simulating schools of fish",
    link: "https://github.com/IsaacYu15/Boids-Flocking-Algorithm",
  },
  {
    source: [Gestures],
    title: "Gesture Controlled Gaming",
    slug: "gesture-controlled-gaming",
    desc: "projection mapping and gestures for Balatro",
    link: "https://github.com/IsaacYu15/GestureControlledInterface/tree/main",
  },
  {
    source: [Splat],
    title: "SPLAT!",
    slug: "splat",
    contributors: ["Isaac Yu"],
    desc: "mobile platformer",
    link: "https://www.youtube.com/watch?v=xSwq6TVdwE0",
  },
];

export default data;
