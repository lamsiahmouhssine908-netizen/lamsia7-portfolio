import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Antonio, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { BgLayers } from "@/components/textures/BgLayers";
import { SiteChrome } from "@/components/chrome/SiteChrome";
import { HERO_SEQUENCE_VIDEOS } from "@/data/trackRecord";

const antonio = Antonio({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-display-family",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-body-family",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-family",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://lamsia7.vercel.app";

const AVAILABLE_HERO_VIDEOS = HERO_SEQUENCE_VIDEOS.filter((relPath) =>
  fs.existsSync(path.join(process.cwd(), "public", relPath.replace(/^\//, "")))
);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LAMSIA7 — Mouhssine Lamsiah | Art Direction, Cinema & Code",
    template: "%s | LAMSIA7",
  },
  description:
    "Edition 2026 Portfolio of Mouhssine Lamsiah (LAMSIA7) — Creative Direction, Brand Strategy, 35mm Motion & Interactive Engineering from Casablanca, Morocco.",
  keywords: [
    "Mouhssine Lamsiah",
    "LAMSIA7",
    "Art Direction Casablanca",
    "Creative Director Morocco",
    "Brand Strategy",
    "Motion Design",
    "Interactive Developer",
    "Next.js Portfolio",
  ],
  authors: [{ name: "Mouhssine Lamsiah" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "LAMSIA7 — Edition 2026",
    title: "LAMSIA7 — Mouhssine Lamsiah | Art Direction, Cinema & Code",
    description:
      "Tactile campaigns, 35mm cinema, brand systems & 60fps interactive engineering from Casablanca.",
  },
  twitter: {
    card: "summary_large_image",
    title: "LAMSIA7 — Mouhssine Lamsiah",
    description:
      "Art Direction, 35mm Cinema & Interactive Systems — Edition 2026, Casablanca.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="home"
      className={`${antonio.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <SmoothScrollProvider>
          <BgLayers />
          <SiteChrome availableHeroVideos={AVAILABLE_HERO_VIDEOS}>
            {children}
          </SiteChrome>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
