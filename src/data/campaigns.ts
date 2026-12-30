export interface PolaroidItem {
  id: string;
  caption: string;
  tag: string;
  src: string;
  baseX: number;
  rotateDeg: number;
  startP: number;
  endP: number;
}

export interface DeckSlide {
  id: string;
  number: string;
  label: string;
  headline: string;
  caption: string;
  imageSrc: string;
}

export interface CampaignProject {
  id: string;
  slug: string;
  index: string;
  brand: string;
  client: string;
  location: string;
  role: string;
  year: string;
  shortDesc: string;
  mediaType: "video" | "image";
  mediaSrc: string;
  posterSrc: string;
  accentHex: string;
  metrics: { label: string; value: string }[];
  slides: DeckSlide[];
  caseStudy: {
    brief: string;
    insight: string;
    concept: string;
    execution: string;
    deliverables: string[];
    tools: string[];
  };
}

export interface BrandLogoItem {
  id: string;
  name: string;
  logoSrc: string;
  opticalHeight: number;
  opticalOffsetY?: number;
}

export const POLAROID_STACK: PolaroidItem[] = [
  {
    id: "pol-01",
    caption: "THINK BEFORE YOU DESIGN — CTRLART '26",
    tag: "01 · PRINT & COLLAGE",
    src: "/images/polaroids/tbyd-poster.webp",
    baseX: -3,
    rotateDeg: 8,
    startP: 0.08,
    endP: 0.42,
  },
  {
    id: "pol-02",
    caption: "AÏN SAÏSS — TON TOP 4 DE 2026",
    tag: "02 · ART DIRECTION",
    src: "/images/polaroids/ain-saiss-top4.webp",
    baseX: 4,
    rotateDeg: -4,
    startP: 0.36,
    endP: 0.68,
  },
  {
    id: "pol-03",
    caption: "CHIAROSCURO STUDIO — CASABLANCA '26",
    tag: "03 · FILM & PORTRAIT",
    src: "/images/polaroids/lightbox-process.webp",
    baseX: -1,
    rotateDeg: 4,
    startP: 0.64,
    endP: 0.94,
  },
];

