export interface TrackRecordMoment {
  id: string;
  index: string;
  timecode: string;
  title: string;
  stat: string;
  category: string;
  year: string;
  accentLabel: string;
  posterSrc: string;
  videoSrc: string;
  tiltDeg: number;
  offsetVh: number;
  floatDur: string;
  floatDelay: string;
}

export const HERO_MASTER_VIDEO = "/videos/hero-master.mp4";
export const HERO_MASTER_POSTER = "/images/hero/hero-master-poster.webp";

export const HERO_SEQUENCE_VIDEOS = [HERO_MASTER_VIDEO];

export interface HeroSceneBeat {
  id: string;
  code: string;
  label: string;
  startNorm: number;
  endNorm: number;
  focusNorm: number;
  headline: string;
  subline: string;
  accentWord?: string;
}

export const HERO_SCENES: readonly HeroSceneBeat[] = [
  {
    id: "plaza",
    code: "01",
    label: "PLAZA",
    startNorm: 0,
    endNorm: 0.4,
    focusNorm: 0,
    headline: "MOUHSSINE LAMSIAH",
    subline: "Casablanca",
    accentWord: "LA32",
  },
  {
    id: "statue",
    code: "02",
    label: "STATUE",
    startNorm: 0.4,
    endNorm: 0.75,
    focusNorm: 0.62,
    headline: "CREATIVE STRATEGIST",
    subline: "Designer · Creative Developer",
  },
  {
    id: "clouds",
    code: "03",
    label: "CLOUDS",
    startNorm: 0.75,
    endNorm: 1.0,
    focusNorm: 0.9,
    headline: "IDEAS THAT MOVE PEOPLE",
    subline: "Casablanca — Edition 2026",
  },
] as const;

export const HERO_EDITORIAL_FALLBACKS = [
  {
    src: "/images/hero/fallback-01-director.webp",
    label: "SCENE 01 · DIRECTOR'S CHAIR · CASABLANCA",
  },
  {
    src: "/images/hero/fallback-02-stage.webp",
    label: "SCENE 02 · LIVE STAGE · KEYNOTE & MOTION",
  },
  {
    src: "/images/hero/fallback-03-spark.webp",
    label: "SCENE 03 · 35MM CINEMA · RED BULL TREATMENT",
  },
];

export const TRACK_RECORD_MOMENTS: TrackRecordMoment[] = [
  {
    id: "sparkx-2026",
    index: "01",
    timecode: "00:01:00",
    title: "SPARKX HACKATHON",
    stat: "1ST PLACE · HOMEINSPECTOR / DARSENSE CASA · SMART CITY",
    category: "INNOVATION & AI",
    year: "2026",
    accentLabel: "1ER PRIX #01",
    posterSrc: "/images/cards/sparkx.webp",
    videoSrc: "/videos/sparkx-homeinspector.mp4",
    tiltDeg: -3,
    offsetVh: 0,
    floatDur: "6.4s",
    floatDelay: "0s",
  },
  {
    id: "saga-comm",
    index: "02",
    timecode: "00:02:00",
    title: "SAGA COMMUNICATION",
    stat: "8 BRAND ACCOUNTS · AFRIQUIA · OASIS · KOOL · AÏN SAÏSS",
    category: "AGENCY DIRECTION",
    year: "2026–27",
    accentLabel: "CASABLANCA",
    posterSrc: "/images/cards/saga.webp",
    videoSrc: "/videos/saga-reel.mp4",
    tiltDeg: 2.5,
    offsetVh: -3,
    floatDur: "7.5s",
    floatDelay: "-1.27s",
  },
  {
    id: "cca-valencia",
    index: "03",
    timecode: "00:03:00",
    title: "CCA L'UZINE · VALENCIA PFE",
    stat: "10-MONTH ACADEMY · CELEBRATE SMALL WINS 360° FILM",
    category: "CINEMA & DIRECTION",
    year: "2026",
    accentLabel: "DIRECTOR'S CUT",
    posterSrc: "/images/cards/valencia.webp",
    videoSrc: "/videos/valencia-pfe.mp4",
    tiltDeg: -2,
    offsetVh: 2.5,
    floatDur: "8.6s",
    floatDelay: "-2.54s",
  },
  {
    id: "ctrlart-fsbm",
    index: "04",
    timecode: "00:04:00",
    title: "CLUB CTRLART — FSBM",
    stat: "3 YEARS LEADERSHIP · ~100 MEMBERS · BRAND GUIDELINES '26",
    category: "CREATIVE DIRECTION",
    year: "2023–26",
    accentLabel: "CO-FOUNDER",
    posterSrc: "/images/cards/ctrlart.webp",
    videoSrc: "/videos/ctrlart-reel.mp4",
    tiltDeg: 3,
    offsetVh: -2,
    floatDur: "6.8s",
    floatDelay: "-0.8s",
  },
  {
    id: "staffmetrics-reel",
    index: "05",
    timecode: "00:05:00",
    title: "STAFFMETRICS · 60FPS FILM",
    stat: "GPS TELEMETRY · FULL-STACK PRODUCT & MOTION SYSTEM",
    category: "PRODUCT & MOTION",
    year: "2026",
    accentLabel: "SHIPPED SYSTEM",
    posterSrc: "/images/cards/staffmetrics.webp",
    videoSrc: "/videos/staffmetrics.mp4",
    tiltDeg: -2.5,
    offsetVh: 1.5,
    floatDur: "7.9s",
    floatDelay: "-1.9s",
  },
];

