"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  DOSSIER_IDENTITY,
  DOSSIER_KPIS,
  EDUCATION_AND_WORKSHOPS,
  LANGUAGES_LIST,
  PALMARES_ADDITIONAL,
  PALMARES_MAJOR,
  PROFESSIONAL_EXPERIENCE,
  RD_AND_FEATURED_LAB,
  STACK_GROUPS,
} from "@/data/dossier";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { foley } from "@/lib/foleyAudio";

const CHAPTER_NAV = [
  { id: "dossier-experience", code: "01", label: "EXPÉRIENCES" },
  { id: "dossier-palmares", code: "02", label: "PALMARÈS" },
  { id: "dossier-craft", code: "03", label: "FORMATIONS & STACK IA" },
] as const;

export function DossierSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([null, null, null]);
  const bgRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const expRef = useRef<HTMLDivElement>(null);

  const [inViewSlides, setInViewSlides] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [expInView, setExpInView] = useState(false);

  // Sync document header theme to crisp dark/cotton whenever viewing full-bleed Dossier slides
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          entry.boundingClientRect.top < window.innerHeight * 0.55
        ) {
          setDocumentTheme("tone-dark");
        }
      },
      { threshold: [0.02, 0.08, 0.2] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Choreographed one-shot scroll reveals for each full-bleed slide & experience ledger
  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setInViewSlides((prev) => {
              if (prev[idx]) return prev;
              const next: [boolean, boolean, boolean] = [...prev];
              next[idx] = true;
              return next;
            });
            obs.disconnect();
          }
        },
        { threshold: 0.08 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    if (expRef.current) {
      const eObs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setExpInView(true);
            eObs.disconnect();
          }
        },
        { threshold: 0.08 }
      );
      eObs.observe(expRef.current);
      observers.push(eObs);
    }

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // 60fps GPU parallax & slow Ken Burns settle across all 3 full-bleed background plates
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let rafId = 0;

    const tick = () => {
      const vh = window.innerHeight || 800;
      for (let i = 0; i < 3; i++) {
        const slide = slideRefs.current[i];
        const bg = bgRefs.current[i];
        if (!slide || !bg) continue;
        const rect = slide.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;

        // Normalized progress 0 (entering bottom) -> 1 (leaving top)
        const total = rect.height + vh;
        const norm = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, total)));
        const shiftPx = (norm - 0.5) * 68;
        const scale = 1.09 - norm * 0.075;
        bg.style.setProperty("--d-y", `${shiftPx.toFixed(1)}px`);
        bg.style.setProperty("--d-scale", scale.toFixed(4));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const jumpToChapter = (id: string) => {
    foley.playMechanicalTick(1.08);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div id="dossier" ref={wrapperRef} data-section="dossier" className="relative z-[55]">
      {/* ================================================================
          SLIDE 01 — FULL-BLEED EDITORIAL IDENTITY, KPIS & EXPÉRIENCES
          ================================================================ */}
      <section
        ref={(el) => {
          slideRefs.current[0] = el;
        }}
        data-inview={inViewSlides[0]}
        className="l7-dossier-slide l7-dossier-slide--angled-top pb-24 md:pb-32"
      >
        {/* Full-Bleed Background Plate 01 (Cobalt & Amber Portrait) */}
        <div className="relative min-h-[92svh] w-full overflow-hidden">
          <div
            ref={(el) => {
              bgRefs.current[0] = el;
            }}
            aria-hidden="true"
            className="l7-dossier-bg"
          >
            <picture>
              <source
                media="(max-width: 767px)"
                srcSet="/images/dossier/slide-01-identity-mobile.webp"
              />
              <img
                src="/images/dossier/slide-01-identity-desktop.webp"
                alt=""
                className="h-full w-full object-cover object-top md:object-right-top"
              />
            </picture>
          </div>

          {/* Directional cinematic scrim keeping right portrait vivid & left typography razor-sharp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
            style={{
              background:
                "linear-gradient(96deg, rgba(10,12,20,0.92) 0%, rgba(10,12,20,0.76) 44%, rgba(10,12,20,0.22) 72%, rgba(10,12,20,0.36) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,12,20,0.52) 0%, rgba(10,12,20,0.06) 28%, rgba(10,12,20,0.42) 68%, rgba(17,18,22,1) 100%)",
            }}
          />

          {/* Overlaid Full-Bleed Editorial Content */}
          <div className="page-gutter relative z-[10] flex min-h-[92svh] flex-col justify-between pb-12 pt-10 md:pb-16 md:pt-14">
            <div className="max-w-2xl">
              <p
                className="l7-dossier-reveal eyebrow mb-4 text-[var(--color-red-bright)]"
                style={{ "--stagger-ms": "0ms" } as React.CSSProperties}
              >
                07 · DOSSIER · {DOSSIER_IDENTITY.fullName.toUpperCase()} (
                {DOSSIER_IDENTITY.alias}) · CASABLANCA (REMOTE OK)
              </p>

              <h2
                className="display text-[var(--color-cotton)] drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
                style={{
                  fontSize: "clamp(54px, calc(10.5 * var(--vu)), 162px)",
                }}
              >
                <span className="l7-dossier-mask block">
                  <span className="l7-dossier-line">PARCOURS</span>
                </span>
                <span className="l7-dossier-mask block">
                  <span
                    className="l7-dossier-line text-[var(--color-red-pantone)]"
                    style={{ transitionDelay: "120ms" }}
                  >
                    &amp; PALMARÈS
                  </span>
                </span>
              </h2>

              <p
                className="l7-dossier-reveal mt-6 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--color-cotton)]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] md:text-[17px]"
                style={{ "--stagger-ms": "210ms" } as React.CSSProperties}
              >
                {DOSSIER_IDENTITY.headline}
              </p>

              {/* Direct Contact + Chapter Jump Pills */}
              <div
                className="l7-dossier-reveal mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] tracking-[0.08em] text-[var(--color-cotton)]/85"
                style={{ "--stagger-ms": "280ms" } as React.CSSProperties}
              >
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

              <div
                className="l7-dossier-reveal mt-7 flex flex-wrap gap-2"
                style={{ "--stagger-ms": "340ms" } as React.CSSProperties}
              >
                {CHAPTER_NAV.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.id)}
                    className="group/ch inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-black/35 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md transition-all hover:border-[var(--color-red-pantone)] hover:bg-[var(--color-red-pantone)]"
                  >
                    <span className="text-[var(--color-red-bright)] transition-colors group-hover/ch:text-[var(--color-cotton)]">
                      {ch.code}
                    </span>
                    <span>{ch.label}</span>
                    <span aria-hidden="true">↓</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Full-Width Frosted KPI Ledger */}
            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {DOSSIER_KPIS.map((kpi, idx) => (
                <div
                  key={kpi.label}
                  className={`l7-dossier-reveal l7-dossier-glass flex flex-col justify-between rounded-xl p-4 md:p-5 ${
                    idx === DOSSIER_KPIS.length - 1
                      ? "col-span-2 sm:col-span-1"
                      : ""
                  }`}
                  style={
                    {
                      "--stagger-ms": `${240 + idx * 70}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span className="display numeric text-[clamp(28px,3vw,44px)] leading-none text-[var(--color-cotton)]">
                    {kpi.value}
                  </span>
                  <div className="mt-3">
                    <p className="eyebrow text-[10px] text-[var(--color-red-bright)]">
                      {kpi.label}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-snug text-white/70">
                      {kpi.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* EXPÉRIENCES PROFESSIONNELLES LEDGER (Seamless obsidian continuation) */}
        <div
          id="dossier-experience"
          ref={expRef}
          data-inview={expInView}
          className="page-gutter relative z-[10] mt-10 md:mt-14"
        >
          <div className="mb-6 flex flex-col justify-between gap-2 border-b border-white/15 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-[var(--color-red-pantone)]">
                07.A · EXPÉRIENCE TERRAIN &amp; DIRECTION
              </p>
              <h3 className="display mt-1.5 text-[clamp(30px,4vw,54px)] leading-none text-[var(--color-cotton)]">
                EXPÉRIENCES PROFESSIONNELLES
              </h3>
            </div>
            <span className="eyebrow numeric text-white/50">
              04 RÔLES · 2023 – 2027 · « {DOSSIER_IDENTITY.manifesto} »
            </span>
          </div>

          <div className="divide-y divide-white/10">
            {PROFESSIONAL_EXPERIENCE.map((exp, idx) => (
              <article
                key={exp.id}
                onMouseEnter={() => foley.playHoverTick()}
                className="l7-dossier-reveal l7-dossier-row grid gap-4 rounded-xl px-4 py-7 hover:bg-white/[0.03] md:grid-cols-12 md:gap-8 md:px-6"
                style={
                  {
                    "--stagger-ms": `${idx * 85}ms`,
                  } as React.CSSProperties
                }
              >
                <div className="flex flex-col gap-1.5 md:col-span-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="eyebrow numeric text-[var(--color-red-pantone)]">
                      {exp.index}
                    </span>
                    <span className="eyebrow numeric text-white/60">
                      {exp.period}
                    </span>
                    {exp.current && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-red-pantone)] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--color-cotton)]">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-cotton)]" />
                        EN COURS
                      </span>
                    )}
                  </div>
                  <p className="heading-sm mt-1 text-[var(--color-cotton)]">
                    {exp.organization}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h4 className="text-[17px] font-bold leading-snug text-[var(--color-cotton)] md:text-[19px]">
                    {exp.role}
                  </h4>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-white/75">
                    {exp.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {exp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white/85"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SLIDE 02 — FULL-BLEED ON-STAGE SPOTLIGHT: PALMARÈS & DISTINCTIONS
          ================================================================ */}
      <section
        id="dossier-palmares"
        ref={(el) => {
          slideRefs.current[1] = el;
        }}
        data-inview={inViewSlides[1]}
        className="l7-dossier-slide l7-dossier-slide--angled-alt min-h-[100svh] pb-28 md:pb-36"
      >
        {/* Full-Bleed Background Plate 02 (Stage Victory Spotlight) */}
        <div
          ref={(el) => {
            bgRefs.current[1] = el;
          }}
          aria-hidden="true"
          className="l7-dossier-bg"
        >
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet="/images/dossier/slide-02-palmares-mobile.webp"
            />
            <img
              src="/images/dossier/slide-02-palmares-desktop.webp"
              alt=""
              className="h-full w-full object-cover object-top md:object-center"
            />
          </picture>
        </div>

        {/* Protective editorial scrim letting full 16:9 arena spotlight shine while ledger stays razor-sharp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              "linear-gradient(96deg, rgba(10,10,13,0.88) 0%, rgba(10,10,13,0.68) 48%, rgba(10,10,13,0.34) 76%, rgba(10,10,13,0.62) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,10,13,0.68) 0%, rgba(10,10,13,0.12) 25%, rgba(10,10,13,0.35) 75%, rgba(10,10,13,0.94) 100%)",
          }}
        />

        <div className="page-gutter relative z-[10]">
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <p
                className="l7-dossier-reveal eyebrow text-[var(--color-red-bright)]"
                style={{ "--stagger-ms": "0ms" } as React.CSSProperties}
              >
                08 · DISTINCTIONS · HACKATHONS · EXCELLENCE ACADÉMIQUE
              </p>
              <h2
                className="display mt-2 text-[var(--color-cotton)] drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
                style={{
                  fontSize: "clamp(48px, calc(9.2 * var(--vu)), 146px)",
                }}
              >
                <span className="l7-dossier-mask block">
                  <span className="l7-dossier-line">PALMARÈS</span>
                </span>
                <span className="l7-dossier-mask block">
                  <span
                    className="l7-dossier-line text-[var(--color-red-pantone)]"
                    style={{ transitionDelay: "120ms" }}
                  >
                    &amp; PRIX 2024–26
                  </span>
                </span>
              </h2>
            </div>

            <span
              className="l7-dossier-reveal eyebrow numeric text-white/65"
              style={{ "--stagger-ms": "180ms" } as React.CSSProperties}
            >
              3× 1ER PRIX 2026 · 09 MAJEURS · 06 SÉLECTIONS
            </span>
          </div>

          {/* 9 Major Awards Ledger overlaid cleanly over left-70% so Stage Spotlight shines on right */}
          <div className="mt-6 max-w-4xl divide-y divide-white/12">
            {PALMARES_MAJOR.map((award, idx) => (
              <div
                key={award.id}
                onMouseEnter={() => foley.playHoverTick()}
                className="l7-dossier-reveal l7-dossier-row grid items-center gap-3 rounded-lg px-4 py-4 hover:bg-white/[0.06] sm:grid-cols-12"
                style={
                  {
                    "--stagger-ms": `${120 + idx * 55}ms`,
                  } as React.CSSProperties
                }
              >
                <div className="sm:col-span-3">
                  <span
                    className={`inline-block rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      award.tier === "red"
                        ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)] shadow-[0_0_24px_rgba(217,38,38,0.4)]"
                        : award.tier === "gold"
                        ? "border border-[var(--color-gold-micro)]/70 bg-[var(--color-gold-micro)]/18 text-[var(--color-gold-micro)]"
                        : "border border-white/25 bg-black/40 text-white/85"
                    }`}
                  >
                    {award.rank}
                  </span>
                </div>

                <div className="sm:col-span-6">
                  <p className="text-[15.5px] font-semibold leading-snug text-[var(--color-cotton)]">
                    {award.title}
                  </p>
                  {award.project && (
                    <p className="mt-0.5 font-mono text-[11px] tracking-[0.06em] text-[var(--color-taupe)]">
                      Projet : {award.project}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-3 sm:text-right">
                  <span className="eyebrow numeric text-[11px] text-white/65">
                    {award.period}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* 6 Additional Selections & Hackathons */}
          <div
            className="l7-dossier-reveal mt-8 max-w-4xl border-t border-white/15 pt-6"
            style={{ "--stagger-ms": "620ms" } as React.CSSProperties}
          >
            <p className="eyebrow mb-3 text-[10px] text-white/55">
              ÉGALEMENT SÉLECTIONNÉ &amp; FINALISTE
            </p>
            <div className="flex flex-wrap gap-2">
              {PALMARES_ADDITIONAL.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/85 backdrop-blur-md"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SLIDE 03 — FULL-BLEED STUDIO CHIAROSCURO: FORMATIONS, LAB & STACK
          ================================================================ */}
      <section
        id="dossier-craft"
        ref={(el) => {
          slideRefs.current[2] = el;
        }}
        data-inview={inViewSlides[2]}
        className="l7-dossier-slide l7-dossier-slide--angled-top pb-28 md:pb-36"
      >
        {/* Full-Bleed Background Plate 03 (Chiaroscuro Studio Portrait) */}
        <div
          ref={(el) => {
            bgRefs.current[2] = el;
          }}
          aria-hidden="true"
          className="l7-dossier-bg"
        >
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet="/images/dossier/slide-03-craft-mobile.webp"
            />
            <img
              src="/images/dossier/slide-03-craft-desktop.webp"
              alt=""
              className="h-full w-full object-cover object-top md:object-right-top"
            />
          </picture>
        </div>

        {/* Protective editorial scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              "linear-gradient(95deg, rgba(10,11,15,0.92) 0%, rgba(10,11,15,0.82) 55%, rgba(10,11,15,0.34) 82%, rgba(10,11,15,0.56) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,11,15,0.62) 0%, rgba(10,11,15,0.16) 24%, rgba(10,11,15,0.45) 78%, rgba(10,10,13,0.98) 100%)",
          }}
        />

        <div className="page-gutter relative z-[10]">
          {/* Slide 03 Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <p
                className="l7-dossier-reveal eyebrow text-[var(--color-red-bright)]"
                style={{ "--stagger-ms": "0ms" } as React.CSSProperties}
              >
                09 · ACADÉMIE · MASTERCLASSES · R&amp;D IA · OUTILS
              </p>
              <h2
                className="display mt-2 text-[var(--color-cotton)] drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
                style={{
                  fontSize: "clamp(44px, calc(8.4 * var(--vu)), 134px)",
                }}
              >
                <span className="l7-dossier-mask block">
                  <span className="l7-dossier-line">FORMATIONS,</span>
                </span>
                <span className="l7-dossier-mask block">
                  <span
                    className="l7-dossier-line text-[var(--color-red-pantone)]"
                    style={{ transitionDelay: "120ms" }}
                  >
                    LAB &amp; STACK
                  </span>
                </span>
              </h2>
            </div>

            <span
              className="l7-dossier-reveal eyebrow numeric text-white/55"
              style={{ "--stagger-ms": "180ms" } as React.CSSProperties}
            >
              CCA L&apos;UZINE · FSBM · WORKSHOPS · PIPELINE IA
            </span>
          </div>

          {/* Formations & Workshops (3 Frosted Glass Cards) */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {EDUCATION_AND_WORKSHOPS.map((edu, idx) => (
              <article
                key={edu.id}
                onMouseEnter={() => foley.playHoverTick()}
                className="l7-dossier-reveal l7-dossier-glass flex flex-col justify-between rounded-xl p-6"
                style={
                  {
                    "--stagger-ms": `${120 + idx * 80}ms`,
                  } as React.CSSProperties
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow numeric text-[var(--color-red-bright)]">
                      {edu.index}
                    </span>
                    <span className="eyebrow numeric text-[10px] text-white/55">
                      {edu.period}
                    </span>
                  </div>
                  <h3 className="heading-sm mt-4 text-[var(--color-cotton)]">
                    {edu.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-white/75">
                    {edu.institution}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
                  {edu.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Lab Full-Stack & R&D IA + Stack Technique & Langues */}
          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="mb-5 flex items-baseline justify-between border-b border-white/15 pb-3">
                <h3 className="display text-[clamp(24px,2.6vw,36px)] leading-none text-[var(--color-cotton)]">
                  LAB FULL-STACK &amp; R&amp;D IA
                </h3>
                <span className="eyebrow numeric text-white/50">
                  06 PROJETS
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {RD_AND_FEATURED_LAB.map((item, idx) => (
                  <article
                    key={item.id}
                    onMouseEnter={() => foley.playHoverTick()}
                    className="l7-dossier-reveal l7-dossier-glass rounded-xl p-4"
                    style={
                      {
                        "--stagger-ms": `${220 + idx * 55}ms`,
                      } as React.CSSProperties
                    }
                  >
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--color-red-bright)]">
                      {item.badge}
                    </span>
                    <h4 className="mt-1.5 text-[15px] font-bold text-[var(--color-cotton)]">
                      {item.name}
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">
                      {item.summary}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-8 lg:col-span-6">
              <div>
                <div className="mb-5 flex items-baseline justify-between border-b border-white/15 pb-3">
                  <h3 className="display text-[clamp(24px,2.6vw,36px)] leading-none text-[var(--color-cotton)]">
                    STACK, 3D &amp; PIPELINE IA
                  </h3>
                  <span className="eyebrow numeric text-white/50">
                    OUTILS DE PRODUCTION
                  </span>
                </div>

                <div className="space-y-5">
                  {STACK_GROUPS.map((group, idx) => (
                    <div
                      key={group.id}
                      className="l7-dossier-reveal"
                      style={
                        {
                          "--stagger-ms": `${260 + idx * 80}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <p className="eyebrow mb-2.5 text-[10px] text-[var(--color-red-bright)]">
                        {group.label}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((tool) => (
                          <span
                            key={tool}
                            className="rounded-full border border-white/20 bg-black/45 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--color-cotton)] backdrop-blur-md transition-colors hover:border-[var(--color-red-pantone)] hover:bg-[var(--color-red-pantone)]/20"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="l7-dossier-reveal l7-dossier-glass rounded-xl p-5"
                style={{ "--stagger-ms": "460ms" } as React.CSSProperties}
              >
                <p className="eyebrow mb-3.5 text-[10px] text-[var(--color-red-bright)]">
                  LANGUES
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {LANGUAGES_LIST.map((lang) => (
                    <div
                      key={lang.language}
                      className="border-l-2 border-[var(--color-red-pantone)] pl-3"
                    >
                      <p className="text-[14px] font-bold text-[var(--color-cotton)]">
                        {lang.language}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/65">
                        {lang.level}
                      </p>
                      <p className="mt-0.5 text-[12px] text-white/60">
                        {lang.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
