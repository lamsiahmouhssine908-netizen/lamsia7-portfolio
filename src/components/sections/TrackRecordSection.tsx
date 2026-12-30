"use client";

import React, { useEffect, useRef, useState } from "react";
import { TRACK_RECORD_MOMENTS } from "@/data/trackRecord";
import { CollectibleVideoCard } from "./CollectibleVideoCard";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";

const TIMECODE_TICKS = [
  "00:00",
  "00:01",
  "00:02",
  "00:03",
  "00:04",
  "00:05",
  "00:06",
  "00:07",
  "00:08",
  "00:09",
  "00:10",
  "00:12",
];

export function TrackRecordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const [openCardId, setOpenCardId] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenCardId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = openCardId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [openCardId]);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const section = sectionRef.current;
      const isMobile =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 900 &&
          window.matchMedia("(pointer: coarse)").matches);

      if (section) {
        const rect = section.getBoundingClientRect();

        if (
          rect.top <= window.innerHeight * 0.45 &&
          rect.bottom > window.innerHeight * 0.4
        ) {
          setDocumentTheme("tone-dark");
        }

        if (!isMobile) {
          const scrollable = Math.max(
            1,
            section.offsetHeight - window.innerHeight
          );
          const railProgress = Math.max(
            0,
            Math.min(1, -rect.top / scrollable)
          );

          if (railRef.current) {
            const maxShift = Math.max(
              0,
              railRef.current.scrollWidth - window.innerWidth + 140
            );
            railRef.current.style.transform = `translate3d(${-railProgress * maxShift}px, 0, 0)`;
          }

          if (rulerRef.current) {
            const rulerShift = railProgress * window.innerWidth * 1.45;
            rulerRef.current.style.transform = `translate3d(${-rulerShift}px, 0, 0)`;
          }
        } else {
          if (railRef.current) {
            railRef.current.style.transform = "none";
          }
        }
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="track-record"
      ref={sectionRef}
      data-section="track-record"
      className="l7-track-section"
    >
      <div className="l7-track-sticky relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[var(--color-obsidian)] py-20 md:py-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(140, 22, 22, 0.24) 0%, rgba(17, 18, 22, 0) 72%)",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] grid place-items-center px-6 text-center"
        >
          <h2
            className="display display-xl select-none bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(217,38,38,0.34) 0%, rgba(140,22,22,0.12) 100%)",
            }}
          >
            SELECTED REELS
          </h2>
        </div>

        <div
          ref={rulerRef}
          data-l7-timecode
          aria-hidden="true"
          className="l7-timecode-ruler l7-timecode-mask pointer-events-none absolute inset-y-0 left-0 z-[7] flex items-end pb-4"
          style={{ width: "260vw", willChange: "transform" }}
        >
          <div className="flex h-full w-full items-stretch">
            {TIMECODE_TICKS.map((tc) => (
              <div
                key={tc}
                className="relative flex h-full flex-1 flex-col justify-between border-l border-[rgba(248,247,243,0.08)] px-3 pb-4 pt-40"
              >
                <span className="eyebrow numeric text-[10px] text-[rgba(248,247,243,0.14)]">
                  {tc}
                </span>
                <div className="flex items-center gap-2">
                  <span className="h-[1px] w-4 bg-[var(--color-red-pantone)]/45" />
                  <span className="eyebrow numeric text-[10px] text-[rgba(248,247,243,0.22)]">
                    {tc}:24
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="page-gutter relative z-[16] mb-8 flex items-center justify-between md:pointer-events-none md:absolute md:inset-x-0 md:top-28 md:mb-0">
          <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--color-red-pantone)]">
            SELECTED REELS
          </span>
          <span className="hidden text-[12px] font-medium uppercase tracking-[0.14em] text-white/45 md:inline">
            Click card to play
          </span>
        </div>

        <div className="relative z-[15] flex items-center md:-mt-3">
          <div
            ref={railRef}
            className="flex flex-col items-center gap-12 px-6 md:flex-row md:items-center md:gap-[clamp(64px,10vw,160px)] md:pl-[28vw] md:pr-[18vw]"
            style={{ willChange: "transform" }}
          >
            {TRACK_RECORD_MOMENTS.map((moment) => (
              <CollectibleVideoCard
                key={moment.id}
                moment={moment}
                isOpen={openCardId === moment.id}
                onOpen={() => setOpenCardId(moment.id)}
                onClose={() => setOpenCardId(null)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
