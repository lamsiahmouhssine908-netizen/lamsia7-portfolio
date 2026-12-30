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

export const HERO_SEQUENCE_VIDEOS = [
  "/videos/hero-01-plaza.mp4",
  "/videos/hero-02-statue.mp4",
  "/videos/hero-03-clouds.mp4",
];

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
    stat: "1ST PLACE · CASABLANCA SMART CITY · FSBM",
    category: "INNOVATION & AI",
    year: "2026",
    accentLabel: "LAURÉAT #01",
    posterSrc: "/images/cards/sparkx.webp",
    videoSrc: "/videos/ctrlart-reel.mp4",
    tiltDeg: -3,
    offsetVh: 0,
    floatDur: "6.4s",
    floatDelay: "0s",
  },
  {
    id: "syaha-2026",
    index: "02",
    timecode: "00:02:00",
    title: "HACKATHON SYAHA",
    stat: "1ST PLACE · MINISTRY OF YOUTH · KHOTWA",
    category: "REGIONAL WINNER",
    year: "2026",
    accentLabel: "GOLD AWARD",
    posterSrc: "/images/cards/syaha.webp",
    videoSrc: "/videos/ain-saiss.mp4",
    tiltDeg: 2.5,
    offsetVh: -3,
    floatDur: "7.5s",
    floatDelay: "-1.27s",
  },
  {
    id: "digiart-2026",
    index: "03",
    timecode: "00:03:00",
    title: "DIGIART 2026",
    stat: "LAURÉAT 2026 · FINALIST 2024 · CASA WE ART",
    category: "ART DIRECTION",
    year: "2026",
    accentLabel: "DIGITAL ART",
    posterSrc: "/images/cards/digiart.webp",
    videoSrc: "/videos/think-before-you-design.mp4",
    tiltDeg: -2,
    offsetVh: 2.5,
    floatDur: "8.6s",
    floatDelay: "-2.54s",
  },
  {
    id: "saga-comm",
    index: "04",
    timecode: "00:04:00",
    title: "SAGA COMMUNICATION",
    stat: "MARKETING STRATEGIST · SELA PLAZA · OASIS · AÏN SAÏSS",
    category: "AGENCY DIRECTION",
    year: "2026",
    accentLabel: "CASABLANCA",
    posterSrc: "/images/cards/saga.webp",
    videoSrc: "/videos/saga-reel.mp4",
    tiltDeg: 3,
    offsetVh: -2,
    floatDur: "6.8s",
    floatDelay: "-0.8s",
  },
  {
    id: "cca-valencia",
    index: "05",
    timecode: "00:05:00",
    title: "CCA L'UZINE · PFE",
    stat: "10-MONTH ACADEMY · VALENCIA COMMERCIAL · CTRLART",
    category: "CINEMA & MOTION",
    year: "2026",
    accentLabel: "DIRECTOR'S CUT",
    posterSrc: "/images/cards/valencia.webp",
    videoSrc: "/videos/valencia-pfe.mp4",
    tiltDeg: -2.5,
    offsetVh: 1.5,
    floatDur: "7.9s",
    floatDelay: "-1.9s",
  },
];
