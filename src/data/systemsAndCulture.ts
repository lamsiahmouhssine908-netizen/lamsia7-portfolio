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
      "Browser-based 3D architectural twin of Faculté des Sciences Ben M'Sick combining drone photogrammetry, custom Blender modeling, Three.js WebGL navigation, and a multilingual AI assistant.",
    stack: ["Blender", "Three.js", "React", "AI Assistant"],
    year: "2026",
    status: "3D CAMPUS · ACTIVE",
    mediaType: "image",
    mediaSrc: "/images/systems/fsbm-3d.webp",
    posterSrc: "/images/systems/fsbm-3d.webp",
  },
  {
    id: "haven-pwa",
    index: "04",
    name: "HAVEN Telemetry",
    tagline: "Hack4Bladi 2026 — Rider Safety PWA",
    description:
      "National selection Mobile-first Progressive Web App for Hack4Bladi 2026 leveraging smartphone accelerometer and orientation telemetry to safeguard delivery riders.",
    stack: ["PWA", "DeviceMotion API", "Next.js", "Vercel"],
    year: "2026",
    status: "HACK4BLADI 2026 · PWA",
    mediaType: "image",
    mediaSrc: "/images/systems/haven.webp",
    posterSrc: "/images/systems/haven.webp",
  },
  {
    id: "home-inspector",
    index: "05",
    name: "HomeInspector · DarSense",
    tagline: "1st Place SparkX 2026 · Huawei ICT AI & IoT Housing Lab",
    description:
      "Winner of 1st Place at SparkX Hackathon 2026 ('Casablanca Smart City') and evolved for the 11th Huawei ICT Competition: 25-second smartphone housing diagnostic (acoustics, sunlight, 360° wall vision AI, 4G/5G & BLE 5.0 IoT) plus a Remotion 4 / 3D pitch film.",
    stack: ["Next.js", "Vision AI", "Huawei Cloud", "Remotion 4"],
    year: "2026–27",
    status: "1ST PLACE SPARKX · LIVE",
    mediaType: "image",
    mediaSrc: "/images/systems/home-inspector.webp",
    posterSrc: "/images/systems/home-inspector.webp",
    href: "https://darsense-casa.vercel.app",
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
    posterSrc: "/images/culture/tbyd-poster.webp",
    tiltDeg: -3.2,
    heightPx: 392,
  },
  {
    id: "tbyd-poster",
    title: "Think Before You Design — Key Visual",
    category: "CTRLART-FSBM FLAGSHIP",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/tbyd-poster.webp",
    tiltDeg: 2.1,
    heightPx: 368,
  },
  {
    id: "ctrlart-mosaic",
    title: "CtrlArt-FSBM — Community Mosaic",
    category: "PRINT & COLLAGE · UH2C",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/ctrlart-mosaic.webp",
    tiltDeg: -1.8,
    heightPx: 388,
  },
  {
    id: "uh2c-summer-school",
    title: "UH2C International Summer School",
    category: "CTRLART · CULTURAL EVENT",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/uh2c-summer-school.webp",
    tiltDeg: 2.4,
    heightPx: 410,
  },
  {
    id: "ctrlart-poster-wall",
    title: "CtrlArt-FSBM — 3-Year Poster Archive",
    category: "ART DIRECTION · ~100 MEMBERS",
    year: "2023–26",
    mediaType: "image",
    src: "/images/culture/ctrlart-poster-wall.webp",
    tiltDeg: -2.6,
    heightPx: 344,
  },
  {
    id: "ctrlart-leadership",
    title: "CtrlArt-FSBM — Conference & Leadership",
    category: "CO-FOUNDER · TEAM LEADER",
    year: "2025–26",
    mediaType: "image",
    src: "/images/culture/ctrlart-leadership.webp",
    tiltDeg: 1.9,
    heightPx: 378,
  },
  {
    id: "uh2c-institutional",
    title: "UH2C & FSBM — Institutional Coverage",
    category: "EVENT PHOTOGRAPHY · UH2C",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/uh2c-institutional.webp",
    tiltDeg: -2.2,
    heightPx: 350,
  },
  {
    id: "fsbm-amphitheater-3d",
    title: "FSBM Campus — 3D Amphitheater Render",
    category: "BLENDER 3D · DIGITAL TWIN",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/fsbm-amphitheater-3d.webp",
    tiltDeg: 1.6,
    heightPx: 342,
  },
  {
    id: "portfolia-um6p",
    title: "PORTFOLIA — UM6P Explorer",
    category: "INCUBATED · UM6P EXPLORER",
    year: "2026",
    mediaType: "image",
    src: "/images/culture/portfolia.webp",
    tiltDeg: 2.3,
    heightPx: 360,
  },
];
