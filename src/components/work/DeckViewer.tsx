"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { DeckSlide } from "@/data/campaigns";
import { useTouchSwipe } from "@/hooks/useTouchSwipe";
import { foley } from "@/lib/foleyAudio";

interface DeckViewerProps {
  brand: string;
  slides: DeckSlide[];
}

export function DeckViewer({ brand, slides }: DeckViewerProps) {
  const [index, setIndex] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [fullscreen, setFullscreen] = useState(false);

  const current = slides[index];

  const goTo = useCallback(
    (nextIdx: number) => {
      const wrapped = (nextIdx + slides.length) % slides.length;
      setIndex(wrapped);
      foley.playMechanicalTick(1.05);
    },
    [slides.length]
  );

  const deckSwipe = useTouchSwipe({
    onSwipeLeft: () => goTo(index + 1),
    onSwipeRight: () => goTo(index - 1),
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "ArrowLeft") goTo(index - 1);
      else if (e.key === "Escape" && fullscreen) setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, fullscreen, goTo]);

  useEffect(() => {
    if (!fullscreen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  if (!slides.length) return null;

  const hasErr = imgErrors[current.id];
  const totalStr = String(slides.length).padStart(2, "0");

  const stageMarkup = (
    <div className={`flex flex-col ${fullscreen ? "h-full w-full" : "gap-5"}`}>
      {/* TOP CONTROL STRIP */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 ${
          fullscreen
            ? "border-b border-white/10 bg-[#09090d]/95 px-6 py-4 md:px-10"
            : "page-gutter"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="eyebrow text-[var(--color-red-pantone)]">
            DECK VIEWER · {current.label}
          </span>
          <span className="eyebrow numeric text-white/50">
            SLIDE {current.number} / {totalStr}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 font-mono text-xs text-[var(--color-cotton)] transition-colors hover:border-[var(--color-red-pantone)] hover:text-[var(--color-red-pantone)]"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 font-mono text-xs text-[var(--color-cotton)] transition-colors hover:border-[var(--color-red-pantone)] hover:text-[var(--color-red-pantone)]"
          >
            →
          </button>
          <button
            type="button"
            onClick={() => {
              foley.playMechanicalTick(0.95);
              setFullscreen((f) => !f);
            }}
            className="ml-1 cursor-pointer rounded-full border border-white/20 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/85 transition-colors hover:border-[var(--color-red-pantone)] hover:text-[var(--color-cotton)]"
          >
            {fullscreen ? "EXIT FULLSCREEN" : "FULLSCREEN ⤢"}
          </button>
        </div>
      </div>

      {/* FULL-BLEED VISUAL SLIDE COMPOSITION WITH OVERLAID EDITORIAL TEXT */}
      <div
        key={current.id}
        {...deckSwipe}
        onClick={() => goTo(index + 1)}
        data-cursor="NEXT"
        className={`l7-deck-slide-enter relative flex w-full cursor-pointer flex-col justify-between overflow-hidden border-y border-white/12 bg-[#0c0d11] ${
          fullscreen
            ? "min-h-[70svh] flex-1"
            : "min-h-[380px] sm:aspect-video md:min-h-[540px]"
        }`}
      >
        {/* 100% EDGE-TO-EDGE FULL-BLEED MEDIA */}
        {!hasErr ? (
          <img
            src={current.imageSrc}
            alt={`${brand} — ${current.headline}`}
            onError={() =>
              setImgErrors((prev) => ({ ...prev, [current.id]: true }))
            }
            className="absolute inset-0 h-full w-full object-contain object-top sm:object-cover sm:object-center"
          />
        ) : (
          <div className="absolute inset-0 h-full w-full bg-gradient-to-br from-[#1f2029] via-[#111216] to-[#320909]" />
        )}

        {/* SUBTLE EDITORIAL BOTTOM SCRIM */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(12,13,17,0.52) 0%, rgba(12,13,17,0.04) 22%, rgba(12,13,17,0.08) 54%, rgba(12,13,17,0.92) 88%, rgba(12,13,17,0.98) 100%)",
          }}
        />

        {/* TOP OVERLAY META */}
        <div className="page-gutter relative z-10 hidden items-center justify-between pt-4 sm:flex md:pt-7">
          <span className="rounded-full border border-white/20 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-cotton)] backdrop-blur-md">
            {brand} · {current.label}
          </span>
          <span className="eyebrow numeric rounded-full bg-black/55 px-2.5 py-1 text-[var(--color-cotton)]/90 backdrop-blur-md">
            {current.number} / {totalStr}
          </span>
        </div>

        {/* BOTTOM OVERLAID EDITORIAL HEADLINE & CAPTION */}
        <div className="page-gutter relative z-10 mt-auto flex flex-col justify-between gap-3 pb-5 pt-28 sm:pt-20 md:flex-row md:items-end md:pb-8">
          <div className="max-w-2xl">
            <p className="eyebrow mb-1.5 text-[var(--color-red-bright)] drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
              SLIDE {current.number} · {current.label}
            </p>
            <h3 className="display display-sm text-[var(--color-cotton)] drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)] md:text-[52px]">
              {current.headline}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-cotton)]/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] md:text-[15px]">
              {current.caption}
            </p>
          </div>

          <span className="eyebrow hidden shrink-0 text-[var(--color-cotton)]/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] md:inline">
            CLICK OR → TO ADVANCE
          </span>
        </div>
      </div>

      {/* SLIDE SELECTOR STRIP */}
      <div
        className={`flex items-center justify-between gap-4 ${
          fullscreen
            ? "border-t border-white/10 bg-[#09090d]/95 px-6 py-4 md:px-10"
            : "page-gutter pt-1"
        }`}
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {slides.map((slide, i) => {
            const active = i === index;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(i)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-all ${
                  active
                    ? "border-[var(--color-red-pantone)] bg-[var(--color-red-pantone)]/20 text-[var(--color-cotton)]"
                    : "border-white/15 bg-white/[0.03] text-white/60 hover:border-white/35 hover:text-white/90"
                }`}
              >
                <span className="numeric">{slide.number}</span>
                <span className="hidden sm:inline">{slide.label}</span>
              </button>
            );
          })}
        </div>

        <span className="eyebrow numeric hidden shrink-0 text-white/45 md:inline">
          SWIPE OR USE ← → KEYS
        </span>
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${brand} Deck Fullscreen`}
        className="fixed inset-0 z-[105] flex flex-col bg-[#09090d]"
      >
        {stageMarkup}
      </div>
    );
  }

  return stageMarkup;
}
