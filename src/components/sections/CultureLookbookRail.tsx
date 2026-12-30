"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CULTURE_ARCHIVE,
  type CultureArchiveItem,
} from "@/data/systemsAndCulture";
import { usePointerDrag } from "@/hooks/usePointerDrag";
import { SmartVideo } from "@/components/ui/SmartVideo";
import { SlantedClose } from "@/components/brand/BrandMarks";
import { LightboxContactSheet } from "./LightboxContactSheet";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { foley } from "@/lib/foleyAudio";

type ViewMode = "rail" | "lightbox";

export function CultureLookbookRail() {
  const sectionRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("rail");
  const [titleVisible, setTitleVisible] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<CultureArchiveItem | null>(
    null
  );
  const [mediaErrors, setMediaErrors] = useState<Record<string, boolean>>({});

  const { trackRef, isDragging, setPaused, wasClick, bind } = usePointerDrag({
    autoSpeed: 0.42,
    friction: 0.93,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTitleVisible(true);
          setDocumentTheme("tone-light");
        }
      },
      { threshold: 0.08 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!lightboxItem) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxItem]);

  const markMediaError = (id: string) => {
    setMediaErrors((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const switchMode = (next: ViewMode) => {
    if (next === viewMode) return;
    foley.playMechanicalTick(next === "lightbox" ? 1.12 : 0.92);
    setViewMode(next);
  };

  const itemsLoop = [...CULTURE_ARCHIVE, ...CULTURE_ARCHIVE];

  return (
    <>
      <section
        id="culture"
        ref={sectionRef}
        data-section="culture"
        className="l7-culture-section flex flex-col justify-center pb-24 pt-28 md:pb-28 md:pt-36"
      >
        <div className="page-gutter relative z-[5] text-center">
          <p className="eyebrow mb-4 text-[var(--color-red-pantone)]">
            06 · WORKSHOPS, MOTION &amp; PRINT ARCHIVE
          </p>
          <h2
            data-visible={titleVisible}
            className="l7-culture-title display select-none text-[var(--color-obsidian)]"
          >
            <span className="block">THINK BEFORE YOU DESIGN</span>
            <span className="block text-[var(--color-red-deep)]">
              MAKE EVERY FRAME COUNT
            </span>
          </h2>

          <div className="mt-8 inline-flex items-center whitespace-nowrap rounded-full border border-[var(--color-obsidian)]/15 bg-[var(--color-sand)]/75 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => switchMode("rail")}
              className={`cursor-pointer rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-all sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.12em] ${
                viewMode === "rail"
                  ? "bg-[var(--color-obsidian)] text-[var(--color-cotton)] shadow-sm"
                  : "text-[var(--color-obsidian)]/65 hover:text-[var(--color-obsidian)]"
              }`}
            >
              LOOKBOOK RAIL
            </button>
            <button
              type="button"
              onClick={() => switchMode("lightbox")}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-all sm:gap-2 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.12em] ${
                viewMode === "lightbox"
                  ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)] shadow-sm"
                  : "text-[var(--color-obsidian)]/65 hover:text-[var(--color-obsidian)]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              <span>35MM LIGHTBOX</span>
            </button>
          </div>
        </div>

        {viewMode === "rail" ? (
          <>
            <div
              {...bind}
              data-cursor="DRAG"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className={`relative z-[10] mt-10 overflow-hidden py-10 md:mt-12 md:py-12 ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
              <div
                ref={trackRef}
                className="flex w-max items-center gap-[22px] md:gap-[clamp(28px,3vw,58px)]"
                style={{ willChange: "transform" }}
              >
                {itemsLoop.map((item, idx) => {
                  const hasErr = mediaErrors[item.id];
                  return (
                    <div
                      key={`${item.id}-${idx}`}
                      className="l7-velocity-skew-subtle shrink-0"
                    >
                      <article
                        onClick={() => {
                          if (wasClick()) {
                            foley.playCameraShutter();
                            setLightboxItem(item);
                          }
                        }}
                        className="l7-lookbook-card group/card relative overflow-hidden"
                        style={{
                          width: "clamp(230px, 21vw, 310px)",
                          height: `${item.heightPx}px`,
                          transform: `rotate(${item.tiltDeg}deg)`,
                        }}
                      >
                        {!hasErr ? (
                          item.mediaType === "video" ? (
                            <SmartVideo
                              src={item.src}
                              poster={item.posterSrc}
                              active
                              draggable={false}
                              onError={() => markMediaError(item.id)}
                              className="h-full w-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                            />
                          ) : (
                            <img
                              src={item.src}
                              alt={item.title}
                              draggable={false}
                              onError={() => markMediaError(item.id)}
                              className="h-full w-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                            />
                          )
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1d1e24] via-[#121318] to-[#2e0909] p-6 text-[var(--color-cotton)]">
                            <span className="eyebrow text-[var(--color-red-pantone)]">
                              {item.category}
                            </span>
                            <p className="display text-4xl leading-[0.94]">
                              {item.title}
                            </p>
                            <div className="flex items-center justify-between border-t border-white/10 pt-3">
                              <span className="eyebrow text-white/50">
                                LAMSIA7
                              </span>
                              <span className="eyebrow numeric text-white/60">
                                {item.year}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 text-[var(--color-cotton)] opacity-0 transition-all duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100">
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-red-pantone)]">
                            {item.category} · {item.year}
                          </p>
                          <p className="heading-xs mt-1 text-sm font-bold">
                            {item.title}
                          </p>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="page-gutter flex flex-col gap-2 pt-4 text-[var(--color-taupe-deep)] sm:flex-row sm:items-center sm:justify-between">
              <span className="eyebrow">
                CTRLART-FSBM · UH2C · UM6P EXPLORER
              </span>
              <span className="eyebrow">
                DRAG HORIZONTALLY · OR SWITCH TO 35MM LIGHTBOX
              </span>
            </div>
          </>
        ) : (
          <LightboxContactSheet
            items={CULTURE_ARCHIVE}
            mediaErrors={mediaErrors}
            onMediaError={markMediaError}
            onSelectItem={(item) => setLightboxItem(item)}
          />
        )}
      </section>

      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-[98] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-white/15 bg-[var(--color-obsidian)] text-[var(--color-cotton)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="eyebrow text-[var(--color-red-pantone)]">
                  {lightboxItem.category} · {lightboxItem.year}
                </p>
                <p className="heading-sm">{lightboxItem.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close archive preview"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 hover:border-[var(--color-red-pantone)]"
              >
                <SlantedClose className="h-3 w-auto" />
              </button>
            </div>
            <div className="max-h-[72vh] overflow-hidden bg-black">
              {lightboxItem.mediaType === "video" ? (
                <video
                  src={lightboxItem.src}
                  controls
                  autoPlay
                  playsInline
                  className="mx-auto max-h-[72vh] w-auto object-contain"
                />
              ) : (
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.title}
                  className="mx-auto max-h-[72vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
