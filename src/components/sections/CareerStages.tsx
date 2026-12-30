"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  DOSSIER_IDENTITY,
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

interface EditorialStepItem {
  id: string;
  index: string;
  shortLabel: string;
  metaRight: string;
  render: () => React.ReactNode;
}

interface EditorialScrollStageProps {
  id: string;
  dataSection: string;
  heading: string;
  theme: "dark" | "light";
  steps: EditorialStepItem[];
}

const EXPERIENCE_SHORT_LABELS: Record<string, string> = {
  "saga-communication": "Saga",
  "arcad-niiat": "ARCAD",
  "freelance-clients": "Freelance",
  "ctrlart-fsbm": "CtrlArt",
};

const EXPERIENCE_DISPLAY_TITLES: Record<string, { title: string; location?: string }> = {
  "saga-communication": {
    title: "SAGA COMMUNICATION",
    location: "Casablanca",
  },
  "arcad-niiat": {
    title: "ARCAD COLLECTIVE / NIIAT",
    location: "Mouad Belhora",
  },
  "freelance-clients": {
    title: "FREELANCE DIRECTION",
    location: "Agences & Clients Directs",
  },
  "ctrlart-fsbm": {
    title: "CLUB CTRLART — FSBM",
    location: "Université Hassan II de Casablanca (UH2C)",
  },
};

const EXPERIENCE_SUMMARIES_CLEAN: Record<string, string> = {
  "saga-communication":
    "Direction artistique, stratégie créative, tournage et montage de reels, carrousels et motion graphics pour 8 grands comptes agence.",
  "arcad-niiat":
    "Charte graphique social media, production de reels & motion design et contribution au site web interactif pour le lancement d'une app mobile.",
  "freelance-clients":
    "Missions indépendantes en branding, social media, montage vidéo, motion design et plateformes web pour agences et clients directs.",
  "ctrlart-fsbm":
    "Co-fondation, direction créative et gestion d'une communauté de ~100 adhérents sous le parrainage du VP UH2C, plus Brand Guidelines 2026.",
};

interface AwardShowcaseItem {
  id: string;
  index: string;
  shortLabel: string;
  year: string;
  rank: string;
  title: string;
  context: string;
  project: string;
  detail: string;
  extraLine?: string;
}

