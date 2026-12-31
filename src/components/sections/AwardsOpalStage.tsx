"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PALMARES_ADDITIONAL } from "@/data/dossier";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { useTouchSwipe } from "@/hooks/useTouchSwipe";
import { foley } from "@/lib/foleyAudio";
import { usePageTransition } from "@/components/chrome/TransitionProvider";

type AwardCategory = "all" | "hackathons" | "academic" | "incubation";

interface AwardTelemetryMetric {
  id: string;
  target: number;
  suffix: string;
  label: string;
  sub: string;
  arcPct: number;
  accent: "red" | "obsidian";
}

interface AwardShowcaseItem {
  id: string;
  index: string;
  shortLabel: string;
  category: Exclude<AwardCategory, "all">;
  year: string;
  rank: string;
  title: string;
  context: string;
  project: string;
  detail: string;
  unlockedInsight: string;
  unlockedHighlights: readonly string[];
  actionLabel?: string;
  actionHref?: string;
  externalHref?: string;
}

const TELEMETRY_METRICS: readonly AwardTelemetryMetric[] = [
  {
    id: "first-prizes",
    target: 3,
    suffix: "×",
    label: "1ER PRIX · 2026",
    sub: "SparkX · SYAHA · DigiArt",
    arcPct: 92,
    accent: "red",
  },
  {
    id: "uh2c",
    target: 3,
    suffix: "×",
    label: "UH2C DISTINGUÉ",
    sub: "Excellence 2024 – 2026",
    arcPct: 100,
    accent: "obsidian",
  },
  {
    id: "brands",
    target: 12,
    suffix: "+",
    label: "MARQUES & CLIENTS",
    sub: "dont 8 comptes Saga",
    arcPct: 86,
    accent: "red",
  },
  {
    id: "cca",
    target: 10,
    suffix: "M",
    label: "CCA L'UZINE",
    sub: "Content Creation Academy",
    arcPct: 78,
    accent: "obsidian",
  },
];

const FILTER_TABS: readonly { id: AwardCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hackathons", label: "Hackathons" },
  { id: "academic", label: "Academic" },
  { id: "incubation", label: "Incubation" },
];

