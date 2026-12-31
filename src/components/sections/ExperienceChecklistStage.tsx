"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { PROFESSIONAL_EXPERIENCE } from "@/data/dossier";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { useTouchSwipe } from "@/hooks/useTouchSwipe";
import { foley } from "@/lib/foleyAudio";

interface ExperienceCardMeta {
  shortLabel: string;
  title: string;
  location: string;
  statusBadge: string;
  live: boolean;
  summary: string;
}

const EXPERIENCE_META: Record<string, ExperienceCardMeta> = {
  "saga-communication": {
    shortLabel: "Saga",
    title: "SAGA COMMUNICATION",
    location: "Casablanca",
    statusBadge: "ACTIVE · 8 ACCOUNTS",
    live: true,
    summary:
      "Direction artistique, stratégie créative, tournage et montage de reels, carrousels et motion graphics pour 8 grands comptes agence.",
  },
  "arcad-niiat": {
    shortLabel: "ARCAD",
    title: "ARCAD COLLECTIVE / NIIAT",
    location: "Mouad Belhora",
    statusBadge: "ACTIVE · 3M LAUNCH",
    live: true,
    summary:
      "Charte graphique social media, production de reels & motion design et contribution au site web interactif pour le lancement d'une app mobile.",
  },
  "freelance-clients": {
    shortLabel: "Freelance",
    title: "FREELANCE DIRECTION",
    location: "Agences & Clients Directs",
    statusBadge: "SHIPPED · 4+ CLIENTS",
    live: false,
    summary:
      "Missions indépendantes en branding, social media, montage vidéo, motion design et plateformes web pour agences et clients directs.",
  },
  "ctrlart-fsbm": {
    shortLabel: "CtrlArt",
    title: "CLUB CTRLART — FSBM",
    location: "Université Hassan II (UH2C)",
    statusBadge: "3 YRS · ~100 MEMBERS",
    live: false,
    summary:
      "Co-fondation, direction créative et gestion d'une communauté de ~100 adhérents sous le parrainage du VP UH2C, plus Brand Guidelines 2026.",
  },
};

function isMobileViewport(): boolean {
  return (
    typeof window !== "undefined" &&
    (window.innerWidth <= 767 ||
      (window.innerWidth <= 900 &&
        window.matchMedia("(pointer: coarse)").matches))
  );
}

