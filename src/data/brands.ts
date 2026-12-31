export interface ShowcaseBrandLogo {
  id: string;
  name: string;
  logoSrc: string;
  /** Optically balanced desktop height in px (calibrated visually against each mark's aspect ratio). */
  displayHeight: number;
  role: string;
  year: string;
  context: string;
  summary: string;
  deliverables: readonly string[];
  actionLabel?: string;
  actionHref?: string;
}

export interface BrandShowcaseGroup {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  caption: string;
  brands: readonly ShowcaseBrandLogo[];
}

export const BRAND_SHOWCASE_GROUPS: readonly BrandShowcaseGroup[] = [
  {
    id: "agency",
    index: "01",
    shortLabel: "Agency",
    title: "Agency Accounts",
    caption:
      "Multi-brand creative direction, social reels, and key visuals produced at Saga Communication.",
    brands: [
      {
        id: "afriquia",
        name: "Afriquia",
        logoSrc: "/logos-black/afriquia.png",
        displayHeight: 54,
        role: "Brand Content & Social Visuals",
        year: "2026–27",
        context: "Saga Communication · Account",
        summary:
          "Multi-format social campaigns, seasonal key visuals, and kinetic reels produced for Afriquia inside Saga Communication's creative studio.",
        deliverables: ["Social Campaigns", "Key Visuals", "Motion Reels"],
        actionLabel: "View Agency Reel",
        actionHref: "/work/saga-agency-mix",
      },
      {
        id: "ain-saiss",
        name: "Aïn Saïss",
        logoSrc: "/logos-black/ain-saiss.png",
        displayHeight: 66,
        role: "Video Direction & Social Campaign",
        year: "2026",
        context: "Saga Communication · Flagship",
        summary:
          "Fast-paced 12s citrus commercial reel and 'Ton Top 4 de 2026' wrapped carousel series crafted for national Instagram & TikTok rollout.",
        deliverables: ["12s Hero Reel", "Top 4 Carousel", "9:16 & 4:5 Systems"],
        actionLabel: "Open Case Study",
        actionHref: "/work/ain-saiss",
      },
      {
        id: "sidi-harazem",
        name: "Sidi Harazem",
        logoSrc: "/logos-black/sidi-harazem.png",
        displayHeight: 62,
        role: "Art Direction & Social Content",
        year: "2026–27",
        context: "Saga Communication · Account",
        summary:
          "Editorial social carousels, visual storytelling, and hydration campaign assets crafted across Saga's national beverage portfolio.",
        deliverables: ["Editorial Carousels", "Art Direction", "Social Assets"],
        actionLabel: "View Agency Reel",
        actionHref: "/work/saga-agency-mix",
      },
      {
        id: "texaco",
        name: "Texaco",
        logoSrc: "/logos-black/texaco.png",
        displayHeight: 38,
        role: "Commercial Visuals & Motion",
        year: "2026–27",
        context: "Saga Communication · Account",
        summary:
          "High-contrast automotive key visuals, product spotlight graphics, and social motion cutdowns for Texaco Morocco.",
        deliverables: ["Key Visuals", "Motion Cutdowns", "Product Design"],
        actionLabel: "View Agency Reel",
        actionHref: "/work/saga-agency-mix",
      },
      {
        id: "sela-park",
        name: "Sela Plaza",
        logoSrc: "/logos-black/sela-park.png",
        displayHeight: 60,
        role: "Retail Campaigns & Lifestyle Reels",
        year: "2026–27",
        context: "Saga Communication · Account",
        summary:
          "Lifestyle reels, seasonal activations, and visual communication systems for Sela Park / Sela Plaza Casablanca.",
        deliverables: ["Lifestyle Reels", "Retail Visuals", "Seasonal Campaigns"],
        actionLabel: "View Agency Reel",
        actionHref: "/work/saga-agency-mix",
      },
    ],
  },
  {
    id: "campaigns",
    index: "02",
    shortLabel: "Campaigns",
    title: "Campaigns & Agencies",
    caption:
      "Commercial films, 5G launch pitches, retail real estate, and direct agency productions.",
    brands: [
      {
        id: "saga",
        name: "Saga Communication",
        logoSrc: "/logos-black/saga.png",
        displayHeight: 54,
        role: "Creative Strategy & Motion Design",
        year: "Nov. 2026 – Mar. 2027",
        context: "Casablanca · Agency Residency",
        summary:
          "Visual identity, creative strategy, shooting, editing, motion graphics, and AI benchmarks spanning 8 flagship Moroccan client accounts.",
        deliverables: ["8 Brand Accounts", "Reels & Motion", "AI Benchmarks"],
        actionLabel: "Open Agency Mix",
        actionHref: "/work/saga-agency-mix",
      },
      {
        id: "valencia",
        name: "Valencia",
        logoSrc: "/logos-black/valencia.png",
        displayHeight: 62,
        role: "Commercial Film Director · PFE",
        year: "2026",
        context: "CCA L'uZine · Final Project",
        summary:
          "End-to-end commercial film and 360° brand campaign conceived, directed, and edited as Final Project at Content Creation Academy.",
        deliverables: ["Hero Commercial Film", "360° Pitch Deck", "Art Direction"],
        actionLabel: "Open Case Study",
        actionHref: "/work/valencia-pfe",
      },
      {
        id: "inwi",
        name: "inwi",
        logoSrc: "/logos-black/inwi.png",
        displayHeight: 32,
        role: "Creative Strategy & 5G Pitch",
        year: "2026",
        context: "Campaign Concept · Sir B3id",
        summary:
          "National 5G launch concept 'Sir B3id' blending Moroccan ambition, bold kinetic typography, and cultural digital activations.",
        deliverables: ["5G Strategy Deck", "Key Visuals", "Activation System"],
        actionLabel: "Open Case Study",
        actionHref: "/work/inwi-sir-b3id",
      },
      {
        id: "orange",
        name: "Orange",
        logoSrc: "/logos-black/orange.png",
        displayHeight: 58,
        role: "Freelance Content & Field Media",
        year: "2025–2026",
        context: "Orange Sales Agents · Direct",
        summary:
          "Independent branding assets, promotional edits, and commercial support content produced directly for Orange Sales Agents.",
        deliverables: ["Sales Media", "Video Editing", "Brand Assets"],
        actionLabel: "See Experience",
        actionHref: "#experience",
      },
      {
        id: "aradei-capital",
        name: "Aradei Capital",
        logoSrc: "/logos-black/aradei-capital.png",
        displayHeight: 52,
        role: "Retail Real Estate Visual Systems",
        year: "2026",
        context: "Sela Park / Sela Plaza Ecosystem",
        summary:
          "Retail communication assets, seasonal campaign visuals, and lifestyle reels aligned with Aradei Capital's shopping destinations.",
        deliverables: ["Retail Activations", "Key Visuals", "Social Reels"],
        actionLabel: "View Agency Reel",
        actionHref: "/work/saga-agency-mix",
      },
    ],
  },
  {
    id: "partners",
    index: "03",
    shortLabel: "Partners",
    title: "Tech & Industry Partners",
    caption:
      "Cinema workshops, global hackathons, photography masterclasses, and innovation camps.",
    brands: [
      {
        id: "epson",
        name: "Epson",
        logoSrc: "/logos-black/epson.png",
        displayHeight: 32,
        role: "Video-Mapping Residency",
        year: "2026",
        context: "Epson × FIAV Casablanca",
        summary:
          "Intensive projection mapping and spatial audiovisual scenography workshop hosted jointly with Epson and FIAV Casablanca.",
        deliverables: ["Video-Mapping", "Spatial Motion", "FIAV Workshop"],
        actionLabel: "See Credentials",
        actionHref: "#dossier",
      },
      {
        id: "nikon",
        name: "Nikon",
        logoSrc: "/logos-black/nikon.png",
        displayHeight: 36,
        role: "Photography & Lighting Masterclass",
        year: "2026",
        context: "Nikon School Morocco",
        summary:
          "Studio chiaroscuro lighting, editorial portrait framing, and 35mm visual narrative craftsmanship trained with Nikon School Morocco.",
        deliverables: ["Studio Lighting", "35mm Framing", "Editorial Photo"],
        actionLabel: "Explore Archive",
        actionHref: "#culture",
      },
      {
        id: "renault",
        name: "Renault",
        logoSrc: "/logos-black/renault.png",
        displayHeight: 66,
        role: "Mobility Innovation Sprint",
        year: "2026",
        context: "INJAZ × Renault Camp",
        summary:
          "Rapid mobility ideation, product positioning, and visual pitch storytelling created inside the INJAZ × Renault Innovation Camp.",
        deliverables: ["Mobility Concept", "Pitch Storytelling", "Rapid Prototype"],
        actionLabel: "View Honors",
        actionHref: "#awards",
      },
      {
        id: "revenuecat",
        name: "RevenueCat",
        logoSrc: "/logos-black/revenuecat.png",
        displayHeight: 38,
        role: "Product Builder · Global Hackathon",
        year: "2026",
        context: "RevenueCat Shipaton",
        summary:
          "Mobile product concept, crisp UI architecture, and launch visuals designed and shipped during the global RevenueCat Shipaton.",
        deliverables: ["Mobile UI/UX", "Rapid Shipping", "Launch Visuals"],
        actionLabel: "View Honors",
        actionHref: "#awards",
      },
      {
        id: "injaz",
        name: "INJAZ Al-Maghrib",
        logoSrc: "/logos-black/injaz.png",
        displayHeight: 46,
        role: "Venture Design & Pitch Strategy",
        year: "2026",
        context: "Innovation Camp Program",
        summary:
          "Entrepreneurial product concepts, identity design, and live jury pitch decks developed within INJAZ Al-Maghrib innovation sprints.",
        deliverables: ["Venture Strategy", "Pitch Deck", "Product Identity"],
        actionLabel: "View Honors",
        actionHref: "#awards",
      },
    ],
  },
  {
    id: "institutions",
    index: "04",
    shortLabel: "Institutions",
    title: "Institutions & Collectives",
    caption:
      "Creative academy residency, university communication leadership, and venture incubation.",
    brands: [
      {
        id: "luzine",
        name: "L'uZine Casablanca",
        logoSrc: "/logos-black/luzine.png",
        displayHeight: 54,
        role: "Content Creation Academy (CCA)",
        year: "2026 · 10 Months",
        context: "Fondation Touria & Abdelaziz Tazi",
        summary:
          "10-month intensive creative residency covering commercial cinema, art direction, 360° campaign strategy, and the Valencia PFE film.",
        deliverables: ["Commercial Cinema", "Art Direction", "PFE Valencia"],
        actionLabel: "Watch PFE Film",
        actionHref: "/work/valencia-pfe",
      },
      {
        id: "um6p",
        name: "UM6P",
        logoSrc: "/logos-black/um6p.png",
        displayHeight: 66,
        role: "Innovation & Venture Track",
        year: "2026",
        context: "UM6P Startup Ecosystem",
        summary:
          "Product branding, creative engineering, and venture incubation built inside UM6P's national innovation and founder ecosystem.",
        deliverables: ["Startup Branding", "Product Concept", "Pitch Design"],
        actionLabel: "View Honors",
        actionHref: "#awards",
      },
      {
        id: "um6p-explorer",
        name: "UM6P Explorer",
        logoSrc: "/logos-black/um6p-explorer.png",
        displayHeight: 44,
        role: "Incubated Founder · Portfolia",
        year: "2026",
        context: "UM6P Explorer Innovation Program",
        summary:
          "Brand identity and creative-tech product concept 'Portfolia' selected and incubated inside UM6P Explorer Innovation Program.",
        deliverables: ["Portfolia Brand", "Product UX", "Incubation Track"],
        actionLabel: "See Archive",
        actionHref: "#culture",
      },
      {
        id: "fsbm",
        name: "FSBM Ben M'Sick",
        logoSrc: "/logos-black/fsbm.png",
        displayHeight: 54,
        role: "CS Degree · 3D Twin · 3× UH2C Laureate",
        year: "2024–2026",
        context: "Université Hassan II de Casablanca",
        summary:
          "Computer Science Licence, 3× Distinguished Student award, BioCheck Master BDQ live platform, and interactive Three.js 3D campus twin.",
        deliverables: ["3D Digital Twin", "BioCheck Platform", "3× UH2C Honors"],
        actionLabel: "Explore Systems",
        actionHref: "#systems",
      },
      {
        id: "ctrlart",
        name: "Club CtrlArt",
        logoSrc: "/logos-black/ctrlart.png",
        displayHeight: 54,
        role: "Co-Founder, Team Leader & Art Director",
        year: "2023 – Nov. 2026",
        context: "FSBM / UH2C · ~100 Members",
        summary:
          "Co-founded and directed a ~100-member creative collective for 3 years, authoring Brand Guidelines 2026 and 'Think Before You Design'.",
        deliverables: ["~100 Members", "Brand Guidelines '26", "TBYD Flagship"],
        actionLabel: "See CtrlArt Archive",
        actionHref: "#culture",
      },
    ],
  },
] as const;

export const ALL_SHOWCASE_BRANDS: readonly (ShowcaseBrandLogo & {
  groupId: string;
  groupIndex: string;
  groupTitle: string;
})[] = BRAND_SHOWCASE_GROUPS.flatMap((group) =>
  group.brands.map((brand) => ({
    ...brand,
    groupId: group.id,
    groupIndex: group.index,
    groupTitle: group.title,
  }))
);