const AWARDS_SHOWCASE: readonly AwardShowcaseItem[] = [
  {
    id: "sparkx-2026",
    index: "01",
    shortLabel: "SparkX",
    category: "hackathons",
    year: "2026",
    rank: "1ER PRIX",
    title: "SPARKX HACKATHON",
    context: "Casablanca Smart City · Déc. 2026",
    project: "HomeInspector / DarSense Casa",
    detail:
      "Prototype 3D et diagnostic IA temps réel pour l'habitat casablancais, sacré 1er Prix du jury.",
    unlockedInsight:
      "25-second smartphone housing diagnostic (acoustics, sunlight, 360° wall Vision AI & BLE IoT), evolved for the 11th Huawei ICT Competition with a Remotion 4 / 3D pitch film.",
    unlockedHighlights: ["Vision AI + IoT", "Remotion 4 Film", "Live Web App"],
    actionLabel: "Explore in Systems",
    actionHref: "#systems",
    externalHref: "https://darsense-casa.vercel.app",
  },
  {
    id: "syaha-2026",
    index: "02",
    shortLabel: "SYAHA",
    category: "hackathons",
    year: "2026",
    rank: "1ER PRIX RÉGIONAL",
    title: "HACKATHON SYAHA",
    context: "Édition Régionale · Août 2026",
    project: "Khotwa & أثر (Athar)",
    detail:
      "Expérience culturelle et produit d'impact jeunesse récompensés pour leur narration et exécution.",
    unlockedInsight:
      "Awarded Regional 1st Prize for uniting Moroccan cultural heritage storytelling with a crisp interactive product journey tailored for young travelers.",
    unlockedHighlights: ["Cultural UX", "Brand Storytelling", "Regional Winner"],
    actionLabel: "See in R&D Lab",
    actionHref: "#dossier",
  },
  {
    id: "digiart-2026",
    index: "03",
    shortLabel: "DigiArt",
    category: "hackathons",
    year: "2024–26",
    rank: "1ER PRIX 2026",
    title: "COMPÉTITION DIGIART",
    context: "1er Prix 2026 · 2e Prix 2025 · Finaliste 2024",
    project: "Direction Artistique & Création Digitale",
    detail:
      "Trois éditions consécutives de progression jusqu'à la première marche du podium national.",
    unlockedInsight:
      "Three-year progression from 2024 Finalist to 2025 2nd Place to 2026 1st Prize — validating discipline in visual direction, kinetic motion, and art craft.",
    unlockedHighlights: ["2024 Finalist", "2025 2nd Place", "2026 1st Prize"],
    actionLabel: "Explore Archive",
    actionHref: "#culture",
  },
  {
    id: "uh2c-excellence",
    index: "04",
    shortLabel: "UH2C",
    category: "academic",
    year: "2024–26",
    rank: "3× LAURÉAT",
    title: "ÉTUDIANT DISTINGUÉ — UH2C",
    context: "Prix d'Excellence · Université Hassan II",
    project: "FSBM · Excellence Académique & Leadership",
    detail:
      "Distinction décernée trois années de suite pour les résultats académiques et l'impact associatif.",
    unlockedInsight:
      "Honored three consecutive years by Université Hassan II de Casablanca alongside co-founding Club CtrlArt (~100 members) and shipping FSBM's 3D Digital Twin.",
    unlockedHighlights: ["3× Consecutive", "CS Licence FSBM", "CtrlArt Co-Founder"],
    actionLabel: "See FSBM Twin",
    actionHref: "#systems",
  },
  {
    id: "um6p-hack4bladi",
    index: "05",
    shortLabel: "UM6P",
    category: "incubation",
    year: "2026",
    rank: "INCUBÉ & SÉLECTION NAT.",
    title: "UM6P EXPLORER & HACK4BLADI",
    context: "Incubation Innovation & Sélection Nat. · 2026",
    project: "Portfolia (UM6P) · HAVEN PWA (Hack4Bladi)",
    detail:
      "Identité et concept Portfolia incubés chez UM6P Explorer, et HAVEN sélectionné au niveau national.",
    unlockedInsight:
      "Dual 2026 venture validation: 'Portfolia' accepted into UM6P Explorer Incubation, and 'HAVEN' rider-safety telemetry PWA selected nationally at Hack4Bladi.",
    unlockedHighlights: ["UM6P Incubation", "Portfolia Brand", "HAVEN PWA"],
    actionLabel: "View HAVEN System",
    actionHref: "#systems",
  },
  {
    id: "selections-2026",
    index: "06",
    shortLabel: "Sélections",
    category: "incubation",
    year: "2025–26",
    rank: "FINALISTE & 4E PLACE",
    title: "CASA WE ART · FIAV & SÉLECTIONS",
    context: "Finaliste Casa We Art & FIAV · 4e Place Contenu",
    project: "Scènes Innovation, Open Data & IA",
    detail:
      "Sélectionné et finaliste sur les scènes créatives et hackathons nationaux et internationaux.",
    unlockedInsight: PALMARES_ADDITIONAL.filter(
      (p) => !p.includes("DigiArt 2024")
    ).join("  ·  "),
    unlockedHighlights: ["Casa We Art · FIAV", "RevenueCat Shipaton", "INJAZ × Renault"],
    actionLabel: "See Full Credentials",
    actionHref: "#dossier",
  },
];

function isMobileViewport(): boolean {
  return (
    typeof window !== "undefined" &&
    (window.innerWidth <= 767 ||
      (window.innerWidth <= 900 &&
        window.matchMedia("(pointer: coarse)").matches))
  );
}

