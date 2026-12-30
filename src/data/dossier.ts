export interface DossierMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  index: string;
  role: string;
  organization: string;
  period: string;
  current?: boolean;
  summary: string;
  tags: string[];
}

export interface AwardItem {
  id: string;
  rank: string;
  tier: "gold" | "red" | "neutral";
  title: string;
  period: string;
  project?: string;
}

export interface EducationItem {
  id: string;
  index: string;
  title: string;
  institution: string;
  period: string;
  tags: string[];
}

export interface RdProjectItem {
  id: string;
  name: string;
  badge: string;
  summary: string;
  href?: string;
}

export interface StackGroup {
  id: string;
  label: string;
  items: string[];
}

export interface LanguageItem {
  language: string;
  level: string;
  detail: string;
}

export const DOSSIER_IDENTITY = {
  fullName: "Mouhssine Lamsiah",
  alias: "LA32",
  monogram: "LAMSIA7",
  location: "Casablanca, Maroc (Remote OK)",
  headline:
    "Stratège Créatif · Digital Marketer · Graphic & Motion Designer · Creative Developer (Web, 3D & IA)",
  email: "Lamsiahmouhssine908@gmail.com",
  phoneDisplay: "+212 780 024 018",
  phoneHref: "tel:+212780024018",
  manifesto:
    "The Athletics of Creativity: Purposeful Design vs. Lazy Automation",
} as const;

export const DOSSIER_KPIS: DossierMetric[] = [
  {
    value: "3× 1ER",
    label: "PRIX EN 2026",
    detail: "SparkX · SYAHA · DigiArt",
  },
  {
    value: "3× UH2C",
    label: "ÉTUDIANT DISTINGUÉ",
    detail: "Excellence 2024 – 2026",
  },
  {
    value: "12+",
    label: "MARQUES & CLIENTS",
    detail: "dont 8 comptes Saga Comm.",
  },
  {
    value: "3 ANS",
    label: "CLUB CTRLART-FSBM",
    detail: "~100 membres · Co-fondateur",
  },
  {
    value: "10 MOIS",
    label: "CCA L'UZINE",
    detail: "Content Creation Academy",
  },
];

export const PROFESSIONAL_EXPERIENCE: ExperienceItem[] = [
  {
    id: "saga-communication",
    index: "01",
    role: "Stagiaire Design Graphique, Création de Contenu & Marketing Stratégique",
    organization: "Saga Communication — Casablanca",
    period: "Nov. 2026 – Mars 2027",
    current: true,
    summary:
      "Identité visuelle, stratégie créative, tournage et montage de reels, carrousels, motion graphics et veille/benchmarks IA pour 8 grands comptes agence.",
    tags: [
      "Aïn Saïss",
      "Sidi Harazem",
      "Afriquia",
      "AutoGo",
      "Texaco",
      "Sela Park Casablanca",
      "Oasis Café",
      "Kool Smoothie",
    ],
  },
  {
    id: "arcad-niiat",
    index: "02",
    role: "Freelance Identité Visuelle, Création de Contenu & Web Interactif",
    organization: "ARCAD Collective / NIIAT — Mouad Belhora",
    period: "Déc. 2026 – Mars 2027",
    current: true,
    summary:
      "Accompagnement du lancement d'une nouvelle application mobile : charte graphique social media, production de contenus (vidéos, reels, carrousels, motion design) et contribution au site web interactif. Contrat de 3 mois démarrant en janvier 2027 (premiers livrables dès décembre 2026), en continuité d'une mission marketing freelance de 20 jours en septembre 2026.",
    tags: [
      "Lancement App Mobile",
      "Charte Social Media",
      "Reels & Motion",
      "Web Interactif",
    ],
  },
  {
    id: "freelance-clients",
    index: "03",
    role: "Designer Graphique, Monteur Vidéo & Créateur de Contenu (Indépendant)",
    organization: "Freelance — Agences & Clients Directs",
    period: "2025 – 2026",
    summary:
      "Missions indépendantes en branding, social media, montage vidéo, motion design et plateformes web, complétées par des couvertures média photo/vidéo.",
    tags: [
      "Agence Arced / ARCAD",
      "Orange Sales Agents",
      "Master BDQ (UH2C)",
      "Union Constitutionnelle",
    ],
  },
  {
    id: "ctrlart-fsbm",
    index: "04",
    role: "Co-fondateur, Team Leader & Responsable Communication",
    organization: "Club CtrlArt-FSBM & Université Hassan II de Casablanca (UH2C)",
    period: "2023 – Nov. 2026 (3 ans)",
    summary:
      "Fondation, direction créative et gestion d'une communauté d'environ 100 adhérents sous le parrainage du Pr. Anass Kettani (Vice-Président UH2C). Refonte de l'identité visuelle (Brand Guidelines 2026 — manifeste « The Athletics of Creativity: Purposeful Design vs. Lazy Automation »), coordination de la communication visuelle FSBM/UH2C et transmission de la présidence fin 2026.",
    tags: [
      "~100 Adhérents",
      "Pr. Anass Kettani (VP UH2C)",
      "Brand Guidelines 2026",
      "Communication FSBM/UH2C",
    ],
  },
];

