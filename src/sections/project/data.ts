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
    type: "Project",
    duration: "Dec 2025 - Apr 2026",
    contributors: ["Isaac Yu"],
    desc: "Designing an Animator for Robots",
    link: "https://github.com/IsaacYu15/RoboticsAnimator",
  },
  {
    source: [StaticSite],
    title: "Hack the North",
    slug: "hack-the-north",
    type: "Hack the North",
    duration: "Mar 2025 - Sep 2025",
    contributors: ["Isaac Yu"],
    desc: "Frontend at Canada's Largest Hackathon",
    link: "https://www.loom.com/share/88193fd39f2248a9aaa46972b54be6d6",
  },
  {
    source: [RaytracingMonkey],
    title: "Raytracing",
    slug: "raytracing",
    type: "Project",
    contributors: ["Isaac Yu"],
    duration: "May - Aug 2024",
    desc: "Rendering 3D Models in C++",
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
    type: "Project",
    duration: "Dec 2022 - Feb 2023",
    contributors: ["Isaac Yu"],
    desc: "Procedural Walking Animations for Spiders",
    link: "https://github.com/IsaacYu15/ProceduralWalkingAnimation",
  },
  {
    source: [FlockingModel],
    title: "Flocking Model",
    slug: "flocking-model",
    type: "Project",
    duration: "Dec 2023 - Sep 2024",
    contributors: ["Isaac Yu"],
    desc: "Simulating Schools of Fish",
    link: "https://github.com/IsaacYu15/Boids-Flocking-Algorithm",
  },
  {
    source: [Gestures],
    title: "Gesture Controlled Gaming",
    slug: "gesture-controlled-gaming",
    type: "Project",
    duration: "Dec 2025",
    contributors: ["Isaac Yu", "Spark Mark"],
    desc: "Gesture Controlled Gaming with Balatro",
    link: "https://github.com/IsaacYu15/GestureControlledInterface/tree/main",
    tools: ["Lua", "Python", "OpenCV", "MediaPipe", "ELM", "Resolume Arena", "SMODS"],
    links: [
      {
        label: "Spark's blog",
        href: "https://www.spark-mark.com/laboratory/gesture-controlled-balatro",
        icon: "notes",
      },
    ],
  },
  {
    source: [Splat],
    title: "SPLAT!",
    slug: "splat",
    type: "Project",
    duration: "Jun 2020 - Sep 2022",
    contributors: ["Isaac Yu"],
    desc: "To My First Passion Project",
    link: "https://www.youtube.com/watch?v=xSwq6TVdwE0",
    tools: ["Unity", "C#", "Android Studio"],
  },
];

export default data;
