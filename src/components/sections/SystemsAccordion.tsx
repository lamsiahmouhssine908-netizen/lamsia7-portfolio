"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  DIGITAL_SYSTEMS,
  type DigitalSystemItem,
} from "@/data/systemsAndCulture";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { SmartVideo } from "@/components/ui/SmartVideo";
import { SlantedClose } from "@/components/brand/BrandMarks";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";

export function SystemsAccordion() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSystem, setSelectedSystem] =
    useState<DigitalSystemItem | null>(null);
  const [mediaErrors, setMediaErrors] = useState<Record<string, boolean>>({});

  const activeItem = DIGITAL_SYSTEMS[activeIndex];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
          setDocumentTheme("tech-light");
        }
      },
      { threshold: [0.35, 0.6] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedSystem) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedSystem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedSystem]);

  return (
    <>
      <section
        id="systems"
        ref={sectionRef}
        data-section="systems"
        className="l7-systems-section page-gutter flex flex-col justify-between gap-6 pb-12 pt-24 md:pb-12 md:pt-28"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-2.5 text-[var(--color-red-pantone)]">
              05 · DIGITAL PRODUCTS, 3D &amp; AI ENGINEERING
            </p>
            <h2
              className="display text-[var(--color-obsidian)]"
              style={{
                fontSize: "clamp(40px, calc(7.6 * var(--vu)), 120px)",
              }}
            >
              SYSTEMS THAT{" "}
              <span className="text-[var(--color-red-pantone)]">SCALE</span>
            </h2>
          </div>

          <p className="eyebrow hidden pb-2 text-[var(--color-taupe-deep)] md:block">
            HOVER TILE TO EXPAND · CLICK TO INSPECT
          </p>
        </div>

        <div
          className="flex flex-col gap-3 md:h-[clamp(230px,calc(22*var(--vu)),320px)] md:flex-row md:gap-2"
          role="list"
          aria-label="Digital products and systems"
        >
          {DIGITAL_SYSTEMS.map((sys, idx) => {
            const isActive = idx === activeIndex;
            const hasErr = mediaErrors[sys.id];

            return (
              <button
                key={sys.id}
                type="button"
                role="listitem"
                data-foundation-tile
                data-active={isActive}
                data-cursor="EXPLORE"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setSelectedSystem(sys)}
                className="l7-accordion-tile group/tile relative h-[220px] w-full cursor-pointer text-left md:h-full md:w-auto"
              >
                <div className="l7-accordion-media">
                  {!hasErr ? (
                    sys.mediaType === "video" ? (
                      <SmartVideo
                        src={sys.mediaSrc}
                        poster={sys.posterSrc}
                        active={isActive}
                        onError={() =>
                          setMediaErrors((prev) => ({ ...prev, [sys.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={sys.mediaSrc}
                        alt={sys.name}
                        onError={() =>
                          setMediaErrors((prev) => ({ ...prev, [sys.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1d1e25] via-[#111216] to-[#2c0909] p-8 text-[var(--color-cotton)]">
                      <div className="flex items-center justify-between">
                        <span className="eyebrow text-[var(--color-red-pantone)]">
                          {sys.index} · {sys.status}
                        </span>
                        <span className="eyebrow numeric text-white/45">
                          {sys.year}
                        </span>
                      </div>
                      <div className="my-auto">
                        <p className="display text-5xl leading-[0.88] md:text-6xl">
                          {sys.name}
                        </p>
                        <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-white/60">
                          {sys.tagline}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {sys.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white/75"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between text-[var(--color-cotton)]">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-red-pantone)]">
                      {sys.index}
                    </span>
                    <p
                      className={`display text-2xl leading-none transition-opacity duration-300 md:text-3xl ${
                        isActive ? "opacity-100" : "opacity-85 md:opacity-0"
                      }`}
                    >
                      {sys.name}
                    </p>
                  </div>
                  <span
                    className={`hidden rounded-full bg-[var(--color-cotton)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--color-obsidian)] transition-opacity duration-300 md:inline-block ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    {sys.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col items-start justify-between gap-5 border-t border-[var(--color-obsidian)]/15 pt-5 md:flex-row md:items-center md:gap-8 md:pr-16">
          <div className="max-w-[290px] shrink-0">
            <p className="eyebrow text-[var(--color-red-pantone)]">
              {activeItem.index} / 05 · {activeItem.year}
            </p>
            <h3 className="heading-sm mt-1.5 text-[var(--color-obsidian)]">
              {activeItem.name}
            </h3>
          </div>

          <p className="max-w-lg text-[14.5px] leading-[1.55] text-[var(--color-obsidian)]/85">
            {activeItem.description}
          </p>

          <div className="shrink-0">
            <RisingDomePill
              variant="obsidian"
              cursorLabel="EXPLORE"
              onClick={() => setSelectedSystem(activeItem)}
            >
              INSPECT SYSTEM
            </RisingDomePill>
          </div>
        </div>
      </section>

      {selectedSystem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSystem.name}
          onClick={() => setSelectedSystem(null)}
          className="fixed inset-0 z-[98] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90svh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[var(--color-obsidian)] text-[var(--color-cotton)] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[var(--color-obsidian)]/95 px-6 py-4 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-[var(--color-red-pantone)]">
                  {selectedSystem.index} · {selectedSystem.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSystem(null)}
                aria-label="Close system modal"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 hover:border-[var(--color-red-pantone)]"
              >
                <SlantedClose className="h-3 w-auto" />
              </button>
            </div>

            <div className="p-5 md:p-6">
              <h3 className="display text-[clamp(28px,3.6vw,46px)] leading-[0.94]">
                {selectedSystem.name}
              </h3>
              <p className="eyebrow mt-2 text-[var(--color-taupe)]">
                {selectedSystem.tagline}
              </p>

              <div className="mt-4 aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#181920]">
                {selectedSystem.mediaType === "video" ? (
                  <video
                    src={selectedSystem.mediaSrc}
                    poster={selectedSystem.posterSrc}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={selectedSystem.mediaSrc}
                    alt={selectedSystem.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <p className="mt-6 text-[15px] leading-relaxed text-white/80">
                {selectedSystem.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex flex-wrap gap-2">
                  {selectedSystem.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-4">
                  {selectedSystem.href && (
                    <a
                      href={selectedSystem.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-red-pantone)] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-cotton)] transition-transform hover:scale-105"
                    >
                      <span>LAUNCH LIVE APP</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <span className="eyebrow numeric text-white/45">
                    EDITION {selectedSystem.year}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
