export interface DigitalSystemItem {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  year: string;
  status: string;
  mediaType: "video" | "image";
  mediaSrc: string;
  posterSrc: string;
  href?: string;
}

export interface CultureArchiveItem {
  id: string;
  title: string;
  category: string;
  year: string;
  mediaType: "video" | "image";
  src: string;
  posterSrc?: string;
  tiltDeg: number;
  heightPx: number;
}

export const DIGITAL_SYSTEMS: DigitalSystemItem[] = [
  {
    id: "staffmetrics",
    index: "01",
    name: "StaffMetrics",
    tagline: "Field Attendance & GPS Operations Platform",
    description:
      "Real-time field attendance verification, GPS geofencing, and automated reporting dashboard designed and demonstrated at 60fps.",
    stack: ["Next.js", "TypeScript", "GPS Telemetry", "UI/UX"],
    year: "2026",
    status: "SHIPPED · 60FPS DEMO",
    mediaType: "video",
    mediaSrc: "/videos/staffmetrics.mp4",
    posterSrc: "/images/systems/staffmetrics.webp",
  },
  {
    id: "biocheck",
    index: "02",
    name: "BioCheck — Master BDQ",
    tagline: "Automated Academic Attendance Web Platform",
    description:
      "Production attendance web app and full Cobalt/Obsidian brand system engineered for Master Biotechnologie & Démarche Qualité at FSBM, deployed on Vercel.",
    stack: ["React", "Vercel", "Brand Identity", "Mobile UI"],
    year: "2026",
    status: "LIVE IN PRODUCTION",
    mediaType: "image",
    mediaSrc: "/images/systems/biocheck-iphone.webp",
    posterSrc: "/images/systems/biocheck-iphone.webp",
  },
  {
    id: "fsbm-digital-twin",
    index: "03",
    name: "FSBM Digital Twin",
    tagline: "Interactive 3D Campus Exploration Engine",
    description:
      "Browser-based 3D architectural twin of Faculté des Sciences Ben M'Sick combining custom Blender modeling, Three.js lighting, and smooth WebGL navigation.",
    stack: ["Blender", "Three.js", "React", "WebGL"],
    year: "2026",
    status: "IN ACTIVE BUILD",
    mediaType: "image",
    mediaSrc: "/images/systems/fsbm-3d.webp",
    posterSrc: "/images/systems/fsbm-3d.webp",
  },
  {
    id: "haven-pwa",
    index: "04",
    name: "HAVEN Telemetry",
    tagline: "Rider Safety PWA & Motion Sensor Suite",
    description:
      "Mobile-first Progressive Web App leveraging smartphone accelerometer and orientation telemetry to detect impact events and safeguard delivery riders.",
    stack: ["PWA", "DeviceMotion API", "Supabase", "Vercel"],
    year: "2026",
    status: "PROTOTYPE · CASABLANCA",
    mediaType: "image",
    mediaSrc: "/images/systems/haven.webp",
    posterSrc: "/images/systems/haven.webp",
  },
  {
    id: "home-inspector",
    index: "05",
    name: "Home Inspector AI",
    tagline: "Huawei ICT Innovation Competition 2026–2027",
    description:
      "AI-powered smart inspection & IoT diagnostic platform built with a three-student FSBM team targeting the national and global Huawei ICT stages.",
    stack: ["Vision AI", "IoT Architecture", "Product Design", "Pitch"],
    year: "2026–27",
    status: "HUAWEI ICT ENTRY",
    mediaType: "image",
    mediaSrc: "/images/systems/home-inspector.webp",
    posterSrc: "/images/systems/home-inspector.webp",
  },
];

export const CULTURE_ARCHIVE: CultureArchiveItem[] = [
  {
    id: "tbyd-motion",
    title: "Think Before You Design — Morphs",
    category: "MOTION · 60FPS AE",
    year: "2026",
    mediaType: "video",
    src: "/videos/think-before-you-design.mp4",
    posterSrc: "/images/culture/tbyd-collage.webp",
    tiltDeg: -3.2,
    heightPx: 392,
  },
  {
    id: "tbyd-collage",
    title: "Think Before You Design — Collage",
    category: "CTRLART-FSBM WORKSHOP",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/tbyd-collage.webp",
    tiltDeg: 2.1,
    heightPx: 344,
  },
  {
    id: "morocco-china",
    title: "UH2C International Summer School",
    category: "CTRLART · CULTURAL EVENT",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/morocco-china.webp",
    tiltDeg: -1.8,
    heightPx: 412,
  },
  {
    id: "through-my-lens",
    title: "Through My Lens Exhibition",
    category: "PHOTOGRAPHY DIRECTION",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/through-my-lens.webp",
    tiltDeg: 2.4,
    heightPx: 356,
  },
  {
    id: "test-ur-pitch",
    title: "Test Ur Real Pitch",
    category: "KEY VISUAL · CTRLART",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/test-ur-pitch.webp",
    tiltDeg: -2.9,
    heightPx: 382,
  },
  {
    id: "epson-mapping",
    title: "CtrlArt & FIAV Visual Archive",
    category: "ART DIRECTION & POSTERS",
    year: "2025",
    mediaType: "image",
    src: "/images/culture/epson-mapping.webp",
    tiltDeg: 1.7,
    heightPx: 338,
  },
  {
    id: "cca-luzine",
    title: "CCA L'uZine — 10 Months",
    category: "CONTENT CREATION ACADEMY",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/cca-luzine.webp",
    tiltDeg: -2.2,
    heightPx: 404,
  },
  {
    id: "portfolia-um6p",
    title: "PORTFOLIA — UM6P Explorer",
    category: "FALL 2026 COHORT · CICSIC",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/portfolia.webp",
    tiltDeg: 2.3,
    heightPx: 360,
  },
];