export function AwardsOpalStage() {
  const { navigateTo } = usePageTransition();
  const trackRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);
  const activeRef = useRef(0);
  const hasAnimatedMetricsRef = useRef(false);

  const [category, setCategory] = useState<AwardCategory>("all");
  const [activeIdx, setActiveIdx] = useState(0);
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [unlockingId, setUnlockingId] = useState<string | null>(null);
  const [metricsActive, setMetricsActive] = useState(false);
  const [odometerValues, setOdometerValues] = useState<number[]>(() =>
    TELEMETRY_METRICS.map(() => 0)
  );

  const filteredAwards = useMemo(
    () =>
      category === "all"
        ? AWARDS_SHOWCASE
        : AWARDS_SHOWCASE.filter((a) => a.category === category),
    [category]
  );

  const count = filteredAwards.length;
  const safeIdx = Math.min(activeIdx, Math.max(0, count - 1));
  const activeAward = filteredAwards[safeIdx] ?? filteredAwards[0];
  const isUnlocked = Boolean(unlockedIds[activeAward.id]);
  const isUnlocking = unlockingId === activeAward.id;
  const unlockedCount = Object.values(unlockedIds).filter(Boolean).length;

  // Trigger Opal mechanical odometer + SVG ring sweeps once section enters view
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const startOdometer = () => {
      if (hasAnimatedMetricsRef.current) return;
      hasAnimatedMetricsRef.current = true;
      setMetricsActive(true);

      if (reducedMotion) {
        setOdometerValues(TELEMETRY_METRICS.map((m) => m.target));
        return;
      }

      const start = performance.now();
      const duration = 920;
      let raf = 0;

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setOdometerValues(
          TELEMETRY_METRICS.map((m) => Math.max(0, Math.round(m.target * eased)))
        );
        if (t < 1) {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startOdometer();
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectAward = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(count - 1, targetIdx));
      foley.playSpringPop(clamped >= activeRef.current ? 1.06 : 0.94);
      activeRef.current = clamped;
      setActiveIdx(clamped);

      if (isMobileViewport() || category !== "all") return;

      const track = trackRef.current;
      if (!track) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetProgress = count <= 1 ? 0 : (clamped + 0.3) / count;
      window.scrollTo({
        top: Math.round(top + scrollable * Math.min(0.98, targetProgress)),
        behavior: "smooth",
      });
    },
    [count, category]
  );

  const handleCategoryChange = (nextCat: AwardCategory) => {
    foley.playSpringPop(1.04);
    setCategory(nextCat);
    activeRef.current = 0;
    setActiveIdx(0);
  };

  const handleUnlockClick = useCallback(() => {
    const id = activeAward.id;
    if (unlockedIds[id]) {
      // Already unlocked: step to next award smoothly
      selectAward((safeIdx + 1) % count);
      return;
    }

    foley.playUnlockChime();
    setUnlockingId(id);
    setUnlockedIds((prev) => ({ ...prev, [id]: true }));
    window.setTimeout(() => {
      setUnlockingId((cur) => (cur === id ? null : cur));
    }, 520);
  }, [activeAward.id, count, safeIdx, selectAward, unlockedIds]);

  const swipe = useTouchSwipe({
    onSwipeLeft: () => {
      if (safeIdx < count - 1) selectAward(safeIdx + 1);
    },
    onSwipeRight: () => {
      if (safeIdx > 0) selectAward(safeIdx - 1);
    },
  });

  // Scroll-sync theme (tone-light) + sequential stepping when showing All awards on desktop
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight || 800;

        if (rect.top <= vh * 0.45 && rect.bottom > vh * 0.4) {
          setDocumentTheme("tone-light");
        }

        if (!isMobileViewport() && category === "all") {
          const scrollable = Math.max(1, track.offsetHeight - vh);
          const p = Math.max(0, Math.min(1, -rect.top / scrollable));

          const nextIdx = Math.min(count - 1, Math.floor(p * count));
          if (nextIdx !== activeRef.current) {
            activeRef.current = nextIdx;
            setActiveIdx(nextIdx);
          }

          if (progressFillRef.current) {
            const minFill = 1 / Math.max(1, count);
            const visualFill = minFill + p * (1 - minFill);
            progressFillRef.current.style.setProperty(
              "--stage-p",
              visualFill.toFixed(4)
            );
          }
        } else if (progressFillRef.current) {
          const fill = count <= 1 ? 1 : (safeIdx + 1) / count;
          progressFillRef.current.style.setProperty("--stage-p", fill.toFixed(4));
        }
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [count, category, safeIdx]);

  return (
    <section
      id="awards"
      ref={trackRef}
      data-section="awards-stage"
      className="l7-editorial-track bg-[var(--color-cotton)] text-[var(--color-obsidian)]"
      style={
        {
          "--editorial-track-h": "420vh",
        } as React.CSSProperties
      }
    >
      <div
        className="l7-editorial-sticky flex min-h-[100svh] w-full flex-col justify-between bg-[var(--color-cotton)] text-[var(--color-obsidian)]"
        style={{ overflowX: "clip" }}
        {...swipe}
      >
        {/* Top Row: Heading + Minimalist Category Filter Tabs */}
        <div className="page-gutter pt-24 md:pt-24">
          <div className="flex flex-col gap-3 border-b border-[#111216]/12 pb-3.5 md:flex-row md:items-center md:justify-between md:pb-4">
            <div className="flex items-baseline gap-3">
              <h2 className="display text-[clamp(30px,4vw,50px)] leading-[0.98] tracking-[-0.015em]">
                AWARDS &amp; HONORS
              </h2>
              <span className="numeric font-mono text-[11px] font-semibold tracking-[0.12em] text-[#111216]/45">
                {activeAward.index} / 0{AWARDS_SHOWCASE.length}
              </span>
            </div>

            {/* Filter Chips (Minimalist Hairline) */}
            <div
              role="group"
              aria-label="Filter awards by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTER_TABS.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-award-filter={tab.id}
                    aria-pressed={active}
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`cursor-pointer border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                      active
                        ? "border-[var(--color-obsidian)] bg-[var(--color-obsidian)] text-[var(--color-cotton)]"
                        : "border-[#111216]/14 bg-transparent text-[#111216]/58 hover:border-[#111216]/45 hover:text-[var(--color-obsidian)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opal-Inspired Monochrome + Pantone Red Telemetry Strip */}
          <div
            data-opal-telemetry
            className="grid grid-cols-2 gap-3 border-b border-[#111216]/10 py-3.5 lg:grid-cols-4 lg:gap-4"
          >
            {TELEMETRY_METRICS.map((m, idx) => {
              const displayNum = odometerValues[idx] ?? 0;
              const dashOffset = metricsActive ? 100 - m.arcPct : 100;
              return (
                <div
                  key={m.id}
                  data-opal-metric={m.id}
                  className="group/metric flex min-w-0 items-center gap-3"
                >
                  {/* Precision Mini SVG Telemetry Ring */}
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center md:h-11 md:w-11">
                    <svg
                      viewBox="0 0 44 44"
                      className="h-full w-full -rotate-90"
                    >
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke="rgba(17,18,22,0.1)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        pathLength={100}
                        stroke={
                          m.accent === "red"
                            ? "var(--color-red-pantone)"
                            : "var(--color-obsidian)"
                        }
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        className="l7-opal-ring"
                        style={{
                          strokeDasharray: "100 100",
                          strokeDashoffset: dashOffset,
                          transitionDelay: `${idx * 90}ms`,
                        }}
                      />
                    </svg>
                    <span className="numeric absolute font-mono text-[11px] font-bold tracking-[-0.02em] text-[var(--color-obsidian)]">
                      {displayNum}
                      {m.suffix}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-obsidian)]">
                      {m.label}
                    </p>
                    <p className="truncate text-[11.5px] text-[#111216]/55">
                      {m.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Stage: Left Editorial Award Dossier + Right Opal 360° Click-to-Unlock Dial */}
        <div className="page-gutter flex flex-1 items-center py-5 md:py-4">
          <div className="grid w-full min-w-0 items-center gap-6 lg:grid-cols-12 lg:gap-10">
            {/* LEFT: Award Story + Click-to-Unlock Project Brief */}
            <div
              key={activeAward.id}
              data-award-active={activeAward.id}
              className="l7-editorial-step-enter min-w-0 space-y-3 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                <span className="text-[var(--color-red-pantone)]">
                  {activeAward.rank}
                </span>
                <span className="text-[#111216]/25">·</span>
                <span className="numeric text-[#111216]/55">
                  {activeAward.year}
                </span>
                {isUnlocked && (
                  <>
                    <span className="text-[#111216]/25">·</span>
                    <span className="text-[var(--color-obsidian)]">
                      ✓ UNLOCKED
                    </span>
                  </>
                )}
              </div>

              <h3 className="display text-[clamp(32px,4.4vw,62px)] leading-[1.01] tracking-[-0.015em] text-[var(--color-obsidian)]">
                {activeAward.title}
              </h3>

              <p className="text-[14.5px] font-semibold text-[var(--color-obsidian)]/88 md:text-[17px]">
                {activeAward.project}
                <span className="mx-2 font-normal text-[#111216]/28">—</span>
                <span className="font-medium text-[#111216]/58">
                  {activeAward.context}
                </span>
              </p>

              <p className="max-w-[54ch] text-[14px] leading-[1.58] text-[#111216]/65 md:text-[15.5px]">
                {activeAward.detail}
              </p>

              {/* Sealed -> Unlocked Opal Project Dossier Panel */}
              <div className="pt-1.5">
                {!isUnlocked ? (
                  <button
                    type="button"
                    data-award-seal-trigger={activeAward.id}
                    data-cursor="UNLOCK"
                    onClick={handleUnlockClick}
                    className="group/seal flex w-full max-w-[540px] cursor-pointer items-center justify-between gap-3 border border-dashed border-[#111216]/24 bg-white/45 px-4 py-3 text-left transition-colors duration-200 hover:border-[var(--color-red-pantone)] hover:bg-white/80"
                  >
                    <span className="flex items-center gap-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#111216]/65 group-hover/seal:text-[var(--color-obsidian)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]" />
                      <span>Winning Brief Sealed — Click to Unlock</span>
                    </span>
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--color-red-pantone)]">
                      Unlock →
                    </span>
                  </button>
                ) : (
                  <div
                    data-award-unlocked={activeAward.id}
                    className="l7-award-unlock-reveal max-w-[560px] border-l-2 border-[var(--color-red-pantone)] bg-white/75 px-4 py-3.5 shadow-[0_14px_38px_-22px_rgba(17,18,22,0.22)]"
                  >
                    <p className="text-[13.5px] leading-[1.55] text-[#111216]/78 md:text-[14px]">
                      {activeAward.unlockedInsight}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeAward.unlockedHighlights.map((tag) => (
                          <span
                            key={tag}
                            className="border border-[#111216]/14 bg-[var(--color-cotton)] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#111216]/75"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        {activeAward.externalHref && (
                          <a
                            href={activeAward.externalHref}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--color-obsidian)] underline decoration-[#111216]/30 underline-offset-4 transition-colors hover:text-[var(--color-red-pantone)]"
                          >
                            Live App ↗
                          </a>
                        )}
                        {activeAward.actionHref && activeAward.actionLabel && (
                          <button
                            type="button"
                            onClick={() => navigateTo(activeAward.actionHref!)}
                            className="cursor-pointer font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--color-red-pantone)] transition-opacity hover:opacity-75"
                          >
                            {activeAward.actionLabel} →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Opal 360° Click-to-Unlock Precision Dial */}
            <div className="min-w-0 lg:col-span-5">
              <div className="relative flex flex-col items-center justify-center border border-[#111216]/12 bg-white/55 px-5 py-6 md:px-7 md:py-7">
                {/* 4 Crisp Corner Vector Ticks */}
                <span
                  aria-hidden="true"
                  className="l7-dossier-handle -left-[3.5px] -top-[3.5px]"
                />
                <span
                  aria-hidden="true"
                  className="l7-dossier-handle -right-[3.5px] -top-[3.5px]"
                />
                <span
                  aria-hidden="true"
                  className="l7-dossier-handle -bottom-[3.5px] -left-[3.5px]"
                />
                <span
                  aria-hidden="true"
                  className="l7-dossier-handle -bottom-[3.5px] -right-[3.5px]"
                />

                <div className="mb-3 flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#111216]/48">
                  <span>Opal Dossier Vault</span>
                  <span className="numeric text-[#111216]/72">
                    0{unlockedCount} / 0{AWARDS_SHOWCASE.length} Open
                  </span>
                </div>

                {/* Interactive 360° Padlock Dial Button */}
                <button
                  type="button"
                  data-opal-unlock-btn={activeAward.id}
                  data-unlocked={isUnlocked}
                  data-cursor={isUnlocked ? "NEXT AWARD →" : "UNLOCK 360°"}
                  aria-label={
                    isUnlocked
                      ? `${activeAward.title} unlocked — advance to next award`
                      : `Unlock winning project brief for ${activeAward.title}`
                  }
                  onClick={handleUnlockClick}
                  className={`l7-unlock-dial group/dial relative flex h-[142px] w-[142px] cursor-pointer items-center justify-center rounded-full md:h-[164px] md:w-[164px] ${
                    isUnlocking ? "l7-unlock-pop" : ""
                  }`}
                >
                  <svg
                    viewBox="0 0 180 180"
                    className="h-full w-full -rotate-90"
                  >
                    {/* Precision outer tick dial */}
                    <circle
                      cx="90"
                      cy="90"
                      r="84"
                      fill="none"
                      stroke="rgba(17,18,22,0.14)"
                      strokeWidth="1"
                      strokeDasharray="2 7"
                      className="l7-dial-ticks"
                    />
                    {/* Track circle */}
                    <circle
                      cx="90"
                      cy="90"
                      r="74"
                      fill="none"
                      stroke="rgba(17,18,22,0.09)"
                      strokeWidth="2.5"
                    />
                    {/* 360° Pantone Red Unlock Arc */}
                    <circle
                      cx="90"
                      cy="90"
                      r="74"
                      fill="none"
                      pathLength={100}
                      stroke="var(--color-red-pantone)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      className="l7-unlock-arc"
                      data-unlocked={isUnlocked}
                    />
                  </svg>

                  {/* Center Padlock + Status Readout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
                    <svg
                      viewBox="0 0 28 28"
                      fill="none"
                      className="h-7 w-7 text-[var(--color-obsidian)]"
                    >
                      {/* Animated Shackle lifts & rotates open on unlock */}
                      <path
                        d="M9.5 12V8.8C9.5 6.3 11.5 4.3 14 4.3C16.5 4.3 18.5 6.3 18.5 8.8V12"
                        stroke={
                          isUnlocked
                            ? "var(--color-red-pantone)"
                            : "currentColor"
                        }
                        strokeWidth="2"
                        strokeLinecap="round"
                        className="l7-lock-shackle"
                        data-unlocked={isUnlocked}
                      />
                      {/* Lock body */}
                      <rect
                        x="6.5"
                        y="12"
                        width="15"
                        height="11.5"
                        rx="2.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill={
                          isUnlocked
                            ? "rgba(217,38,38,0.08)"
                            : "var(--color-cotton)"
                        }
                      />
                      <circle
                        cx="14"
                        cy="17.7"
                        r="1.6"
                        fill={
                          isUnlocked
                            ? "var(--color-red-pantone)"
                            : "currentColor"
                        }
                      />
                    </svg>

                    <span
                      className={`font-mono text-[10px] font-semibold uppercase tracking-[0.16em] ${
                        isUnlocked
                          ? "text-[var(--color-red-pantone)]"
                          : "text-[#111216]/75"
                      }`}
                    >
                      {isUnlocked ? "Unlocked" : "Tap Unlock"}
                    </span>
                  </div>
                </button>

                <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#111216]/50">
                  {isUnlocked
                    ? `Brief open · Tap again for next`
                    : `0${safeIdx + 1} · Reveal ${activeAward.shortLabel} impact`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Switcher & Hairline Progress */}
        <div className="page-gutter pb-8 md:pb-8">
          <div className="flex flex-col gap-4 border-t border-[#111216]/12 pt-3.5 md:flex-row md:items-center md:justify-between md:pr-16 md:pt-4">
            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2 md:gap-x-7"
              role="tablist"
              aria-label="Awards and honors items"
            >
              {filteredAwards.map((award, idx) => {
                const isActive = idx === safeIdx;
                const done = Boolean(unlockedIds[award.id]);
                return (
                  <button
                    key={award.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectAward(idx)}
                    className={`relative flex cursor-pointer items-center gap-1.5 pb-2 text-left text-[11.5px] font-semibold uppercase tracking-[0.13em] transition-colors duration-200 md:text-[12.5px] ${
                      isActive
                        ? "text-[var(--color-obsidian)]"
                        : "text-[#111216]/38 hover:text-[#111216]/75"
                    }`}
                  >
                    <span
                      className={`numeric ${
                        isActive
                          ? "text-[var(--color-red-pantone)]"
                          : "text-[#111216]/30"
                      }`}
                    >
                      {award.index}
                    </span>
                    <span>{award.shortLabel}</span>
                    {done && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--color-red-pantone)] transition-transform duration-300 ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Desktop hairline scroll progress */}
            <div
              aria-hidden="true"
              className="hidden items-center gap-3 md:flex"
            >
              <span className="relative block h-[2px] w-32 overflow-hidden bg-[#111216]/12">
                <span
                  ref={progressFillRef}
                  className="l7-editorial-progress-fill"
                />
              </span>
            </div>

            {/* Mobile left-aligned steppers (clear of SoundToggle) */}
            <div className="flex items-center gap-8 pr-16 pt-1 md:hidden">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => selectAward(safeIdx - 1)}
                className="cursor-pointer text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--color-obsidian)] transition-opacity disabled:cursor-default disabled:opacity-25"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={safeIdx === count - 1}
                onClick={() => selectAward(safeIdx + 1)}
                className="cursor-pointer text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--color-red-pantone)] transition-opacity disabled:cursor-default disabled:opacity-25"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
