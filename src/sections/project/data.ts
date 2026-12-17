import type { Project } from "../../types";

const RaytracingMonkey = "src/assets/projects/animation/monkey.png";
const ProceduralAnimation = "src/assets/projects/animation/spider.png";
const FlockingModel = "src/assets/projects/animation/fish.png";
const StaticSite = "src/assets/projects/fullstack/hackthenorth-staticsite.png";
const Splat = "src/assets/projects/games/splat.png";
const Gestures = "src/assets/projects/games/gestureControlled.jpg";
const RoboticsAnimator = "./project-media/robotics-animator/robot.png";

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
    tools: ["TypeScript", "React", "Next.js", "Node.js", "Three.js", "Go", "Docker", "PostgreSQL", "Arduino"],
    links: [
      { label: "Demo", href: "https://www.youtube.com/watch?v=HW6DJN8scOM", icon: "video" },
    ],
  },
  {
    source: [StaticSite],
    title: "Hack the North",
    slug: "hack-the-north",
    type: "Hack the North",
    duration: "Mar 2025 - Sep 2025",
    contributors: ["Hack the North 2025 Team"],
    desc: "Frontend at Canada's Largest Hackathon",
    link: "https://www.loom.com/share/88193fd39f2248a9aaa46972b54be6d6",
    tools: ["React", "TypeScript", "Tailwind CSS", "Apollo Client", "GraphQL"],
    links: [
      { label: "hackthenorth.com", href: "https://2025.hackthenorth.com/", icon: "link" },
      { label: "Application portal", href: "https://apply.hackthenorth.com", icon: "link" },
      { label: "Volunteer platform", href: "https://my.hackthenorth.com", icon: "link" },
    ],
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
    type: "Tool",
    duration: "Dec 2022 - Feb 2023",
    contributors: ["Isaac Yu"],
    desc: "Procedural Walking Animations for Spiders",
    link: "https://github.com/IsaacYu15/ProceduralWalkingAnimation",
    tools: ["Unity", "C#"],
  },
  {
    source: [FlockingModel],
    title: "Craig Reynolds' Flocking Model",
    slug: "flocking-model",
    type: "Tool",
    duration: "Dec 2023 - Sep 2024",
    contributors: ["Isaac Yu"],
    desc: "Simulating Schools of Fish",
    link: "https://github.com/IsaacYu15/Boids-Flocking-Algorithm",
    tools: ["Unity", "C#"],
    links: [
      {
        label: "Demo",
        href: "https://www.youtube.com/watch?v=hVDA2jKtwXM&list=PLNU3z4IRiDwNV2LOxBC6R3CmT7_a09eHN&index=2",
        icon: "video",
      },
    ],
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
    desc: "My First Passion Project",
    link: "https://www.youtube.com/watch?v=xSwq6TVdwE0",
    tools: ["Unity", "C#", "Android Studio"],
  },
];

export default data;