export const PALMARES_MAJOR: AwardItem[] = [
  {
    id: "sparkx-2026",
    rank: "1ER PRIX",
    tier: "red",
    title: "SparkX Hackathon 2026 — « Casablanca Smart City »",
    period: "15–17 Déc. 2026",
    project: "HomeInspector / DarSense Casa",
  },
  {
    id: "syaha-2026",
    rank: "1ER PRIX RÉGIONAL",
    tier: "red",
    title: "Hackathon SYAHA 2026",
    period: "Août 2026",
    project: "Khotwa & أثر (Athar)",
  },
  {
    id: "digiart-2026",
    rank: "1ER PRIX",
    tier: "red",
    title: "Compétition DigiArt 2026",
    period: "2026",
  },
  {
    id: "uh2c-excellence",
    rank: "3× LAURÉAT",
    tier: "gold",
    title: "Prix d'Excellence « Étudiant Distingué » — UH2C",
    period: "2024 – 2026",
  },
  {
    id: "um6p-explorer",
    rank: "INCUBÉ",
    tier: "gold",
    title: "UM6P Explorer Innovation Program",
    period: "2026",
    project: "Portfolia",
  },
  {
    id: "hack4bladi-2026",
    rank: "SÉLECTION NAT.",
    tier: "neutral",
    title: "Hack4Bladi 2026",
    period: "Oct. 2026",
    project: "HAVEN PWA",
  },
  {
    id: "casa-we-art-fiav",
    rank: "FINALISTE",
    tier: "neutral",
    title: "Casa We Art & FIAV 2026",
    period: "2026",
  },
  {
    id: "rencontre-contenu",
    rank: "4E PLACE",
    tier: "neutral",
    title: "Rencontre Régionale de la Création de Contenu",
    period: "2026",
  },
  {
    id: "digiart-2025",
    rank: "2E PRIX",
    tier: "gold",
    title: "Compétition DigiArt 2025",
    period: "2025",
  },
];

export const PALMARES_ADDITIONAL: string[] = [
  "Finaliste DigiArt 2024",
  "Hackathon Open Data 2026",
  "Innovation Camp INJAZ × Renault",
  "RevenueCat Shipaton",
  "AI Agent Hackathon",
  "Shanxi Cup 2025",
];