export const SELECTED_CAMPAIGNS: CampaignProject[] = [
  {
    id: "ain-saiss",
    slug: "ain-saiss",
    index: "01",
    brand: "Aïn Saïss",
    client: "Aïn Saïss Citron (Agency Campaign)",
    location: "Casablanca, MA",
    role: "Video Direction & Social Campaign",
    year: "2026",
    shortDesc:
      "Fast-paced 12s citrus commercial reel and 'Ton Top 4 de 2026' visual carousel series crafted for national social rollout.",
    mediaType: "video",
    mediaSrc: "/videos/ain-saiss.mp4",
    posterSrc: "/images/campaigns/ain-saiss.webp",
    accentHex: "#D92626",
    metrics: [
      { label: "HERO FORMAT", value: "12S REEL" },
      { label: "SOCIAL SYSTEM", value: "TOP 4 SERIES" },
      { label: "DELIVERY", value: "9:16 & 4:5" },
    ],
    slides: [
      {
        id: "as-01",
        number: "01",
        label: "KEY VISUAL",
        headline: "TON TOP 4 DE 2026",
        caption:
          "Modular wrapped carousel anchored by crisp product lighting, cobalt motion waves, and bold condensed typography.",
        imageSrc: "/images/decks/ain-saiss-01.webp",
      },
      {
        id: "as-02",
        number: "02",
        label: "COLLECTOR CARDS",
        headline: "730L · 2026 WRAPPED",
        caption:
          "Holographic foil packs and Top Fan 0.1% badge cards designed to turn daily hydration rituals into shareable social proof.",
        imageSrc: "/images/decks/ain-saiss-02.webp",
      },
      {
        id: "as-03",
        number: "03",
        label: "EDITORIAL GRID",
        headline: "SOCIAL ROLLOUT SYSTEM",
        caption:
          "Consistent grid rules designed for rapid seasonal adaptation across Instagram and TikTok.",
        imageSrc: "/images/decks/ain-saiss-03.webp",
      },
    ],
    caseStudy: {
      brief:
        "Refresh Aïn Saïss Citron's digital presence for a younger Moroccan audience with thumb-stopping motion and bold editorial visuals.",
      insight:
        "Hydration content often feels generic; tying product freshness to personal 2026 rituals and crisp sound design drives significantly higher completion.",
      concept:
        "Tactile kinetic pacing — macro condensation textures paired with bold condensed French/Darija typography.",
      execution:
        "Delivered a 12-second hero commercial reel alongside modular carousel templates for Instagram & TikTok.",
      deliverables: [
        "12s Commercial Reel",
        "Top 4 Editorial Carousel",
        "Motion Cutdowns",
      ],
      tools: ["Premiere Pro", "After Effects", "Photoshop"],
    },
  },
  {
    id: "valencia-pfe",
    slug: "valencia-pfe",
    index: "02",
    brand: "Valencia (PFE)",
    client: "Valencia Maroc — CCA L'uZine PFE",
    location: "Casablanca, MA",
    role: "Creative Direction & Commercial Film",
    year: "2026",
    shortDesc:
      "End-of-studies CCA commercial film rooted in authentic Moroccan Darija storytelling: 'Ferha sghira wla kbira, sir m3a Valencia.'",
    mediaType: "video",
    mediaSrc: "/videos/valencia-pfe.mp4",
    posterSrc: "/images/campaigns/valencia.webp",
    accentHex: "#C85A28",
    metrics: [
      { label: "PROGRAM", value: "CCA L'UZINE" },
      { label: "LANGUAGE", value: "DARIJA TVC" },
      { label: "ROLE", value: "END-TO-END" },
    ],
    slides: [
      {
        id: "val-01",
        number: "01",
        label: "HERO KEY VISUAL",
        headline: "FERHA SGHIRA WLA KBIRA",
        caption:
          "Golden rim-lit studio cinematography framing Valencia Essentiel with warm tactile atmosphere.",
        imageSrc: "/images/decks/valencia-01.webp",
      },
      {
        id: "val-02",
        number: "02",
        label: "BIG IDEA & PILLARS",
        headline: "STRATEGIC CAMPAIGN ARCHITECTURE",
        caption:
          "Three content pillars connecting everyday Moroccan family victories with vibrant social storytelling.",
        imageSrc: "/images/decks/valencia-02.webp",
      },
      {
        id: "val-03",
        number: "03",
        label: "ART DIRECTION",
        headline: "1 SITUATION = 1 CAPSULE",
        caption:
          "Digital activation and gamified social capsules crafted to convert cultural relatability into recall.",
        imageSrc: "/images/decks/valencia-03.webp",
      },
      {
        id: "val-04",
        number: "04",
        label: "DIGITAL ECOSYSTEM",
        headline: "VALENCIA ICE TEA ROLLOUT",
        caption:
          "Cross-platform KPI roadmap spanning hero film, creator reels, and interactive brand challenges.",
        imageSrc: "/images/decks/valencia-04.webp",
      },
    ],
    caseStudy: {
      brief:
        "Conceive, direct, and edit a full-scale brand commercial for Valencia as the capstone PFE at the Content Creation Academy (L'uZine).",
      insight:
        "Moroccan households connect with warmth and shared everyday victories more than polished corporate scripts.",
      concept:
        "A relatable, rhythm-driven Darija film celebrating small and big moments around the table with natural golden lighting.",
      execution:
        "Full pipeline from strategic brief and storyboard to shooting, color grading, sound mixing, and final delivery.",
      deliverables: [
        "Full Commercial Film",
        "Campaign Concept Deck",
        "Social Teasers",
      ],
      tools: ["Premiere Pro", "Color Grading", "Direction"],
    },
  },
  {
    id: "inwi-sir-b3id",
    slug: "inwi-sir-b3id",
    index: "03",
    brand: "inwi — Sir B3id",
    client: "inwi Maroc (5G Strategic Pitch)",
    location: "Casablanca, MA",
    role: "Brand Strategy & 5G Pitch Deck",
    year: "2026",
    shortDesc:
      "12-slide 5G launch pitch architecture covering strategic insight, 'Sir B3id' big idea, 45s TVC script, and multi-channel KPIs.",
    mediaType: "image",
    mediaSrc: "/images/campaigns/inwi-pitch.webp",
    posterSrc: "/images/campaigns/inwi-pitch.webp",
    accentHex: "#D92626",
    metrics: [
      { label: "DECK SCOPE", value: "12+ SLIDES" },
      { label: "HERO SCRIPT", value: "30–45S TVC" },
      { label: "CHANNELS", value: "360° 5G" },
    ],
    slides: [
      {
        id: "inwi-01",
        number: "01",
        label: "BRIEF & CHALLENGE",
        headline: "BEYOND RAW SPEED SPECS",
        caption:
          "Reframing 5G from a technical telecom metric into an emotional catalyst for Moroccan builders and creators.",
        imageSrc: "/images/decks/inwi-01.webp",
      },
      {
        id: "inwi-02",
        number: "02",
        label: "CONSUMER INSIGHT",
        headline: "LA VÉRITÉ HUMAINE",
        caption:
          "Gen-Z founders, gamers, and creatives don't buy megabits — they buy uninterrupted momentum anywhere in Morocco.",
        imageSrc: "/images/decks/inwi-02.webp",
      },
      {
        id: "inwi-03",
        number: "03",
        label: "LA GRANDE IDÉE",
        headline: "SIR B3ID — GO FURTHER",
        caption:
          "A bold bilingual platform proving great distances never stop those with a clear horizon.",
        imageSrc: "/images/decks/inwi-03.webp",
      },
      {
        id: "inwi-04",
        number: "04",
        label: "VISUAL DIRECTION · 1960S",
        headline: "SEPIA HERITAGE GRADE",
        caption:
          "Intergenerational film opening in warm nostalgic tones showing Moroccan determination across decades.",
        imageSrc: "/images/decks/inwi-04.webp",
      },
      {
        id: "inwi-05",
        number: "05",
        label: "VISUAL DIRECTION · TODAY",
        headline: "VIBRANT 5G NOW",
        caption:
          "Seamless match-cut into today's vibrant violet-magenta palette as Moroccan talents ship in real time.",
        imageSrc: "/images/decks/inwi-05.webp",
      },
      {
        id: "inwi-06",
        number: "06",
        label: "ECOSYSTEM & KPIS",
        headline: "MULTI-CHANNEL 5G ROLLOUT",
        caption:
          "TV, cinema, campus tours, #Challenge_SirB3id creator activations, and measurable funnel conversion KPIs.",
        imageSrc: "/images/decks/inwi-06.webp",
      },
    ],
    caseStudy: {
      brief:
        "Position inwi's 5G rollout not as raw speed specs, but as an enabler of Moroccan creative ambition and next-gen mobility.",
      insight:
        "Gen-Z creators and founders don't buy megabits — they buy zero-latency freedom to build, stream, and ship from anywhere.",
      concept:
        "'Sir B3id' — a 360° campaign connecting cinema-grade 45s TVC storytelling with street-level digital activations.",
      execution:
        "Structured complete agency pitch deck: competitive audit, consumer insight, hero script, media mix, and KPI framework.",
      deliverables: [
        "12-Slide Strategy Deck",
        "30–45s TVC Script",
        "Multi-Channel Plan",
      ],
      tools: ["Strategic Planning", "Copywriting", "Presentation Design"],
    },
  },
  {
    id: "red-bull-treatment",
    slug: "red-bull-treatment",
    index: "04",
    brand: "Red Bull Treatment",
    client: "Red Bull — The Spark (Director's Book)",
    location: "Casablanca, MA",
    role: "Director's Treatment & Visual Mood",
    year: "2026",
    shortDesc:
      "High-contrast cinematic Director's Treatment detailing camera approach, chiaroscuro lighting mood, casting, and tactile production aesthetics.",
    mediaType: "image",
    mediaSrc: "/images/campaigns/redbull-treatment.webp",
    posterSrc: "/images/campaigns/redbull-treatment.webp",
    accentHex: "#D92626",
    metrics: [
      { label: "FORMAT", value: "DIRECTOR BOOK" },
      { label: "AESTHETIC", value: "35MM CHIAROSCURO" },
      { label: "CHAPTERS", value: "04 SECTIONS" },
    ],
    slides: [
      {
        id: "rb-01",
        number: "01",
        label: "DIRECTOR'S NOTE",
        headline: "THIS PROJECT FOR ME",
        caption:
          "Personal creative manifesto framing intensity as the silent spark right before kinetic release.",
        imageSrc: "/images/decks/redbull-01.webp",
      },
      {
        id: "rb-02",
        number: "02",
        label: "VISUAL APPROACH",
        headline: "HANDHELD MEETS PRECISION",
        caption:
          "Alternating intimate wide-close handheld tracking with razor-locked high-speed macro frames.",
        imageSrc: "/images/decks/redbull-02.webp",
      },
      {
        id: "rb-03",
        number: "03",
        label: "LIGHTING MOOD",
        headline: "COBALT, CRIMSON & SHADOW",
        caption:
          "Motivated hard key light slicing through night neon and industrial haze for visceral depth.",
        imageSrc: "/images/decks/redbull-03.webp",
      },
      {
        id: "rb-04",
        number: "04",
        label: "CASTING & PRESENCE",
        headline: "AUTHENTIC PERFORMANCE",
        caption:
          "Raw micro-expressions and grounded street casting anchoring the film's emotional punch.",
        imageSrc: "/images/decks/redbull-04.webp",
      },
    ],
    caseStudy: {
      brief:
        "Translate high-adrenaline athlete storytelling into a disciplined director's book ready for commercial production.",
      insight:
        "True intensity lives in the quiet breath before impact — contrasting deep shadows with razor-sharp kinetic cuts.",
      concept:
        "35mm anamorphic visual language with motivated sodium/daylight lighting and raw handheld intimacy.",
      execution:
        "Authored and designed the complete editorial treatment: director's note, visual approach, lighting moodboards, and casting guide.",
      deliverables: [
        "Director's Treatment Book",
        "Lighting & Lens Lookbook",
        "Visual References",
      ],
      tools: ["Art Direction", "Cinematography", "Editorial Layout"],
    },
  },
  {
    id: "sir-mobility",
    slug: "sir-mobility",
    index: "05",
    brand: "SiR™ Mobility",
    client: "SiR™ Urban Transit Concept",
    location: "Casablanca, MA",
    role: "Brand Identity & Urban System",
    year: "2026",
    shortDesc:
      "Complete urban mobility identity — naming, 'Architecture of Movement' Swiss grid system, and tram/bus environmental mockups.",
    mediaType: "image",
    mediaSrc: "/images/campaigns/sir-mobility.webp",
    posterSrc: "/images/campaigns/sir-mobility.webp",
    accentHex: "#D92626",
    metrics: [
      { label: "SYSTEM", value: "SWISS GRID" },
      { label: "TOUCHPOINTS", value: "TRAM · BUS · APP" },
      { label: "NAMING", value: "SIR™ (DARIJA)" },
    ],
    slides: [
      {
        id: "sir-01",
        number: "01",
        label: "NAMING & MARK",
        headline: "WHY 'SIR'?",
        caption:
          "Derived from Moroccan Darija ('Go / Move'), distilled into a forward-flowing geometric wordmark across Casablanca transit.",
        imageSrc: "/images/decks/sir-01.webp",
      },
      {
        id: "sir-02",
        number: "02",
        label: "ENVIRONMENTAL DESIGN",
        headline: "THE ARCHITECTURE OF MOVEMENT",
        caption:
          "Connected stroke geometry and teal-green reliability cues engineered for legibility across busy urban boulevards.",
        imageSrc: "/images/decks/sir-02.webp",
      },
      {
        id: "sir-03",
        number: "03",
        label: "BRAND PROMISE",
        headline: "WITH SIR, YOUR JOURNEY IS EASIER",
        caption:
          "Unified typographic clarity spanning station signage, vehicle liveries, and commuter digital passes.",
        imageSrc: "/images/decks/sir-03.webp",
      },
    ],
    caseStudy: {
      brief:
        "Design a unified, hyper-legible visual identity for modern urban transit spanning wayfinding, vehicles, and digital touchpoints.",
      insight:
        "Commuters process transit graphics at speed — clarity, directional geometry, and high contrast beat decorative branding.",
      concept:
        "'Architecture of Movement' — modular Swiss typography paired with directional vectors applied across tramways and buses.",
      execution:
        "Created the brand name, geometric logomark, color hierarchy, signage rules, and full environmental vehicle mockups.",
      deliverables: [
        "Naming & Logomark",
        "Swiss Grid System",
        "Tram & Bus Mockups",
      ],
      tools: ["Illustrator", "Photoshop", "Brand Systems"],
    },
  },
  {
    id: "saga-agency-mix",
    slug: "saga-agency-mix",
    index: "06",
    brand: "Saga Agency Reel",
    client: "Saga Communication, Casablanca",
    location: "Casablanca, MA",
    role: "Graphic Design, Content & Strategic Marketing",
    year: "2026–27",
    shortDesc:
      "Multi-brand agency production across 8 active accounts — Aïn Saïss, Sidi Harazem, Afriquia, AutoGo, Texaco, Sela Park Casablanca, Oasis Café & Kool Smoothie.",
    mediaType: "video",
    mediaSrc: "/videos/saga-reel.mp4",
    posterSrc: "/images/campaigns/saga-mix.webp",
    accentHex: "#D92626",
    metrics: [
      { label: "ACCOUNTS", value: "8 BRANDS" },
      { label: "TENURE", value: "NOV 26 – MAR 27" },
      { label: "DISCIPLINES", value: "STRATEGY & CRAFT" },
    ],
    slides: [
      {
        id: "saga-01",
        number: "01",
        label: "STRATEGIC PLANNING",
        headline: "STRATÉGIE MARKETING & BRIEFS",
        caption:
          "Positioning architectures, brand archetypes, and editorial calendars engineered for real Moroccan retail, energy, and FMCG clients.",
        imageSrc: "/images/decks/saga-01.webp",
      },
      {
        id: "saga-02",
        number: "02",
        label: "MULTI-BRAND REEL",
        headline: "AFRIQUIA · AÏN SAÏSS · OASIS · KOOL",
        caption:
          "High-cadence reels, stop-motion spots, and digital key visuals across Saga's 8 client accounts balancing strict brand guidelines with fresh direction.",
        imageSrc: "/images/decks/saga-02.webp",
      },
      {
        id: "saga-03",
        number: "03",
        label: "END-TO-END PRODUCTION",
        headline: "PUBLICITÉS GLOBALES & META ADS",
        caption:
          "Full-chain solo execution from concept script and copywriting through shoot direction, edit, and paid social cutdowns.",
        imageSrc: "/images/decks/saga-03.webp",
      },
    ],
    caseStudy: {
      brief:
        "Drive multi-brand digital calendars, short-form commercials, key visuals, and strategic concepts across 8 major Moroccan accounts at Saga Communication.",
      insight:
        "Each brand — from Afriquia and Texaco to Oasis Café, Kool Smoothie, Sela Park Casablanca, Sidi Harazem, AutoGo, and Aïn Saïss — requires its own distinct cultural voice while shipping at agency speed.",
      concept:
        "Cross-disciplinary execution blending strategic positioning with tactile art direction, stop-motion craft, and thumb-stopping social reels.",
      execution:
        "Delivered social reels, key visuals, motion concepts, and strategic briefs across energy, retail, hospitality, and FMCG accounts.",
      deliverables: [
        "8-Brand Social Reels & Cutdowns",
        "Campaign Key Visuals",
        "Strategic Briefs & Editorial Calendars",
      ],
      tools: ["Premiere Pro", "After Effects", "Photoshop", "Digital Strategy"],
    },
  },
];