export function ExperienceChecklistStage() {
  const trackRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);
  const activeRef = useRef(0);
  const dealTimerRef = useRef<number | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [dealingOutIdx, setDealingOutIdx] = useState<number | null>(null);
  const [mobileLayout, setMobileLayout] = useState(false);

  const count = PROFESSIONAL_EXPERIENCE.length;
  const activeExp =
    PROFESSIONAL_EXPERIENCE[activeIdx] ?? PROFESSIONAL_EXPERIENCE[0];
  const activeMeta =
    EXPERIENCE_META[activeExp.id] ?? EXPERIENCE_META["saga-communication"];

  useEffect(() => {
    const syncBp = () => setMobileLayout(isMobileViewport());
    syncBp();
    window.addEventListener("resize", syncBp);
    return () => window.removeEventListener("resize", syncBp);
  }, []);

  useEffect(() => {
    return () => {
      if (dealTimerRef.current) window.clearTimeout(dealTimerRef.current);
    };
  }, []);

  const triggerDeal = useCallback(
    (targetIdx: number, viaCardClick = false) => {
      const clamped = ((targetIdx % count) + count) % count;
      const prevIdx = activeRef.current;

      if (viaCardClick) {
        foley.playPaperRustle();
      } else {
        foley.playSpringPop(clamped >= prevIdx ? 1.06 : 0.94);
      }

      if (clamped !== prevIdx) {
        setDealingOutIdx(prevIdx);
        if (dealTimerRef.current) window.clearTimeout(dealTimerRef.current);
        dealTimerRef.current = window.setTimeout(() => {
          setDealingOutIdx(null);
        }, 420);
      }

      activeRef.current = clamped;
      setActiveIdx(clamped);

      if (isMobileViewport()) return;

      const track = trackRef.current;
      if (!track) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetProgress = count === 1 ? 0 : (clamped + 0.34) / count;
      window.scrollTo({
        top: Math.round(top + scrollable * Math.min(0.98, targetProgress)),
        behavior: "smooth",
      });
    },
    [count]
  );

  const dealNextCard = useCallback(() => {
    triggerDeal((activeRef.current + 1) % count, true);
  }, [count, triggerDeal]);

  const swipe = useTouchSwipe({
    onSwipeLeft: () => triggerDeal(Math.min(count - 1, activeIdx + 1), true),
    onSwipeRight: () => triggerDeal(Math.max(0, activeIdx - 1), true),
  });

  // 60fps scroll-sync on desktop + theme switching on both viewports
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight || 800;

        if (rect.top <= vh * 0.45 && rect.bottom > vh * 0.4) {
          setDocumentTheme("tone-dark");
        }

        if (!isMobileViewport()) {
          const scrollable = Math.max(1, track.offsetHeight - vh);
          const p = Math.max(0, Math.min(1, -rect.top / scrollable));

          const nextIdx = Math.min(count - 1, Math.floor(p * count));
          if (nextIdx !== activeRef.current) {
            setDealingOutIdx(activeRef.current);
            if (dealTimerRef.current) window.clearTimeout(dealTimerRef.current);
            dealTimerRef.current = window.setTimeout(() => {
              setDealingOutIdx(null);
            }, 400);
            activeRef.current = nextIdx;
            setActiveIdx(nextIdx);
          }

          if (progressFillRef.current) {
            const minFill = 1 / count;
            const visualFill = minFill + p * (1 - minFill);
            progressFillRef.current.style.setProperty(
              "--stage-p",
              visualFill.toFixed(4)
            );
          }
        }
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [count]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    el.style.setProperty("--card-rx", `${(-ny * 3.2).toFixed(2)}deg`);
    el.style.setProperty("--card-ry", `${(nx * 3.8).toFixed(2)}deg`);
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--card-rx", "0deg");
    el.style.setProperty("--card-ry", "0deg");
  };

  return (
    <section
      id="experience"
      ref={trackRef}
      data-section="experience-stage"
      className="l7-editorial-track bg-[var(--color-obsidian)] text-[var(--color-cotton)]"
      style={{ "--editorial-track-h": "335vh" } as React.CSSProperties}
    >
      <div
        className="l7-editorial-sticky flex min-h-[100svh] w-full flex-col justify-between bg-[var(--color-obsidian)] text-[var(--color-cotton)]"
        style={{ overflowX: "clip" }}
        {...swipe}
      >
        {/* Top Architectural Header + Vercel-Style Live Status Strip */}
        <div className="page-gutter pt-24 md:pt-24">
          <div className="flex flex-col gap-2.5 border-b border-white/12 pb-3.5 md:flex-row md:items-center md:justify-between md:pb-4">
            <h2 className="display text-[clamp(32px,4.2vw,54px)] leading-[0.98] tracking-[-0.015em]">
              EXPERIENCE
            </h2>

            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              {/* Vercel-Inspired Live Status Indicator */}
              <div
                data-exp-status={activeExp.id}
                className="inline-flex items-center gap-2 border border-white/14 bg-white/[0.03] px-3 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/85"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    activeMeta.live
                      ? "l7-live-dot bg-[var(--color-red-pantone)]"
                      : "bg-white/55"
                  }`}
                />
                <span>{activeMeta.statusBadge}</span>
              </div>

              <p className="flex items-baseline gap-1.5 font-mono text-[12px] tracking-[0.1em] text-white/50">
                <span className="numeric font-semibold text-[var(--color-red-bright)]">
                  {activeExp.index}
                </span>
                <span className="numeric text-white/28">/ 0{count}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Center Interactive Split: Left Claude Checklist + Right Dealing Card Stack */}
        <div className="page-gutter flex flex-1 items-center py-6 md:py-4">
          <div className="grid w-full min-w-0 items-center gap-7 lg:grid-cols-12 lg:gap-10">
            {/* LEFT: Claude-Style Kinetic Ticking Checklist */}
            <div className="min-w-0 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/42">
                <span>Career Ledger</span>
                <span className="numeric shrink-0 text-white/65">
                  0{activeIdx + 1} / 0{count} Checked
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Experience milestones"
                className="divide-y divide-white/10 border-y border-white/10"
              >
                {PROFESSIONAL_EXPERIENCE.map((exp, idx) => {
                  const meta = EXPERIENCE_META[exp.id];
                  const isActive = idx === activeIdx;
                  const isChecked = idx <= activeIdx;

                  return (
                    <button
                      key={exp.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-exp-check={exp.id}
                      data-checked={isChecked}
                      data-active={isActive}
                      data-cursor={isActive ? "ACTIVE" : `OPEN ${exp.index}`}
                      onClick={() => triggerDeal(idx, false)}
                      className={`l7-checklist-row group/row relative flex w-full min-w-0 cursor-pointer items-center gap-3.5 py-3.5 pl-3.5 pr-2 text-left transition-colors duration-200 md:py-4 ${
                        isActive
                          ? "bg-white/[0.045]"
                          : "bg-transparent hover:bg-white/[0.025]"
                      }`}
                    >
                      {/* Active Left Pantone Red Hairline Indicator */}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 top-0 w-[2px] bg-[var(--color-red-pantone)] transition-transform duration-300 origin-top ${
                          isActive ? "scale-y-100" : "scale-y-0"
                        }`}
                      />

                      {/* Claude-Inspired Animated Red Circle + Self-Drawing Checkmark */}
                      <span
                        aria-hidden="true"
                        className={`l7-check-circle relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          isActive
                            ? "l7-check-pop border-[var(--color-red-pantone)] bg-[var(--color-red-pantone)] text-[var(--color-cotton)] shadow-[0_0_0_4px_rgba(217,38,38,0.18)]"
                            : isChecked
                            ? "border-[var(--color-red-pantone)]/65 bg-[var(--color-red-pantone)]/22 text-[var(--color-red-bright)]"
                            : "border-white/25 bg-transparent text-transparent group-hover/row:border-white/55"
                        }`}
                      >
                        <svg
                          viewBox="0 0 22 22"
                          fill="none"
                          className="h-3.5 w-3.5"
                        >
                          <path
                            d="M5 11.5L9.2 15.5L17 7.2"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="l7-check-stroke"
                            data-drawn={isChecked}
                          />
                        </svg>
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={`truncate text-[14px] font-semibold tracking-[0.01em] transition-colors duration-200 md:text-[15.5px] ${
                              isActive
                                ? "text-[var(--color-cotton)]"
                                : isChecked
                                ? "text-white/75"
                                : "text-white/48 group-hover/row:text-white/80"
                            }`}
                          >
                            {meta?.title ?? exp.organization}
                          </span>
                          <span
                            className={`numeric shrink-0 font-mono text-[10.5px] tracking-[0.08em] ${
                              isActive
                                ? "text-[var(--color-red-bright)]"
                                : "text-white/35"
                            }`}
                          >
                            {exp.index}
                          </span>
                        </div>

                        <p
                          className={`mt-0.5 truncate font-mono text-[10.5px] tracking-[0.04em] ${
                            isActive ? "text-white/62" : "text-white/34"
                          }`}
                        >
                          {exp.period}
                          {meta?.location ? ` · ${meta.location}` : ""}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Physically Dealing 3D Editorial Card Stack */}
            <div className="min-w-0 lg:col-span-7">
              <div className="l7-deck-perspective relative mx-auto w-full pb-8 pr-5 md:pb-10 md:pr-12">
                <div className="relative min-h-[404px] w-full md:min-h-[366px]">
                  {PROFESSIONAL_EXPERIENCE.map((exp, idx) => {
                    const meta = EXPERIENCE_META[exp.id];
                    const rel = (idx - activeIdx + count) % count;
                    const isFront = rel === 0;
                    const isFlinging = dealingOutIdx === idx && !isFront;

                    const stepX = mobileLayout ? 6 : 18;
                    const stepY = mobileLayout ? 8 : 14;
                    const stepRot = mobileLayout ? 1.2 : 2.2;
                    const stepScale = 1 - rel * 0.042;
                    const opacity =
                      rel === 0 ? 1 : rel === 1 ? 0.78 : rel === 2 ? 0.48 : 0.22;

                    const tx = isFlinging ? -46 : rel * stepX;
                    const ty = isFlinging ? -22 : rel * stepY;
                    const tz = isFlinging ? 0 : -rel * 36;
                    const rot = isFlinging ? -7.5 : rel * stepRot;
                    const sc = isFlinging ? 0.94 : stepScale;

                    return (
                      <div
                        key={exp.id}
                        data-exp-card={exp.id}
                        data-stack-pos={rel}
                        data-active={isFront}
                        data-cursor={isFront ? "DEAL NEXT →" : `BRING ${exp.index}`}
                        role="button"
                        tabIndex={isFront ? 0 : -1}
                        aria-label={
                          isFront
                            ? `${meta?.title ?? exp.organization} — click to deal next card`
                            : `Bring ${meta?.title ?? exp.organization} to front`
                        }
                        onClick={() =>
                          isFront ? dealNextCard() : triggerDeal(idx, true)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            if (isFront) dealNextCard();
                            else triggerDeal(idx, true);
                          }
                        }}
                        onPointerMove={isFront ? handleCardPointerMove : undefined}
                        onPointerLeave={isFront ? handleCardPointerLeave : undefined}
                        style={
                          {
                            zIndex: count * 10 - rel * 10,
                            opacity: isFlinging ? 0.55 : opacity,
                            "--stack-x": `${tx}px`,
                            "--stack-y": `${ty}px`,
                            "--stack-z": `${tz}px`,
                            "--stack-rot": `${rot.toFixed(2)}deg`,
                            "--stack-scale": sc.toFixed(3),
                          } as React.CSSProperties
                        }
                        className={`l7-exp-card absolute inset-0 flex cursor-pointer flex-col justify-between rounded-[12px] border p-5 md:p-7 ${
                          isFront
                            ? "border-white/18 bg-[#171820] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.78)]"
                            : "border-white/14 bg-[#14151C] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.55)]"
                        }`}
                      >
                        {/* Active Card Top Red Hairline Accent & 4 Corner Micro-Ticks */}
                        {isFront && (
                          <>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-[12px] bg-[var(--color-red-pantone)]"
                            />
                            <span
                              aria-hidden="true"
                              className="l7-exp-corner -left-[3px] -top-[3px]"
                            />
                            <span
                              aria-hidden="true"
                              className="l7-exp-corner -right-[3px] -top-[3px]"
                            />
                            <span
                              aria-hidden="true"
                              className="l7-exp-corner -bottom-[3px] -left-[3px]"
                            />
                            <span
                              aria-hidden="true"
                              className="l7-exp-corner -bottom-[3px] -right-[3px]"
                            />
                          </>
                        )}

                        {/* Card Top Telemetry Bar */}
                        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/70">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                meta?.live
                                  ? "bg-[var(--color-red-pantone)]"
                                  : "bg-white/45"
                              }`}
                            />
                            <span className="numeric text-[var(--color-red-bright)]">
                              {exp.period}
                            </span>
                            {meta?.location && (
                              <>
                                <span className="hidden text-white/25 sm:inline">
                                  ·
                                </span>
                                <span className="hidden text-white/55 sm:inline">
                                  {meta.location}
                                </span>
                              </>
                            )}
                          </div>

                          <span className="numeric font-mono text-[11px] font-semibold tracking-[0.14em] text-white/35">
                            CARD {exp.index}
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="my-auto py-4">
                          <h3 className="display text-[clamp(28px,3.6vw,48px)] leading-[1.02] tracking-[-0.015em] text-[var(--color-cotton)]">
                            {meta?.title ?? exp.organization}
                          </h3>

                          <p className="mt-2 text-[14.5px] font-semibold leading-[1.35] text-white/90 md:text-[16.5px]">
                            {exp.role}
                          </p>

                          <p className="mt-2.5 max-w-[56ch] text-[13.5px] leading-[1.58] text-white/62 md:text-[14.5px]">
                            {meta?.summary ?? exp.summary}
                          </p>
                        </div>

                        {/* Card Footer Scope Tags + Click-to-Deal Prompt */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {exp.tags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="border border-white/12 bg-white/[0.03] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/68"
                              >
                                {tag}
                              </span>
                            ))}
                            {exp.tags.length > 4 && (
                              <span className="numeric px-1 font-mono text-[9.5px] text-white/42">
                                +{exp.tags.length - 4}
                              </span>
                            )}
                          </div>

                          {isFront && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-red-bright)]">
                              Tap card →
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Bar + Progress Hairline */}
        <div className="page-gutter pb-8 md:pb-8">
          <div className="flex flex-col gap-4 border-t border-white/12 pt-3.5 md:flex-row md:items-center md:justify-between md:pr-16 md:pt-4">
            <div className="flex items-center gap-6 pr-16 md:pr-0">
              <button
                type="button"
                onClick={() => triggerDeal(activeIdx - 1, true)}
                className="cursor-pointer font-mono text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/60 transition-colors hover:text-[var(--color-cotton)]"
              >
                ← Prev Card
              </button>
              <button
                type="button"
                onClick={dealNextCard}
                className="cursor-pointer font-mono text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[var(--color-red-bright)] transition-opacity hover:opacity-80"
              >
                Deal Next →
              </button>
            </div>

            {/* Desktop hairline scroll progress */}
            <div
              aria-hidden="true"
              className="hidden items-center gap-3 md:flex"
            >
              <span className="relative block h-[2px] w-32 overflow-hidden bg-white/14">
                <span
                  ref={progressFillRef}
                  className="l7-editorial-progress-fill"
                />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
