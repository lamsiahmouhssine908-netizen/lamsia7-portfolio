"use client";

import React, { useEffect } from "react";
import type { CampaignProject } from "@/data/campaigns";
import { SlantedClose } from "@/components/brand/BrandMarks";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { usePageTransition } from "@/components/chrome/TransitionProvider";
import { foley } from "@/lib/foleyAudio";

interface CaseStudyDrawerProps {
  project: CampaignProject | null;
  onClose: () => void;
}

export function CaseStudyDrawer({ project, onClose }: CaseStudyDrawerProps) {
  const { navigateTo } = usePageTransition();

  useEffect(() => {
    if (!project) return;
    foley.playCameraShutter();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const { caseStudy } = project;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.brand} Case Study`}
      onClick={onClose}
      className="fixed inset-0 z-[98] flex justify-end bg-black/75 backdrop-blur-md"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full max-w-[760px] flex-col overflow-y-auto border-l border-white/10 bg-[var(--color-obsidian)] text-[var(--color-cotton)] shadow-2xl"
        data-lenis-prevent
      >
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[var(--color-obsidian)]/90 px-6 py-5 backdrop-blur-md md:px-10">
          <div className="flex items-center gap-3">
            <span className="eyebrow text-[var(--color-red-pantone)]">
              CASE {project.index} · {project.year}
            </span>
            <span className="eyebrow text-white/40">/</span>
            <span className="eyebrow text-white/75">{project.role}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 transition-colors hover:border-[var(--color-red-pantone)] hover:text-[var(--color-red-pantone)]"
          >
            <SlantedClose className="h-3 w-auto" />
          </button>
        </div>

        <div className="flex flex-col gap-10 px-6 py-8 md:px-10 md:py-10">
          <div>
            <h2 className="display display-lg text-[var(--color-cotton)]">
              {project.brand}
            </h2>
            <p className="mt-3 max-w-[54ch] text-[var(--color-taupe)]">
              {project.shortDesc}
            </p>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#181920]">
            {project.mediaType === "video" ? (
              <video
                src={project.mediaSrc}
                poster={project.posterSrc}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={project.mediaSrc}
                alt={project.brand}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="grid gap-6 border-y border-white/10 py-8 sm:grid-cols-2">
            {[
              { label: "01 · BRIEF", text: caseStudy.brief },
              { label: "02 · INSIGHT", text: caseStudy.insight },
              { label: "03 · CONCEPT", text: caseStudy.concept },
              { label: "04 · EXECUTION", text: caseStudy.execution },
            ].map((block) => (
              <div key={block.label} className="space-y-2">
                <p className="eyebrow text-[var(--color-red-pantone)]">
                  {block.label}
                </p>
                <p className="text-[14px] leading-relaxed text-[var(--color-cotton)]/85">
                  {block.text}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="eyebrow mb-3 text-white/50">DELIVERABLES</p>
              <ul className="space-y-1.5 text-[14px]">
                {caseStudy.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-[var(--color-red-pantone)]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-3 text-white/50">TOOLS &amp; CRAFT</p>
              <div className="flex flex-wrap gap-2">
                {caseStudy.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-white/80"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6">
            <RisingDomePill
              variant="red-hero"
              className="w-full py-5 text-[16px]"
              onClick={() => {
                onClose();
                navigateTo(`/work/${project.slug}`);
              }}
            >
              OPEN FULL CASE STUDY &amp; DECK ↗
            </RisingDomePill>
          </div>
        </div>
      </aside>
    </div>
  );
}