export function getCampaignBySlug(slug: string): CampaignProject | undefined {
  return SELECTED_CAMPAIGNS.find((c) => c.slug === slug);
}

export function getNextCampaign(slug: string): CampaignProject {
  const idx = SELECTED_CAMPAIGNS.findIndex((c) => c.slug === slug);
  return SELECTED_CAMPAIGNS[(idx + 1) % SELECTED_CAMPAIGNS.length];
}

/**
 * 20 Curated Monochrome White PNG Brand Logos (pre-bundled in public/logos/).
 * Black variants are also included in public/logos-black/ for light backgrounds.
 */
export const CV_BRAND_LOGOS: BrandLogoItem[] = [
  { id: "saga", name: "SAGA COMMUNICATION", logoSrc: "/logos/saga.png", opticalHeight: 28 },
  { id: "valencia", name: "VALENCIA", logoSrc: "/logos/valencia.png", opticalHeight: 32 },
  { id: "ain-saiss", name: "AÏN SAÏSS", logoSrc: "/logos/ain-saiss.png", opticalHeight: 34 },
  { id: "inwi", name: "INWI", logoSrc: "/logos/inwi.png", opticalHeight: 20 },
  { id: "sela-park", name: "SELA PLAZA", logoSrc: "/logos/sela-park.png", opticalHeight: 32 },
  { id: "sidi-harazem", name: "SIDI HARAZEM", logoSrc: "/logos/sidi-harazem.png", opticalHeight: 32 },
  { id: "afriquia", name: "AFRIQUIA", logoSrc: "/logos/afriquia.png", opticalHeight: 28 },
  { id: "texaco", name: "TEXACO", logoSrc: "/logos/texaco.png", opticalHeight: 22 },
  { id: "aradei-capital", name: "ARADEI CAPITAL", logoSrc: "/logos/aradei-capital.png", opticalHeight: 26 },
  { id: "orange", name: "ORANGE", logoSrc: "/logos/orange.png", opticalHeight: 30 },
  { id: "renault", name: "RENAULT", logoSrc: "/logos/renault.png", opticalHeight: 32 },
  { id: "epson", name: "EPSON", logoSrc: "/logos/epson.png", opticalHeight: 19 },
  { id: "nikon", name: "NIKON", logoSrc: "/logos/nikon.png", opticalHeight: 22 },
  { id: "luzine", name: "L'UZINE CASABLANCA", logoSrc: "/logos/luzine.png", opticalHeight: 28 },
  { id: "ctrlart", name: "CTRLART", logoSrc: "/logos/ctrlart.png", opticalHeight: 28 },
  { id: "um6p", name: "UM6P", logoSrc: "/logos/um6p.png", opticalHeight: 32 },
  { id: "um6p-explorer", name: "UM6P EXPLORER", logoSrc: "/logos/um6p-explorer.png", opticalHeight: 24 },
  { id: "injaz", name: "INJAZ AL MAGHRIB", logoSrc: "/logos/injaz.png", opticalHeight: 24 },
  { id: "revenuecat", name: "REVENUECAT", logoSrc: "/logos/revenuecat.png", opticalHeight: 22 },
  { id: "fsbm", name: "FSBM BEN M'SICK", logoSrc: "/logos/fsbm.png", opticalHeight: 28 },
];
