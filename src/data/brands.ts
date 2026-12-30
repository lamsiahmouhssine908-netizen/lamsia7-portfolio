export interface ShowcaseBrandLogo {
  id: string;
  name: string;
  logoSrc: string;
  /** Optically balanced desktop height in px (calibrated visually against each mark's aspect ratio). */
  displayHeight: number;
}

export interface BrandShowcaseGroup {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  caption: string;
  brands: ShowcaseBrandLogo[];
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
      },
      {
        id: "ain-saiss",
        name: "Aïn Saïss",
        logoSrc: "/logos-black/ain-saiss.png",
        displayHeight: 66,
      },
      {
        id: "sidi-harazem",
        name: "Sidi Harazem",
        logoSrc: "/logos-black/sidi-harazem.png",
        displayHeight: 62,
      },
      {
        id: "texaco",
        name: "Texaco",
        logoSrc: "/logos-black/texaco.png",
        displayHeight: 38,
      },
      {
        id: "sela-park",
        name: "Sela Plaza",
        logoSrc: "/logos-black/sela-park.png",
        displayHeight: 60,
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
      },
      {
        id: "valencia",
        name: "Valencia",
        logoSrc: "/logos-black/valencia.png",
        displayHeight: 62,
      },
      {
        id: "inwi",
        name: "inwi",
        logoSrc: "/logos-black/inwi.png",
        displayHeight: 32,
      },
      {
        id: "orange",
        name: "Orange",
        logoSrc: "/logos-black/orange.png",
        displayHeight: 58,
      },
      {
        id: "aradei-capital",
        name: "Aradei Capital",
        logoSrc: "/logos-black/aradei-capital.png",
        displayHeight: 52,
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
      },
      {
        id: "nikon",
        name: "Nikon",
        logoSrc: "/logos-black/nikon.png",
        displayHeight: 36,
      },
      {
        id: "renault",
        name: "Renault",
        logoSrc: "/logos-black/renault.png",
        displayHeight: 66,
      },
      {
        id: "revenuecat",
        name: "RevenueCat",
        logoSrc: "/logos-black/revenuecat.png",
        displayHeight: 38,
      },
      {
        id: "injaz",
        name: "INJAZ Al-Maghrib",
        logoSrc: "/logos-black/injaz.png",
        displayHeight: 46,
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
      },
      {
        id: "um6p",
        name: "UM6P",
        logoSrc: "/logos-black/um6p.png",
        displayHeight: 66,
      },
      {
        id: "um6p-explorer",
        name: "UM6P Explorer",
        logoSrc: "/logos-black/um6p-explorer.png",
        displayHeight: 44,
      },
      {
        id: "fsbm",
        name: "FSBM Ben M'Sick",
        logoSrc: "/logos-black/fsbm.png",
        displayHeight: 54,
      },
      {
        id: "ctrlart",
        name: "Club CtrlArt",
        logoSrc: "/logos-black/ctrlart.png",
        displayHeight: 54,
      },
    ],
  },
] as const;
