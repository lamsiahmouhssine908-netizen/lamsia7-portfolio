import type { MetadataRoute } from "next";
import { SELECTED_CAMPAIGNS } from "@/data/campaigns";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://lamsia7.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudies = SELECTED_CAMPAIGNS.map((c) => ({
    url: `${SITE_URL}/work/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...caseStudies,
  ];
}
