"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  SELECTED_CAMPAIGNS,
  type CampaignProject,
} from "@/data/campaigns";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { OpticalBrandMarquee } from "@/components/ui/OpticalBrandMarquee";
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
          <div className="l7-campaigns-inner relative flex min-h-[100svh] flex-col justify-between md:h-full md:justify-start">
            {/* LAYER 1: FULL-BLEED EDGE-TO-EDGE MEDIA CANVAS */}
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

              {/* CINEMATIC PROTECTIVE SCRIM + BOTTOM-LEFT RADIAL VIGNETTE */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[4]"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(17,18,22,0.42) 0%, rgba(17,18,22,0.14) 42%, rgba(17,18,22,0.82) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{
                  background:
                    "radial-gradient(ellipse 64% 58% at 14% 88%, rgba(10,10,13,0.72) 0%, rgba(10,10,13,0.3) 50%, rgba(10,10,13,0) 80%)",
                }}
              />
            </div>

            {/* LAYER 2: BACKGROUND EDITORIAL WATERMARK */}
            <div
              aria-hidden="true"
              className="l7-watermark-mask pointer-events-none absolute inset-0 z-[6] grid place-items-center overflow-hidden px-4"
            >
              <span
                className="display display-watermark select-none whitespace-nowrap text-center"
                style={{ color: "rgba(248, 247, 243, 0.08)" }}
              >
                CAMPAIGNS
              </span>
            </div>

            {/* LAYER 3: TOP EDITORIAL BAR */}
            <div className="page-gutter pointer-events-none relative z-[12] flex items-center justify-between pt-24 md:pt-28">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[var(--color-red-pantone)] shadow-[0_0_12px_rgba(217,38,38,0.85)]" />
                <span className="eyebrow text-[var(--color-cotton)] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                  04 · CAMPAIGNS
                </span>
              </div>
              <span className="rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md">
                {activeCampaign.index} / 0{SELECTED_CAMPAIGNS.length} ·{" "}
                {activeCampaign.year}
              </span>
            </div>

            {/* LAYER 4: GIANT OVERLAID EDITORIAL DISPLAY HEADLINE */}
            <div className="page-gutter pointer-events-none relative z-[12] mt-4 flex flex-col items-start py-6 md:mt-8 md:items-center md:py-0 md:text-center">
              <p
                key={`role-${activeCampaign.id}`}
                className="eyebrow mb-2.5 text-[var(--color-cotton)]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
              >
                {activeCampaign.client} · {activeCampaign.location}
              </p>
              <h2
                key={`title-${activeCampaign.id}`}
                className="l7-deck-slide-enter display max-w-[16ch] text-[clamp(44px,8.2vw,116px)] leading-[0.86] text-[var(--color-cotton)] drop-shadow-[0_14px_42px_rgba(0,0,0,0.75)]"
              >
                {activeCampaign.brand}
              </h2>
            </div>

            {/* MOBILE CAMPAIGN SELECTOR OVERLAID ON FULL-BLEED VISUAL */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="page-gutter relative z-[20] mb-5 mt-auto flex flex-wrap gap-2 md:hidden"
            >
              {SELECTED_CAMPAIGNS.map((camp, i) => (
                <button
                  key={camp.id}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] backdrop-blur-md transition-colors ${
                    i === activeIdx
                      ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)] shadow-md"
                      : "border border-white/25 bg-black/55 text-[var(--color-cotton)]/85"
                  }`}
                >
                  {camp.index} · {camp.brand}
                </button>
              ))}
            </div>

            {/* LAYER 5: BOTTOM-LEFT 6-DOT SCRUBBER + COPY PANEL */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-[20] flex items-start gap-5 px-6 pb-6 md:absolute md:bottom-[min(118px,15svh)] md:left-[calc(var(--page-x)+3rem)] md:px-0 md:pb-0"
            >
              <ul
                className="hidden flex-col gap-[5px] pt-2 md:flex"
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

              <div className="l7-pt-panel rounded-xl border border-white/12 bg-[#0d0e13]/65 px-4 py-3.5 backdrop-blur-md">
                <p className="eyebrow mb-1.5 text-[var(--color-red-bright)]">
                  {activeCampaign.index} · {activeCampaign.role}
                </p>
                <h3 className="heading-sm text-[var(--color-cotton)]">
                  {activeCampaign.brand}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.5] text-[rgba(248,247,243,0.88)]">
                  {activeCampaign.shortDesc}
                </p>
              </div>
            </div>

            {/* LAYER 6: BOTTOM-RIGHT RISING-DOME CTA */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-[20] px-6 pb-20 md:absolute md:bottom-[min(118px,15svh)] md:right-[calc(var(--page-x)+3rem)] md:px-0 md:pb-0"
            >
              <RisingDomePill
                variant="cotton"
                cursorLabel="EXPLORE"
                onClick={() => setDrawerProject(activeCampaign)}
              >
                VIEW CASE STUDY
              </RisingDomePill>
            </div>

            {/* LAYER 7: BOTTOM OPTICAL BRAND MARQUEE */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute inset-x-0 bottom-0 z-[15] hidden h-[84px] items-center border-t border-white/15 bg-gradient-to-t from-black/60 via-black/30 to-transparent lg:flex"
            >
              <OpticalBrandMarquee scale={1} className="w-full" />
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