const AWARDS_SHOWCASE: AwardShowcaseItem[] = [
  {
    id: "sparkx-2026",
    index: "01",
    shortLabel: "SparkX",
    year: "2026",
    rank: "1ER PRIX",
    title: "SPARKX HACKATHON",
    context: "Casablanca Smart City · Déc. 2026",
    project: "HomeInspector / DarSense Casa",
    detail:
      "Prototype 3D et diagnostic IA temps réel pour l'habitat casablancais, sacré 1er Prix du jury.",
  },
  {
    id: "syaha-2026",
    index: "02",
    shortLabel: "SYAHA",
    year: "2026",
    rank: "1ER PRIX RÉGIONAL",
    title: "HACKATHON SYAHA",
    context: "Édition Régionale · Août 2026",
    project: "Khotwa & أثر (Athar)",
    detail:
      "Expérience culturelle et produit d'impact jeunesse récompensés pour leur narration et exécution.",
  },
  {
    id: "digiart-2026",
    index: "03",
    shortLabel: "DigiArt",
    year: "2024–26",
    rank: "1ER PRIX 2026",
    title: "COMPÉTITION DIGIART",
    context: "1er Prix 2026 · 2e Prix 2025 · Finaliste 2024",
    project: "Direction Artistique & Création Digitale",
    detail:
      "Trois éditions consécutives de progression jusqu'à la première marche du podium national.",
  },
  {
    id: "uh2c-excellence",
    index: "04",
    shortLabel: "UH2C",
    year: "2024–26",
    rank: "3× LAURÉAT",
    title: "ÉTUDIANT DISTINGUÉ — UH2C",
    context: "Prix d'Excellence · Université Hassan II de Casablanca",
    project: "FSBM · Excellence Académique & Leadership Créatif",
    detail:
      "Distinction décernée trois années de suite pour les résultats académiques et l'impact associatif.",
  },
  {
    id: "um6p-hack4bladi",
    index: "05",
    shortLabel: "UM6P",
    year: "2026",
    rank: "INCUBÉ & SÉLECTION NAT.",
    title: "UM6P EXPLORER & HACK4BLADI",
    context: "Incubation Innovation & Sélection Nationale · Oct. 2026",
    project: "Portfolia (UM6P) · HAVEN PWA (Hack4Bladi)",
    detail:
      "Identité et concept Portfolia incubés chez UM6P Explorer, et HAVEN sélectionné au niveau national.",
  },
  {
    id: "selections-2026",
    index: "06",
    shortLabel: "Sélections",
    year: "2025–26",
    rank: "FINALISTE & 4E PLACE",
    title: "CASA WE ART · FIAV & SÉLECTIONS",
    context: "Finaliste Casa We Art & FIAV · 4e Place Création de Contenu",
    project: "Scènes Innovation, Open Data & IA",
    detail:
      "Sélectionné et finaliste sur les scènes créatives et hackathons nationaux et internationaux.",
    extraLine: PALMARES_ADDITIONAL.filter((p) => !p.includes("DigiArt 2024")).join(
      " · "
    ),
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

function EditorialScrollStage({
  id,
  dataSection,
  heading,
  theme,
  steps,
}: EditorialScrollStageProps) {
  const trackRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);
  const activeRef = useRef(0);
  const hasSwitchedRef = useRef(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const count = steps.length;
  const activeStep = steps[activeIdx] ?? steps[0];
  const isDark = theme === "dark";

  const selectStep = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(count - 1, targetIdx));
      foley.playMechanicalTick(clamped > activeRef.current ? 1.06 : 0.95);

      if (isMobileViewport()) {
        hasSwitchedRef.current = true;
        activeRef.current = clamped;
        setActiveIdx(clamped);
        return;
      }

      const track = trackRef.current;
      if (!track) {
        hasSwitchedRef.current = true;
        activeRef.current = clamped;
        setActiveIdx(clamped);
        return;
      }

      const top = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetProgress = count === 1 ? 0 : (clamped + 0.32) / count;
      window.scrollTo({
        top: Math.round(top + scrollable * Math.min(0.98, targetProgress)),
        behavior: "smooth",
      });
    },
    [count]
  );

  const swipe = useTouchSwipe({
    onSwipeLeft: () => {
      if (activeIdx < count - 1) selectStep(activeIdx + 1);
    },
    onSwipeRight: () => {
      if (activeIdx > 0) selectStep(activeIdx - 1);
    },
  });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight || 800;

        if (rect.top <= vh * 0.45 && rect.bottom > vh * 0.4) {
          setDocumentTheme(isDark ? "tone-dark" : "tone-light");
        }

        if (!isMobileViewport()) {
          const scrollable = Math.max(1, track.offsetHeight - vh);
          const p = Math.max(0, Math.min(1, -rect.top / scrollable));

          const nextIdx = Math.min(count - 1, Math.floor(p * count));
          if (nextIdx !== activeRef.current) {
            hasSwitchedRef.current = true;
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
  }, [count, isDark]);

  const trackHeightVh = 100 + Math.max(1, count - 1) * 78;
  const animateEnter = hasSwitchedRef.current;

  return (
    <section
      id={id}
      ref={trackRef}
      data-section={dataSection}
      className={`l7-editorial-track ${
        isDark
          ? "bg-[var(--color-obsidian)] text-[var(--color-cotton)]"
          : "bg-[var(--color-cotton)] text-[var(--color-obsidian)]"
      }`}
      style={{ "--editorial-track-h": `${trackHeightVh}vh` } as React.CSSProperties}
    >
      <div
        className={`l7-editorial-sticky flex min-h-[100svh] w-full flex-col justify-between ${
          isDark
            ? "bg-[var(--color-obsidian)] text-[var(--color-cotton)]"
            : "bg-[var(--color-cotton)] text-[var(--color-obsidian)]"
        }`}
        {...swipe}
      >
        {/* Top Architectural Title Row */}
        <div className="page-gutter pt-24 md:pt-28">
          <div
            className={`flex flex-col gap-2.5 border-b pb-4 md:flex-row md:items-baseline md:justify-between md:pb-5 ${
              isDark ? "border-white/12" : "border-[#111216]/12"
            }`}
          >
            <h2 className="display text-[clamp(34px,4.4vw,58px)] leading-[0.98] tracking-[-0.015em]">
              {heading}
            </h2>

            <p
              className={`flex items-baseline gap-2 text-[13px] font-medium tracking-[0.04em] md:text-[14px] ${
                isDark ? "text-white/55" : "text-[#111216]/55"
              }`}
            >
              <span className="numeric font-semibold text-[var(--color-red-pantone)]">
                {activeStep.index}
              </span>
              <span
                className={`numeric ${
                  isDark ? "text-white/30" : "text-[#111216]/30"
                }`}
              >
                / 0{count}
              </span>
              <span className={isDark ? "text-white/25" : "text-[#111216]/25"}>
                —
              </span>
              <span
                className={
                  isDark
                    ? "text-[var(--color-cotton)]"
                    : "text-[var(--color-obsidian)]"
                }
              >
                {activeStep.metaRight}
              </span>
            </p>
          </div>
        </div>

        {/* Center Single-Focus Stage (One Clean Item at a Time) */}
        <div className="page-gutter flex flex-1 items-center py-8 md:py-5">
          <div
            key={activeStep.id}
            data-stage-step={activeStep.id}
            className={`w-full ${animateEnter ? "l7-editorial-step-enter" : ""}`}
          >
            {activeStep.render()}
          </div>
        </div>

        {/* Bottom Architectural Switcher & Hairline Progress */}
        <div className="page-gutter pb-9 md:pb-9">
          <div
            className={`flex flex-col gap-4 border-t pt-4 md:flex-row md:items-center md:justify-between md:pr-16 md:pt-5 ${
              isDark ? "border-white/12" : "border-[#111216]/12"
            }`}
          >
            <div
              className="flex flex-wrap items-center gap-x-6 gap-y-2.5 md:gap-x-8"
              role="tablist"
              aria-label={`${heading} items`}
            >
              {steps.map((step, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectStep(idx)}
                    className={`relative cursor-pointer pb-2 text-left text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 md:text-[13px] ${
                      isActive
                        ? isDark
                          ? "text-[var(--color-cotton)]"
                          : "text-[var(--color-obsidian)]"
                        : isDark
                        ? "text-white/38 hover:text-white/75"
                        : "text-[#111216]/38 hover:text-[#111216]/75"
                    }`}
                  >
                    <span
                      className={`numeric mr-1.5 ${
                        isActive
                          ? "text-[var(--color-red-pantone)]"
                          : isDark
                          ? "text-white/28"
                          : "text-[#111216]/28"
                      }`}
                    >
                      {step.index}
                    </span>
                    <span>{step.shortLabel}</span>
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
              <span
                className={`relative block h-[2px] w-32 overflow-hidden ${
                  isDark ? "bg-white/14" : "bg-[#111216]/12"
                }`}
              >
                <span
                  ref={progressFillRef}
                  className="l7-editorial-progress-fill"
                />
              </span>
            </div>

            {/* Mobile left-aligned plain steppers (clear of SoundToggle) */}
            <div className="flex items-center gap-8 pr-16 pt-1 md:hidden">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => selectStep(activeIdx - 1)}
                className="cursor-pointer text-[12px] font-semibold uppercase tracking-[0.16em] transition-opacity disabled:cursor-default disabled:opacity-25"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={activeIdx === count - 1}
                onClick={() => selectStep(activeIdx + 1)}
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

export function ExperienceStage() {
  const steps: EditorialStepItem[] = PROFESSIONAL_EXPERIENCE.map((exp) => {
    const displayMeta = EXPERIENCE_DISPLAY_TITLES[exp.id] ?? {
      title: exp.organization,
    };
    return {
      id: exp.id,
      index: exp.index,
      shortLabel:
        EXPERIENCE_SHORT_LABELS[exp.id] ??
        exp.organization.split("—")[0].trim(),
      metaRight: exp.period,
      render: () => (
        <div className="grid items-end gap-8 md:grid-cols-12">
          <div className="space-y-3.5 md:col-span-9 md:space-y-4">
            <p className="flex flex-wrap items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/55">
              {exp.current && (
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]"
                />
              )}
              <span className="numeric text-[var(--color-red-bright)]">
                {exp.period}
              </span>
              {displayMeta.location && (
                <>
                  <span className="text-white/25">·</span>
                  <span className="text-white/65">{displayMeta.location}</span>
                </>
              )}
              {exp.current && (
                <>
                  <span className="text-white/25">·</span>
                  <span className="text-white/85">Current</span>
                </>
              )}
            </p>

            <h3 className="display text-[clamp(36px,4.8vw,74px)] leading-[1.03] tracking-[-0.015em] text-[var(--color-cotton)]">
              {displayMeta.title}
            </h3>

            <p className="max-w-[46ch] text-[17px] font-semibold leading-[1.35] text-[var(--color-cotton)]/92 md:text-[20px]">
              {exp.role}
            </p>

            <p className="max-w-[54ch] text-[15px] leading-[1.6] text-white/62 md:text-[16.5px]">
              {EXPERIENCE_SUMMARIES_CLEAN[exp.id] ?? exp.summary}
            </p>

            <p className="pt-1 text-[13px] font-medium tracking-[0.02em] text-white/45 md:text-[14px]">
              {exp.tags.join("  ·  ")}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="hidden flex-col items-end justify-end pr-4 md:col-span-3 md:flex"
          >
            <span className="display numeric select-none text-[clamp(112px,13vw,185px)] leading-[0.84] text-white/[0.06]">
              {exp.index}
            </span>
          </div>
        </div>
      ),
    };
  });

  return (
    <EditorialScrollStage
      id="experience"
      dataSection="experience-stage"
      heading="EXPERIENCE"
      theme="dark"
      steps={steps}
    />
  );
}

export function AwardsStage() {
  const steps: EditorialStepItem[] = AWARDS_SHOWCASE.map((award) => ({
    id: award.id,
    index: award.index,
    shortLabel: award.shortLabel,
    metaRight: award.year,
    render: () => (
      <div className="grid items-end gap-8 md:grid-cols-12">
        <div className="space-y-3.5 md:col-span-9 md:space-y-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--color-red-pantone)] md:text-[13px]">
            {award.rank}
          </p>

          <h3 className="display text-[clamp(36px,4.8vw,74px)] leading-[1.03] tracking-[-0.015em] text-[var(--color-obsidian)]">
            {award.title}
          </h3>

          <p className="text-[15px] font-semibold text-[var(--color-obsidian)]/88 md:text-[18px]">
            {award.project}
            <span className="mx-2.5 font-normal text-[#111216]/30">—</span>
            <span className="font-medium text-[#111216]/60">
              {award.context}
            </span>
          </p>

          <p className="max-w-[54ch] text-[15px] leading-[1.6] text-[#111216]/62 md:text-[16.5px]">
            {award.detail}
          </p>

          {award.extraLine && (
            <p className="pt-1 text-[13px] font-medium tracking-[0.02em] text-[#111216]/48 md:text-[14px]">
              {award.extraLine}
            </p>
          )}
        </div>

        <div
          aria-hidden="true"
          className="hidden flex-col items-end justify-end pr-4 md:col-span-3 md:flex"
        >
          <span className="display numeric select-none text-[clamp(112px,13vw,185px)] leading-[0.84] text-[#111216]/[0.06]">
            {award.index}
          </span>
          <span className="numeric mt-2 text-[13px] font-medium tracking-[0.14em] text-[#111216]/40">
            {award.year}
          </span>
        </div>
      </div>
    ),
  }));

  return (
    <EditorialScrollStage
      id="awards"
      dataSection="awards-stage"
      heading="AWARDS & HONORS"
      theme="light"
      steps={steps}
    />
  );
}

export function CredentialsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDocumentTheme("tone-dark");
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="dossier"
      ref={sectionRef}
      data-section="credentials"
      className="relative z-[55] border-t border-white/10 bg-[var(--color-obsidian)] py-24 text-[var(--color-cotton)] md:py-32"
    >
      <div className="page-gutter space-y-16">
        {/* Section Header */}
        <div className="flex flex-col gap-3 border-b border-white/12 pb-6 md:flex-row md:items-baseline md:justify-between">
          <h2 className="display text-[clamp(36px,5.2vw,68px)] leading-[0.94] tracking-[-0.015em]">
            EDUCATION, LAB &amp; STACK
          </h2>
          <p className="text-[13px] font-medium tracking-[0.04em] text-white/55 md:text-[14px]">
            {DOSSIER_IDENTITY.location}
          </p>
        </div>

        {/* Clean 3-Column Swiss Ledger — Zero Pills, Zero Glass Cards */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Education */}
          <div className="space-y-6 lg:col-span-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--color-red-bright)]">
              Education &amp; Workshops
            </h3>
            <div className="divide-y divide-white/10">
              {EDUCATION_AND_WORKSHOPS.map((edu) => (
                <div key={edu.id} className="py-4 first:pt-0">
                  <p className="numeric text-[12px] font-medium text-white/45">
                    {edu.period}
                  </p>
                  <p className="mt-1 text-[16px] font-semibold leading-snug text-[var(--color-cotton)]">
                    {edu.title}
                  </p>
                  <p className="mt-1 text-[14px] leading-relaxed text-white/60">
                    {edu.institution}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: R&D Lab */}
          <div className="space-y-6 lg:col-span-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--color-red-bright)]">
              Selected R&amp;D Prototypes
            </h3>
            <div className="divide-y divide-white/10">
              {RD_AND_FEATURED_LAB.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0">
                  <p className="text-[15px] font-semibold text-[var(--color-cotton)]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-white/58">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: Stack & Languages */}
          <div className="space-y-10 lg:col-span-4">
            <div className="space-y-6">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--color-red-bright)]">
                Stack &amp; Tools
              </h3>
              <div className="space-y-5">
                {STACK_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/45">
                      {group.label}
                    </p>
                    <p className="mt-1.5 text-[14.5px] leading-[1.65] text-white/82">
                      {group.items.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-white/10 pt-8">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--color-red-bright)]">
                Languages
              </h3>
              <div className="space-y-2.5">
                {LANGUAGES_LIST.map((lang) => (
                  <div
                    key={lang.language}
                    className="flex items-baseline justify-between gap-4 text-[14.5px]"
                  >
                    <span className="font-semibold text-[var(--color-cotton)]">
                      {lang.language}
                    </span>
                    <span className="text-white/55">{lang.level}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
