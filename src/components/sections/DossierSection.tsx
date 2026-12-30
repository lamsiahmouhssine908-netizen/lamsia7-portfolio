"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  DOSSIER_IDENTITY,
  DOSSIER_KPIS,
  EDUCATION_AND_WORKSHOPS,
  LANGUAGES_LIST,
  PALMARES_ADDITIONAL,
  PROFESSIONAL_EXPERIENCE,
  RD_AND_FEATURED_LAB,
  STACK_GROUPS,
} from "@/data/dossier";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { useTouchSwipe } from "@/hooks/useTouchSwipe";
import { foley } from "@/lib/foleyAudio";

interface StageStep {
  id: string;
  shortLabel: string;
  render: () => React.ReactNode;
}

interface StickyDossierStageProps {
  id: string;
  chapterCode: string;
  chapterLabel: string;
  desktopBg: string;
  mobileBg: string;
  bgPositionClass: string;
  angledVariant: "top" | "alt";
  steps: StageStep[];
  nextChapterId?: string;
  nextChapterLabel?: string;
}

const CHAPTER_JUMPS = [
  { id: "dossier", code: "07", label: "PARCOURS" },
  { id: "dossier-palmares", code: "08", label: "PALMARÈS" },
  { id: "dossier-craft", code: "09", label: "LAB & STACK" },
] as const;

const PALMARES_SHOWCASE_STEPS = [
  {
    id: "sparkx-2026",
    shortLabel: "SPARKX 2026",
    rank: "1ER PRIX",
    tier: "red" as const,
    title: "SPARKX HACKATHON 2026",
    subtitle: "« Casablanca Smart City » · 15–17 Déc. 2026",
    project: "HomeInspector / DarSense Casa",
    detail:
      "Prototype 3D & diagnostic IA temps réel pour l'habitat casablancais, sacré 1er Prix du jury lors de l'édition Smart City.",
  },
  {
    id: "syaha-2026",
    shortLabel: "SYAHA 2026",
    rank: "1ER PRIX RÉGIONAL",
    tier: "red" as const,
    title: "HACKATHON SYAHA 2026",
    subtitle: "Édition Régionale · Août 2026",
    project: "Khotwa & أثر (Athar)",
    detail:
      "Expérience culturelle & produit d'impact jeunesse récompensés par le 1er Prix Régional pour leur narration et exécution.",
  },
  {
    id: "digiart-2026",
    shortLabel: "DIGIART 2024–26",
    rank: "1ER PRIX 2026",
    tier: "red" as const,
    title: "COMPÉTITION DIGIART",
    subtitle: "1er Prix 2026 · 2e Prix 2025 · Finaliste 2024",
    project: "Direction Artistique & Création Digitale",
    detail:
      "Progression continue sur trois éditions consécutives jusqu'à la première marche du podium national en 2026.",
  },
  {
    id: "uh2c-excellence",
    shortLabel: "3× UH2C",
    rank: "3× LAURÉAT",
    tier: "gold" as const,
    title: "ÉTUDIANT DISTINGUÉ — UH2C",
    subtitle: "Prix d'Excellence · Université Hassan II de Casablanca · 2024 – 2026",
    project: "FSBM · Excellence Académique & Leadership Créatif",
    detail:
      "Distinction universitaire décernée trois années consécutives pour l'engagement créatif, les résultats académiques et l'impact associatif.",
  },
  {
    id: "um6p-hack4bladi",
    shortLabel: "UM6P & HACK4BLADI",
    rank: "INCUBÉ & SÉLECTION NAT.",
    tier: "gold" as const,
    title: "UM6P EXPLORER & HACK4BLADI",
    subtitle: "Incubation Innovation UM6P & Sélection Nationale Oct. 2026",
    project: "Portfolia (UM6P) · HAVEN PWA (Hack4Bladi)",
    detail:
      "Double reconnaissance produit : identité & concept Portfolia incubés chez UM6P Explorer, et HAVEN sélectionné au niveau national.",
  },
  {
    id: "selections-2026",
    shortLabel: "SÉLECTIONS & FINALES",
    rank: "FINALISTE & 4E PLACE",
    tier: "neutral" as const,
    title: "CASA WE ART · FIAV & SÉLECTIONS",
    subtitle:
      "Finaliste Casa We Art & FIAV 2026 · 4e Place Rencontre Régionale Création de Contenu",
    project: "05 Hackathons & Compétitions Additionnelles",
    detail:
      "Également sélectionné et finaliste sur les scènes innovation, open data, agents IA et création de contenu au Maroc et à l'international.",
    extraPills: PALMARES_ADDITIONAL.filter((p) => !p.includes("DigiArt 2024")),
  },
];

