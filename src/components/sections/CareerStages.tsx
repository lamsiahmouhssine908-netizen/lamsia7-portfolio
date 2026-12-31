"use client";

import React, { useEffect, useRef } from "react";
import {
  DOSSIER_IDENTITY,
  EDUCATION_AND_WORKSHOPS,
  LANGUAGES_LIST,
  RD_AND_FEATURED_LAB,
  STACK_GROUPS,
} from "@/data/dossier";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { ExperienceChecklistStage } from "./ExperienceChecklistStage";
import { AwardsOpalStage } from "./AwardsOpalStage";

export function ExperienceStage() {
  return <ExperienceChecklistStage />;
}

export function AwardsStage() {
  return <AwardsOpalStage />;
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
