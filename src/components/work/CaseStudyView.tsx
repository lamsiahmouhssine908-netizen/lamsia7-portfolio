"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CampaignProject } from "@/data/campaigns";
import {
  TransitionLink,
  usePageTransition,
} from "@/components/chrome/TransitionProvider";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { DeckViewer } from "./DeckViewer";
import { setDocumentTheme, setRootCssVar } from "@/hooks/useScrollCssVars";

interface CaseStudyViewProps {
  project: CampaignProject;
  nextProject: CampaignProject;
}

export function CaseStudyView({ project, nextProject }: CaseStudyViewProps) {
  const { navigateTo } = usePageTransition();
  const [heroErr, setHeroErr] = useState(false);
  const [heroMuted, setHeroMuted] = useState(true);
  const [heroPlaying, setHeroPlaying] = useState(true);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setDocumentTheme("tone-dark");
    setRootCssVar("--wipe", 0);
    setRootCssVar("--p-wipe", 0);
    setRootCssVar("--fdp", 0);
    document.documentElement.removeAttribute("data-footer-active");
  }, [project.slug]);

  const toggleHeroMute = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setHeroMuted(v.muted);
    if (v.paused) {
      v.play().catch(() => {});
      setHeroPlaying(true);
    }
  };

  const toggleHeroPlay = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setHeroPlaying(true);
    } else {
      v.pause();
      setHeroPlaying(false);
    }
  };

  const { caseStudy } = project;

  return (
    <article className="min-h-screen bg-[var(--color-obsidian)] text-[var(--color-cotton)]">
      {/* FULL-BLEED EDGE-TO-EDGE VISUAL HERO BANNER */}
      <header className="relative flex min-h-[82svh] w-full flex-col justify-between overflow-hidden bg-[#111216]">
        {/* FULL-BLEED HERO MEDIA CANVAS */}
        <div className="absolute inset-0 z-[1] h-full w-full">
          {!heroErr ? (
            project.mediaType === "video" ? (
              <video
                ref={heroVideoRef}
                src={project.mediaSrc}
                poster={project.posterSrc}
                autoPlay
                loop
                muted={heroMuted}
                playsInline
                onError={() => setHeroErr(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={project.mediaSrc}
                alt={project.brand}
                onError={() => setHeroErr(true)}
                className="h-full w-full object-cover"
              />
            )
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#23242f] via-[#111216] to-[#3a0a0a]" />
          )}

          {/* EDITORIAL DARK GRADIENT SCRIM + BOTTOM-LEFT VIGNETTE */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(17,18,22,0.58) 0%, rgba(17,18,22,0.18) 38%, rgba(17,18,22,0.72) 72%, rgba(17,18,22,0.96) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 72% 62% at 15% 88%, rgba(10,10,13,0.74) 0%, rgba(10,10,13,0.28) 54%, rgba(10,10,13,0) 82%)",
            }}
          />
        </div>

        {/* TOP BAR OVERLAID ON FULL-BLEED HERO */}
        <div className="page-gutter relative z-10 pt-24 md:pt-32">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
            <TransitionLink
              href="/"
              className="eyebrow inline-flex items-center gap-2 text-[var(--color-cotton)]/85 transition-colors hover:text-[var(--color-red-pantone)]"
            >
              <span>←</span>
              <span>BACK TO PORTFOLIO</span>
            </TransitionLink>

            <div className="flex items-center gap-3">
              <span className="eyebrow text-[var(--color-red-bright)]">
                CASE {project.index} / 06
              </span>
              <span className="eyebrow text-white/40">·</span>
              <span className="eyebrow numeric text-[var(--color-cotton)]/80">
                {project.year}
              </span>
            </div>
          </div>
        </div>

        {/* BOTTOM OVERLAID TITLE, ROLE, METRICS & VIDEO CONTROLS */}
        <div className="page-gutter relative z-10 mt-auto pb-10 pt-24 md:pb-14 md:pt-32">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <p className="eyebrow mb-3 text-[var(--color-red-bright)] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                {project.role} — {project.location}
              </p>
              <h1 className="display display-xl text-[var(--color-cotton)] drop-shadow-[0_14px_40px_rgba(0,0,0,0.7)]">
                {project.brand}
              </h1>
              <p className="mt-5 max-w-2xl text-[16px] leading-[1.6] text-[var(--color-cotton)]/88 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] md:text-[18px]">
                {project.shortDesc}
              </p>
            </div>

            {project.mediaType === "video" && !heroErr && (
              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleHeroPlay}
                  className="cursor-pointer rounded-full border border-white/25 bg-black/50 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md transition-colors hover:border-[var(--color-red-pantone)]"
                >
                  {heroPlaying ? "❚❚ PAUSE REEL" : "▶ PLAY REEL"}
                </button>
                <button
                  type="button"
                  onClick={toggleHeroMute}
                  className="cursor-pointer rounded-full border border-white/25 bg-black/50 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md transition-colors hover:border-[var(--color-red-pantone)]"
                >
                  {heroMuted ? "🔇 UNMUTE" : "🔊 SOUND ON"}
                </button>
              </div>
            )}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/20 pt-6 md:grid-cols-4">
            <div>
              <p className="eyebrow text-white/55">CLIENT</p>
              <p className="mt-1.5 text-sm font-medium text-[var(--color-cotton)]">
                {project.client}
              </p>
            </div>
            {project.metrics.map((m) => (
              <div key={m.label}>
                <p className="eyebrow text-white/55">{m.label}</p>
                <p className="display mt-1 text-2xl tracking-wide text-[var(--color-cotton)] md:text-3xl">
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="bg-[var(--color-cotton)] py-20 text-[var(--color-obsidian)] md:py-28">
        <div className="page-gutter">
          <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[var(--color-obsidian)]/15 pb-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-[var(--color-red-pantone)]">
                STRATEGIC ARCHITECTURE
              </p>
              <h2 className="display display-lg mt-2">
                FROM INSIGHT TO EXECUTION
              </h2>
            </div>
            <p className="eyebrow text-[var(--color-taupe-deep)]">
              SWISS EDITORIAL BREAKDOWN
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-2 lg:gap-14">
            {[
              { num: "01", title: "THE BRIEF", body: caseStudy.brief },
              {
                num: "02",
                title: "STRATEGIC INSIGHT",
                body: caseStudy.insight,
              },
              {
                num: "03",
                title: "CREATIVE CONCEPT",
                body: caseStudy.concept,
              },
              {
                num: "04",
                title: "CRAFT & EXECUTION",
                body: caseStudy.execution,
              },
            ].map((pillar) => (
              <div
                key={pillar.num}
                className="border-t border-[var(--color-obsidian)]/15 pt-5"
              >
                <span className="eyebrow text-[var(--color-red-pantone)]">
                  {pillar.num} · {pillar.title}
                </span>
                <p className="mt-3 text-[16px] leading-[1.65] text-[var(--color-obsidian)]/85">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-8 border-t border-[var(--color-obsidian)]/15 pt-8 md:grid-cols-2">
            <div>
              <p className="eyebrow mb-3 text-[var(--color-taupe-deep)]">
                KEY DELIVERABLES
              </p>
              <div className="flex flex-wrap gap-2">
                {caseStudy.deliverables.map((d) => (
                  <span
                    key={d}
                    className="rounded-full bg-[var(--color-obsidian)] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-cotton)]"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="eyebrow mb-3 text-[var(--color-taupe-deep)]">
                TOOLS &amp; PIPELINE
              </p>
              <div className="flex flex-wrap gap-2">
                {caseStudy.tools.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--color-obsidian)]/25 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-obsidian)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {project.slides.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="page-gutter mb-10">
            <p className="eyebrow text-[var(--color-red-pantone)]">
              PROJECT ARTIFACTS &amp; SLIDES
            </p>
            <h2 className="display display-lg mt-2">
              INSIDE THE PRESENTATION
            </h2>
          </div>

          <DeckViewer brand={project.brand} slides={project.slides} />
        </section>
      )}

      <section className="border-t border-white/10 bg-[#0c0c10] py-20 md:py-28">
        <div className="page-gutter flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-[var(--color-red-pantone)]">
              NEXT CASE STUDY · {nextProject.index} / 06
            </p>
            <h2 className="display display-xl mt-2 text-[var(--color-cotton)]">
              {nextProject.brand}
            </h2>
            <p className="eyebrow mt-3 text-[var(--color-taupe)]">
              {nextProject.role}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <RisingDomePill
              variant="red-hero"
              cursorLabel="EXPLORE"
              onClick={() => navigateTo(`/work/${nextProject.slug}`)}
            >
              NEXT CASE →
            </RisingDomePill>
          </div>
        </div>
      </section>
    </article>
  );
}
