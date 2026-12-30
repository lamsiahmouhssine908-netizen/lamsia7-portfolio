import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  SELECTED_CAMPAIGNS,
  getCampaignBySlug,
  getNextCampaign,
} from "@/data/campaigns";
import { CaseStudyView } from "@/components/work/CaseStudyView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return SELECTED_CAMPAIGNS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getCampaignBySlug(slug);
  if (!project) return { title: "Case Study — LAMSIA7" };

  return {
    title: `${project.brand} — Case Study`,
    description: project.shortDesc,
  };
}

export default async function CampaignCaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getCampaignBySlug(slug);
  if (!project) notFound();

  const nextProject = getNextCampaign(slug);

  return <CaseStudyView project={project} nextProject={nextProject} />;
}