function StickyDossierStage({
  id,
  chapterCode,
  chapterLabel,
  desktopBg,
  mobileBg,
  bgPositionClass,
  angledVariant,
  steps,
  nextChapterId,
  nextChapterLabel,
}: StickyDossierStageProps) {
  const trackRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const dotFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const count = steps.length;
  const activeStep = steps[activeIdx] ?? steps[0];
  const totalStr = String(count).padStart(2, "0");
  const currentStr = String(activeIdx + 1).padStart(2, "0");

  const isMobileViewport = () =>
    typeof window !== "undefined" &&
    (window.innerWidth <= 767 ||
      (window.innerWidth <= 900 &&
        window.matchMedia("(pointer: coarse)").matches));

  const goToStep = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(count - 1, targetIdx));
      foley.playMechanicalTick(clamped > activeIdx ? 1.08 : 0.94);

      if (isMobileViewport()) {
        setActiveIdx(clamped);
        return;
      }

      const track = trackRef.current;
      if (!track) {
        setActiveIdx(clamped);
        return;
      }
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const targetProgress = count === 1 ? 0 : (clamped + 0.18) / count;
      window.scrollTo({
        top: Math.round(trackTop + scrollable * Math.min(0.98, targetProgress)),
        behavior: "smooth",
      });
    },
    [activeIdx, count]
  );

  const jumpToChapter = (chapterId: string) => {
    foley.playMechanicalTick(1.1);
    document.getElementById(chapterId)?.scrollIntoView({ behavior: "smooth" });
  };

  const swipe = useTouchSwipe({
    onSwipeLeft: () => {
      if (activeIdx < count - 1) goToStep(activeIdx + 1);
    },
    onSwipeRight: () => {
      if (activeIdx > 0) goToStep(activeIdx - 1);
    },
  });

  useEffect(() => {
    let rafId = 0;
    let lastActive = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight || 800;

        if (rect.top < vh * 0.45 && rect.bottom > vh * 0.35) {
          setDocumentTheme("tone-dark");
        }

        if (!isMobileViewport()) {
          const scrollable = Math.max(1, track.offsetHeight - vh);
          const p = Math.max(0, Math.min(1, -rect.top / scrollable));

          const rawIdx = p * count;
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

          if (bgRef.current && !reduced) {
            const shiftY = (0.5 - p) * 28;
            const scale = 1.06 - p * 0.055;
            bgRef.current.style.setProperty("--d-y", `${shiftY.toFixed(1)}px`);
            bgRef.current.style.setProperty("--d-scale", scale.toFixed(4));
          }
        }
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [count]);

  const trackHeightVh = 100 + Math.max(1, count - 1) * 74;

  return (
    <section
      id={id}
      ref={trackRef}
      className={`l7-dossier-track ${
        angledVariant === "top"
          ? "l7-dossier-track--angled-top"
          : "l7-dossier-track--angled-alt"
      }`}
      style={{ "--dossier-track-h": `${trackHeightVh}vh` } as React.CSSProperties}
    >
      <div className="l7-dossier-sticky" {...swipe}>
        {/* FULL-BLEED NATIVE 16:9 PHOTOGRAPH (ZERO BLUR) */}
        <div ref={bgRef} aria-hidden="true" className="l7-dossier-bg">
          <picture>
            <source media="(max-width: 767px)" srcSet={mobileBg} />
            <img
              src={desktopBg}
              alt=""
              className={`h-full w-full object-cover ${bgPositionClass}`}
            />
          </picture>
        </div>

        {/* DIRECTIONAL EDITORIAL SCRIM: SHARP LEFT TYPOGRAPHY + OPEN RIGHT PORTRAIT */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              "linear-gradient(96deg, rgba(10,11,16,0.93) 0%, rgba(10,11,16,0.8) 44%, rgba(10,11,16,0.28) 68%, rgba(10,11,16,0.38) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,11,16,0.68) 0%, rgba(10,11,16,0.08) 24%, rgba(10,11,16,0.18) 72%, rgba(10,11,16,0.88) 100%)",
          }}
        />

        {/* FOREGROUND LAYOUT WITH STRICT HEADER & BOTTOM CLEARANCE */}
        <div className="page-gutter relative z-[10] flex min-h-[100svh] flex-col justify-between pb-8 pt-24 md:h-full md:pb-10 md:pt-28">
          {/* TOP CHAPTER STRIP */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-3.5">
            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[var(--color-red-pantone)] shadow-[0_0_12px_rgba(217,38,38,0.85)]" />
                <span className="eyebrow text-[var(--color-cotton)]">
                  {chapterCode} · {chapterLabel}
                </span>
              </div>

              <div className="hidden items-center gap-1.5 lg:flex">
                {CHAPTER_JUMPS.map((ch) => {
                  const isCurrentChapter = ch.id === id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => jumpToChapter(ch.id)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors ${
                        isCurrentChapter
                          ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)]"
                          : "border border-white/15 bg-black/45 text-white/70 hover:border-white/40 hover:text-white"
                      }`}
                    >
                      {ch.code} · {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="numeric rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md">
              {currentStr} / {totalStr}
            </span>
          </div>

          {/* CENTER SINGLE-FOCUS STAGE (ONE ITEM AT A TIME, LEFT EDITORIAL ZONE) */}
          <div className="my-auto flex items-start gap-6 py-6 md:max-w-[58%] lg:max-w-[54%]">
            {/* DESKTOP VERTICAL PROGRESS SCRUBBER RAIL */}
            <ul
              aria-label={`${chapterLabel} steps`}
              className="hidden shrink-0 flex-col gap-2 pt-2 md:flex"
            >
              {steps.map((step, i) => {
                const isActive = i === activeIdx;
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => goToStep(i)}
                      aria-label={`Afficher ${step.shortLabel}`}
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

            {/* ACTIVE STEP CONTENT WITH KINETIC ENTER TRANSITION */}
            <div key={activeStep.id} className="l7-dossier-step-enter w-full">
              {activeStep.render()}
            </div>
          </div>

          {/* BOTTOM NAVIGATION & PROGRESS FOOTER */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-4 md:pr-14">
            <div className="flex items-center gap-3">
              {/* MOBILE COMPACT DOT SELECTOR */}
              <div className="flex items-center gap-1.5 md:hidden">
                {steps.map((step, i) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => goToStep(i)}
                    aria-label={step.shortLabel}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      i === activeIdx
                        ? "w-7 bg-[var(--color-red-pantone)]"
                        : "w-2 bg-white/30"
                    }`}
                  />
                ))}
              </div>

              <span className="eyebrow hidden text-white/65 md:inline">
                {activeIdx < count - 1
                  ? `SCROLL POUR CONTINUER · ${steps[activeIdx + 1].shortLabel} ↓`
                  : nextChapterLabel
                  ? `FIN DU CHAPITRE · SUITE : ${nextChapterLabel} ↓`
                  : "FIN DU DOSSIER · CONTACT ↓"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToStep(activeIdx - 1)}
                disabled={activeIdx === 0}
                aria-label="Élément précédent"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 font-mono text-xs text-[var(--color-cotton)] backdrop-blur-md transition-colors hover:border-[var(--color-red-pantone)] disabled:cursor-not-allowed disabled:opacity-30"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeIdx < count - 1) {
                    goToStep(activeIdx + 1);
                  } else if (nextChapterId) {
                    jumpToChapter(nextChapterId);
                  }
                }}
                disabled={activeIdx === count - 1 && !nextChapterId}
                aria-label="Élément suivant"
                className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-black/45 px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md transition-colors hover:border-[var(--color-red-pantone)] hover:bg-[var(--color-red-pantone)] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <span>
                  {activeIdx < count - 1
                    ? "SUIVANT"
                    : nextChapterLabel ?? "SUITE"}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DossierSection() {
  /* STAGE 01 STEPS: 01 SYNTHÈSE + 04 EXPÉRIENCES (1 AT A TIME) */
  const experienceSteps: StageStep[] = [
    {
      id: "identity-overview",
      shortLabel: "PROFIL LA32",
      render: () => (
        <div className="space-y-6">
          <p className="eyebrow text-[var(--color-red-bright)]">
            01 / 05 · IDENTITÉ · {DOSSIER_IDENTITY.location.toUpperCase()}
          </p>

          <h2
            className="display text-[var(--color-cotton)] drop-shadow-[0_10px_32px_rgba(0,0,0,0.6)]"
            style={{ fontSize: "clamp(46px, calc(7.4 * var(--vu)), 108px)" }}
          >
            <span className="block">MOUHSSINE</span>
            <span className="block text-[var(--color-red-pantone)]">
              LAMSIAH (LA32)
            </span>
          </h2>

          <p className="max-w-[48ch] text-[15px] leading-[1.65] text-white/85 md:text-[16.5px]">
            {DOSSIER_IDENTITY.headline}
          </p>

          {/* COMPACT BREATHABLE 5-KPI INLINE LEDGER */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-white/15 py-4 sm:grid-cols-3 lg:grid-cols-5">
            {DOSSIER_KPIS.map((kpi) => (
              <div key={kpi.label} className="space-y-1">
                <p className="display numeric text-[24px] leading-none text-[var(--color-cotton)] md:text-[28px]">
                  {kpi.value}
                </p>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[var(--color-red-bright)]">
                  {kpi.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] tracking-[0.06em] text-white/80">
            <a
              href={`mailto:${DOSSIER_IDENTITY.email}`}
              className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-[var(--color-red-bright)]"
            >
              {DOSSIER_IDENTITY.email}
            </a>
            <span className="text-white/30">·</span>
            <a
              href={DOSSIER_IDENTITY.phoneHref}
              className="numeric underline decoration-white/30 underline-offset-4 transition-colors hover:text-[var(--color-red-bright)]"
            >
              {DOSSIER_IDENTITY.phoneDisplay}
            </a>
          </div>
        </div>
      ),
    },
    ...PROFESSIONAL_EXPERIENCE.map((exp, idx) => ({
      id: exp.id,
      shortLabel: exp.organization.split("—")[0].trim().toUpperCase(),
      render: () => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow numeric text-[var(--color-red-bright)]">
              0{idx + 2} / 05 · EXPÉRIENCE {exp.index}
            </span>
            <span className="eyebrow numeric text-white/60">{exp.period}</span>
            {exp.current && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-red-pantone)] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[var(--color-cotton)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-cotton)]" />
                EN COURS
              </span>
            )}
          </div>

          <h2
            className="display text-[var(--color-cotton)] drop-shadow-[0_10px_32px_rgba(0,0,0,0.6)]"
            style={{ fontSize: "clamp(38px, calc(5.8 * var(--vu)), 86px)" }}
          >
            {exp.organization}
          </h2>

          <p className="text-[17px] font-bold leading-[1.35] text-[var(--color-cotton)] md:text-[20px]">
            {exp.role}
          </p>

          <p className="max-w-[52ch] text-[15px] leading-[1.7] text-white/80">
            {exp.summary}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {exp.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/90 backdrop-blur-md"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      ),
    })),
  ];

  /* STAGE 02 STEPS: 06 COMPETITIONS / HONORS — STRICTLY ONE AT A TIME */
  const palmaresSteps: StageStep[] = PALMARES_SHOWCASE_STEPS.map(
    (award, idx) => ({
      id: award.id,
      shortLabel: award.shortLabel,
      render: () => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-block rounded-full px-3.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] ${
                award.tier === "red"
                  ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)] shadow-[0_0_24px_rgba(217,38,38,0.45)]"
                  : award.tier === "gold"
                  ? "border border-[var(--color-gold-micro)]/75 bg-[var(--color-gold-micro)]/20 text-[var(--color-gold-micro)]"
                  : "border border-white/30 bg-black/45 text-white/90"
              }`}
            >
              {award.rank}
            </span>
            <span className="eyebrow numeric text-white/60">
              DISTINCTION 0{idx + 1} / 0{PALMARES_SHOWCASE_STEPS.length}
            </span>
          </div>

          <h2
            className="display text-[var(--color-cotton)] drop-shadow-[0_10px_32px_rgba(0,0,0,0.65)]"
            style={{ fontSize: "clamp(38px, calc(5.6 * var(--vu)), 84px)" }}
          >
            {award.title}
          </h2>

          <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--color-red-bright)]">
            {award.subtitle}
          </p>

          <div className="border-l-2 border-[var(--color-red-pantone)] pl-4">
            <p className="text-[15.5px] font-semibold text-[var(--color-cotton)]">
              {award.project}
            </p>
            <p className="mt-1.5 max-w-[50ch] text-[14.5px] leading-[1.68] text-white/80">
              {award.detail}
            </p>
          </div>

          {award.extraPills && (
            <div className="flex flex-wrap gap-2 pt-2">
              {award.extraPills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-white/20 bg-black/50 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/90 backdrop-blur-md"
                >
                  {pill}
                </span>
              ))}
            </div>
          )}
        </div>
      ),
    })
  );

  /* STAGE 03 STEPS: 04 FOCUSED MODULES (FORMATIONS / LAB / STACK / LANGUES) */
  const craftSteps: StageStep[] = [
    {
      id: "formations-workshops",
      shortLabel: "FORMATIONS",
      render: () => (
        <div className="space-y-5">
          <p className="eyebrow text-[var(--color-red-bright)]">
            01 / 04 · ACADÉMIE &amp; MASTERCLASSES
          </p>

          <h2
            className="display text-[var(--color-cotton)]"
            style={{ fontSize: "clamp(38px, calc(5.4 * var(--vu)), 78px)" }}
          >
            FORMATIONS &amp; WORKSHOPS
          </h2>

          <div className="space-y-4">
            {EDUCATION_AND_WORKSHOPS.map((edu) => (
              <div
                key={edu.id}
                className="border-l-2 border-[var(--color-red-pantone)] pl-4"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-red-bright)]">
                    {edu.index}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/60">
                    {edu.period}
                  </span>
                </div>
                <h3 className="mt-1 text-[15.5px] font-bold leading-snug text-[var(--color-cotton)]">
                  {edu.title}
                </h3>
                <p className="mt-0.5 text-[13px] leading-relaxed text-white/75">
                  {edu.institution}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "lab-rd-ia",
      shortLabel: "LAB & R&D IA",
      render: () => (
        <div className="space-y-4">
          <p className="eyebrow text-[var(--color-red-bright)]">
            02 / 04 · 06 PROTOTYPES FULL-STACK &amp; IA
          </p>

          <h2
            className="display text-[var(--color-cotton)]"
            style={{ fontSize: "clamp(36px, calc(5.2 * var(--vu)), 74px)" }}
          >
            LAB &amp; R&amp;D IA
          </h2>

          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {RD_AND_FEATURED_LAB.map((item) => (
              <div
                key={item.id}
                className="border-t border-white/15 pt-2.5"
              >
                <span className="block font-mono text-[9px] uppercase tracking-[0.13em] text-[var(--color-red-bright)]">
                  {item.badge}
                </span>
                <h3 className="mt-0.5 text-[14px] font-bold text-[var(--color-cotton)]">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-[12px] leading-[1.48] text-white/75">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "stack-pipeline",
      shortLabel: "STACK & IA",
      render: () => (
        <div className="space-y-4">
          <p className="eyebrow text-[var(--color-red-bright)]">
            03 / 04 · OUTILS DE PRODUCTION
          </p>

          <h2
            className="display text-[var(--color-cotton)]"
            style={{ fontSize: "clamp(38px, calc(5.4 * var(--vu)), 76px)" }}
          >
            STACK &amp; PIPELINE IA
          </h2>

          <div className="space-y-4">
            {STACK_GROUPS.map((group) => (
              <div key={group.id}>
                <p className="eyebrow mb-2 text-[10px] text-[var(--color-red-bright)]">
                  {group.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-cotton)] backdrop-blur-md"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "languages-contact",
      shortLabel: "LANGUES",
      render: () => (
        <div className="space-y-6">
          <p className="eyebrow text-[var(--color-red-bright)]">
            04 / 04 · DISPONIBILITÉ INTERNATIONALE
          </p>

          <h2
            className="display text-[var(--color-cotton)]"
            style={{ fontSize: "clamp(40px, calc(6 * var(--vu)), 86px)" }}
          >
            LANGUES &amp; CONTACT DIRECT
          </h2>

          <div className="grid gap-5 sm:grid-cols-3">
            {LANGUAGES_LIST.map((lang) => (
              <div
                key={lang.language}
                className="border-l-2 border-[var(--color-red-pantone)] pl-3.5"
              >
                <p className="text-[16px] font-bold text-[var(--color-cotton)]">
                  {lang.language}
                </p>
                <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--color-red-bright)]">
                  {lang.level}
                </p>
                <p className="mt-1 text-[12.5px] text-white/70">{lang.detail}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-white/15 pt-5 text-[14px] text-white/80">
            <p className="eyebrow text-[10px] text-white/55">
              {DOSSIER_IDENTITY.location.toUpperCase()}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12.5px]">
              <a
                href={`mailto:${DOSSIER_IDENTITY.email}`}
                className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-[var(--color-red-bright)]"
              >
                {DOSSIER_IDENTITY.email}
              </a>
              <span className="text-white/30">·</span>
              <a
                href={DOSSIER_IDENTITY.phoneHref}
                className="numeric underline decoration-white/30 underline-offset-4 transition-colors hover:text-[var(--color-red-bright)]"
              >
                {DOSSIER_IDENTITY.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div data-section="dossier" className="relative z-[55]">
      <StickyDossierStage
        id="dossier"
        chapterCode="07"
        chapterLabel="PARCOURS & EXPÉRIENCES"
        desktopBg="/images/dossier/slide-01-identity-desktop.webp"
        mobileBg="/images/dossier/slide-01-identity-mobile.webp"
        bgPositionClass="object-top md:object-right-top"
        angledVariant="top"
        steps={experienceSteps}
        nextChapterId="dossier-palmares"
        nextChapterLabel="PALMARÈS"
      />

      <StickyDossierStage
        id="dossier-palmares"
        chapterCode="08"
        chapterLabel="PALMARÈS & DISTINCTIONS"
        desktopBg="/images/dossier/slide-02-palmares-desktop.webp"
        mobileBg="/images/dossier/slide-02-palmares-mobile.webp"
        bgPositionClass="object-top md:object-center"
        angledVariant="alt"
        steps={palmaresSteps}
        nextChapterId="dossier-craft"
        nextChapterLabel="LAB & STACK"
      />

      <StickyDossierStage
        id="dossier-craft"
        chapterCode="09"
        chapterLabel="FORMATIONS, LAB & STACK"
        desktopBg="/images/dossier/slide-03-craft-desktop.webp"
        mobileBg="/images/dossier/slide-03-craft-mobile.webp"
        bgPositionClass="object-top md:object-right-top"
        angledVariant="top"
        steps={craftSteps}
        nextChapterId="contact"
        nextChapterLabel="CONTACT"
      />
    </div>
  );
}
