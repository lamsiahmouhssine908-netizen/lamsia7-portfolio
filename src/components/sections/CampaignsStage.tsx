"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  SELECTED_CAMPAIGNS,
  type CampaignProject,
} from "@/data/campaigns";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { SmartVideo } from "@/components/ui/SmartVideo";
import { CaseStudyDrawer } from "./CaseStudyDrawer";
import { setDocumentTheme, setRootCssVar } from "@/hooks/useScrollCssVars";
import { useTouchSwipe } from "@/hooks/useTouchSwipe";

export function CampaignsStage() {
  const trackRef = useRef<HTMLElement>(null);
  const dotFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [drawerProject, setDrawerProject] = useState<CampaignProject | null>(
    null
  );
  const [mediaErrors, setMediaErrors] = useState<Record<string, boolean>>({});

  const activeCampaign = SELECTED_CAMPAIGNS[activeIdx];

  const campaignSwipe = useTouchSwipe({
    onSwipeLeft: () =>
      setActiveIdx((i) => (i + 1) % SELECTED_CAMPAIGNS.length),
    onSwipeRight: () =>
      setActiveIdx(
        (i) => (i - 1 + SELECTED_CAMPAIGNS.length) % SELECTED_CAMPAIGNS.length
      ),
  });

  const scrollToCampaign = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const totalScrollable = track.offsetHeight - window.innerHeight;
    const targetProgress = ((index + 0.15) / SELECTED_CAMPAIGNS.length) * 0.82;
    const targetY = track.offsetTop + totalScrollable * targetProgress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  useEffect(() => {
    let rafId = 0;
    let lastActive = 0;

    const update = () => {
      const track = trackRef.current;
      const isMobile =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 900 &&
          window.matchMedia("(pointer: coarse)").matches);

      if (track && !isMobile) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));

        const segPhase = Math.max(0, Math.min(1, p / 0.82));
        const count = SELECTED_CAMPAIGNS.length;
        const rawIdx = segPhase * count;
        const idx = Math.min(count - 1, Math.floor(rawIdx));
        const segProgress = Math.max(0, Math.min(1, rawIdx - idx));

        if (idx !== lastActive) {
          lastActive = idx;
          setActiveIdx(idx);
        }

        dotFillRefs.current.forEach((fillEl, i) => {
          if (!fillEl) return;
          const val = i < idx ? 1 : i === idx ? segProgress : 0;
          fillEl.style.setProperty("--seg-progress", val.toFixed(4));
        });

        const peel = Math.max(0, Math.min(1, (p - 0.82) / 0.18));
        const scale = 1 - peel * 0.065;
        setRootCssVar("--p-wipe", peel.toFixed(4));
        setRootCssVar("--p-scale", scale.toFixed(4));

        if (rect.top <= 0 && rect.bottom > window.innerHeight * 0.5) {
          setDocumentTheme(peel > 0.45 ? "tech-light" : "tone-dark");
        }
      } else if (isMobile) {
        setRootCssVar("--p-wipe", 0);
        setRootCssVar("--p-scale", 1);
        if (track) {
          const rect = track.getBoundingClientRect();
          if (
            rect.top <= window.innerHeight * 0.45 &&
            rect.bottom > window.innerHeight * 0.4
          ) {
            setDocumentTheme("tone-dark");
          }
        }
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <>
      <section
        id="campaigns"
        ref={trackRef}
        data-section="campaigns"
        className="l7-campaigns-track"
      >
        <div data-partnerships-stage className="l7-campaigns-stage">
          <div className="l7-campaigns-inner relative flex min-h-[100svh] flex-col justify-between md:h-full">
            {/* FULL-BLEED EDGE-TO-EDGE MEDIA CANVAS */}
            <div
              {...campaignSwipe}
              onClick={() => setDrawerProject(activeCampaign)}
              data-cursor="EXPLORE"
              className="absolute inset-0 z-[1] h-full w-full cursor-pointer overflow-hidden bg-[#111216]"
            >
              {SELECTED_CAMPAIGNS.map((camp, i) => {
                const isActive = i === activeIdx;
                const hasErr = mediaErrors[camp.id];

                return (
                  <div
                    key={camp.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 h-full w-full transition-[opacity,transform] duration-700 ${
                      isActive
                        ? "z-[2] scale-100 opacity-100"
                        : "pointer-events-none z-[1] scale-[1.04] opacity-0"
                    }`}
                    style={{
                      transitionTimingFunction: "var(--ease-editorial)",
                      willChange: "opacity, transform",
                    }}
                  >
                    {!hasErr ? (
                      camp.mediaType === "video" ? (
                        <SmartVideo
                          src={camp.mediaSrc}
                          poster={camp.posterSrc}
                          active={isActive}
                          onError={() =>
                            setMediaErrors((prev) => ({
                              ...prev,
                              [camp.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={camp.mediaSrc}
                          alt={camp.brand}
                          onError={() =>
                            setMediaErrors((prev) => ({
                              ...prev,
                              [camp.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-[#23242f] via-[#111216] to-[#3c0b0b]" />
                    )}
                  </div>
                );
              })}

              {/* CLEAN CINEMA LEGIBILITY GRADIENT */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[4]"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,10,13,0.44) 0%, rgba(10,10,13,0.06) 28%, rgba(10,10,13,0.14) 54%, rgba(10,10,13,0.86) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 60% at 12% 92%, rgba(10,10,13,0.72) 0%, rgba(10,10,13,0.22) 55%, rgba(10,10,13,0) 82%)",
                }}
              />
            </div>

            {/* TOP MINIMAL HEADER ROW (NO GLOW DOT, NO GLASS PILL) */}
            <div className="page-gutter pointer-events-none relative z-[12] flex items-baseline justify-between pt-24 md:pt-28">
              <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[var(--color-cotton)]/85 drop-shadow-[0_1px_10px_rgba(0,0,0,0.75)]">
                SELECTED CAMPAIGNS
              </span>
              <span className="numeric text-[13px] font-medium tracking-[0.06em] text-[var(--color-cotton)]/85 drop-shadow-[0_1px_10px_rgba(0,0,0,0.75)]">
                <span className="font-semibold text-[var(--color-red-bright)]">
                  {activeCampaign.index}
                </span>
                <span className="mx-1 text-white/40">
                  / 0{SELECTED_CAMPAIGNS.length}
                </span>
                <span className="mx-1.5 text-white/30">—</span>
                <span>{activeCampaign.year}</span>
              </span>
            </div>

            {/* BOTTOM EDITORIAL COMPOSITION OVER FULL-BLEED VISUAL (SINGLE TITLE, NO GLASS BOX) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="page-gutter relative z-[20] mt-auto flex flex-col justify-between gap-7 pb-16 pt-16 md:flex-row md:items-end md:gap-10 md:pb-12 md:pt-0"
            >
              <div className="flex items-start gap-5">
                {/* Desktop Vertical 6-Dot Progress Scrubber */}
                <ul
                  className="hidden flex-col gap-[6px] pt-2 md:flex"
                  aria-label="Campaign selector"
                >
                  {SELECTED_CAMPAIGNS.map((camp, i) => {
                    const isActive = i === activeIdx;
                    return (
                      <li key={camp.id}>
                        <button
                          type="button"
                          onClick={() => scrollToCampaign(i)}
                          aria-label={`View ${camp.brand}`}
                          aria-current={isActive ? "step" : undefined}
                          className="group relative block cursor-pointer p-1"
                        >
                          <span
                            className="l7-scrubber-dot block group-hover:bg-white/85"
                            data-active={isActive}
                          >
                            <span
                              ref={(el) => {
                                dotFillRefs.current[i] = el;
                              }}
                              className="l7-scrubber-dot__fill"
                            />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div
                  key={activeCampaign.id}
                  className="l7-deck-slide-enter max-w-[640px] space-y-3"
                >
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--color-red-bright)] drop-shadow-[0_1px_10px_rgba(0,0,0,0.8)]">
                    {activeCampaign.role}
                    <span className="mx-2 text-white/35">·</span>
                    <span className="text-white/75">
                      {activeCampaign.location}
                    </span>
                  </p>

                  <h2 className="display text-[clamp(42px,6.8vw,94px)] leading-[0.96] tracking-[-0.015em] text-[var(--color-cotton)] drop-shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
                    {activeCampaign.brand}
                  </h2>

                  <p className="max-w-[48ch] text-[15px] leading-[1.58] text-white/85 drop-shadow-[0_1px_12px_rgba(0,0,0,0.75)] md:text-[16.5px]">
                    {activeCampaign.shortDesc}
                  </p>
                </div>
              </div>

              {/* Right CTA + Mobile Underline Selector */}
              <div className="flex flex-col items-start gap-5 md:items-end md:pr-16">
                <RisingDomePill
                  variant="cotton"
                  cursorLabel="EXPLORE"
                  onClick={() => setDrawerProject(activeCampaign)}
                >
                  VIEW CASE STUDY
                </RisingDomePill>

                {/* Mobile Clean Underline Index Switcher (Zero Glass Pills) */}
                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 pr-14 md:hidden"
                  role="tablist"
                  aria-label="Campaign slides"
                >
                  {SELECTED_CAMPAIGNS.map((camp, i) => {
                    const isActive = i === activeIdx;
                    return (
                      <button
                        key={camp.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveIdx(i)}
                        className={`relative cursor-pointer pb-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                          isActive
                            ? "text-[var(--color-cotton)]"
                            : "text-white/50 hover:text-white/85"
                        }`}
                      >
                        <span className="numeric">{camp.index}</span>
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-red-pantone)] transition-transform duration-300 ${
                            isActive ? "scale-x-100" : "scale-x-0"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CaseStudyDrawer
        project={drawerProject}
        onClose={() => setDrawerProject(null)}
      />
    </>
  );
}