export const EDUCATION_AND_WORKSHOPS: EducationItem[] = [
  {
    id: "cca-luzine",
    index: "01",
    title: "Content Creation Academy (CCA)",
    institution: "L'uZine — Fondation Touria & Abdelaziz Tazi (Casablanca)",
    period: "2026 · 10 mois intensifs",
    tags: ["Direction Artistique", "Film Publicitaire", "Stratégie 360°"],
  },
  {
    id: "licence-fsbm",
    index: "02",
    title: "Licence en Informatique (Développement Web & UI/UX)",
    institution: "FSBM — Université Hassan II de Casablanca",
    period: "2024 – 2026",
    tags: ["Full-Stack Web", "UI/UX Engineering", "3× Étudiant Distingué"],
  },
  {
    id: "workshops-2026",
    index: "03",
    title: "Workshops Audiovisuel, Video-Mapping, Photo & Cinéma",
    institution: "Epson × FIAV · Nikon School Morocco · ICESCO · ESAV Marrakech",
    period: "Juil. – Nov. 2026",
    tags: ["Epson × FIAV", "Nikon School Morocco", "ICESCO", "ESAV Marrakech"],
  },
];

export const RD_AND_FEATURED_LAB: RdProjectItem[] = [
  {
    id: "khotwa-athar",
    name: "Khotwa & أثر (Athar)",
    badge: "1ER PRIX RÉGIONAL SYAHA 2026",
    summary:
      "Expérience culturelle & impact jeunesse primée au niveau régional lors du Hackathon SYAHA 2026.",
  },
  {
    id: "portfolia-um6p",
    name: "Portfolia",
    badge: "INCUBÉ · UM6P EXPLORER",
    summary:
      "Identité de marque et concept produit incubés au sein du programme UM6P Explorer Innovation.",
  },
  {
    id: "billetterie-qr",
    name: "Billetterie QR 300 places",
    badge: "NEXT.JS · PRISMA · RESEND",
    summary:
      "Plateforme complète d'inscription, émission de billets QR par email et contrôle d'accès événementiel.",
  },
  {
    id: "rag-motion-studio",
    name: "RAG Intro Motion Studio",
    badge: "R&D IA & MOTION",
    summary:
      "Studio expérimental reliant pipeline RAG et génération programmatique d'animations éditoriales.",
  },
  {
    id: "qwen-darija-xtts",
    name: "Qwen 2.5 Darija & XTTS-v2",
    badge: "R&D IA VOCALE",
    summary:
      "Expérimentations de fine-tuning LLM en Darija marocaine couplées à la synthèse vocale XTTS-v2.",
  },
  {
    id: "menus-3d-webar",
    name: "Menus 3D WebAR",
    badge: "THREE.JS · BLENDER · AR",
    summary:
      "Prototypes de menus interactifs 3D en réalité augmentée directement accessibles dans le navigateur.",
  },
];

export const STACK_GROUPS: StackGroup[] = [
  {
    id: "crea-3d",
    label: "CRÉA & 3D",
    items: [
      "Photoshop",
      "Premiere Pro",
      "After Effects",
      "Blender",
      "Remotion 4",
    ],
  },
  {
    id: "web-tech",
    label: "WEB & TECH",
    items: [
      "React",
      "Next.js",
      "Three.js",
      "Prisma",
      "Resend",
      "Tailwind CSS",
      "PWA",
      "Vercel",
    ],
  },
  {
    id: "ai-pipeline",
    label: "PIPELINE IA",
    items: [
      "Gemini",
      "Veo",
      "Kling AI",
      "Nano Banana",
      "Seedance",
      "ElevenLabs",
      "Suno AI",
      "Codex",
      "Qwen 2.5 / XTTS-v2",
    ],
  },
];

export const LANGUAGES_LIST: LanguageItem[] = [
  {
    language: "Arabe / Darija",
    level: "NATIF",
    detail: "Langue maternelle",
  },
  {
    language: "Français",
    level: "COURANT",
    detail: "Professionnel & Éditorial",
  },
  {
    language: "Anglais",
    level: "INTERMÉDIAIRE",
    detail: "Technique & Créatif",
  },
];
