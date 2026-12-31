"use client";

import React, { useEffect, useState } from "react";
import { HERO_EDITORIAL_FALLBACKS } from "@/data/trackRecord";
import {
  preloadMediaWithProgress,
  useExperience,
} from "@/components/providers/ExperienceProvider";

const MASCOT_URL = "/brand/mascot-sticker.png";
const MIN_DISPLAY_MS = 900;
const LOCKUP_HOLD_MS = 700;
const SAFETY_TIMEOUT_MS = 8500;

type PreloaderPhase = "loading" | "lockup" | "exiting";

export function Preloader() {
  const {
    markHeroRevealing,
    markLoaderDone,
    bumpCacheVersion,
    availableHeroVideos,
  } = useExperience();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<PreloaderPhase>("loading");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let mounted = true;
    let rafId = 0;
    let lockupTimer = 0;
    let revealTimer = 0;
    let finishTimer = 0;
    let startedLockup = false;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const minDisplay = reducedMotion ? 220 : MIN_DISPLAY_MS;
    const lockupDuration = reducedMotion ? 100 : LOCKUP_HOLD_MS;

    const controller = new AbortController();
    const startTime = performance.now();

    const buckets = {
      clip1: 0,
      mascot: 0,
      fonts: 0,
    };

    let targetProgress = 0;
    let smoothedProgress = 0;
    let timedOut = false;

    const computeTarget = () => {
      targetProgress = timedOut
        ? 100
        : Math.min(
            100,
            (buckets.clip1 * 0.7 +
              buckets.mascot * 0.12 +
              buckets.fonts * 0.18) *
              100
          );
    };

    const safetyTimer = window.setTimeout(() => {
      timedOut = true;
      computeTarget();
    }, SAFETY_TIMEOUT_MS);

    const primaryHeroAsset =
      availableHeroVideos[0] ?? HERO_EDITORIAL_FALLBACKS[0]?.src;

    if (primaryHeroAsset) {
      preloadMediaWithProgress(
        primaryHeroAsset,
        (ratio) => {
          if (!mounted) return;
          buckets.clip1 = ratio;
          computeTarget();
        },
        controller.signal
      ).then(() => {
        if (mounted) bumpCacheVersion();
      });
    } else {
      buckets.clip1 = 1;
      computeTarget();
    }

    preloadMediaWithProgress(
      MASCOT_URL,
      (ratio) => {
        if (!mounted) return;
        buckets.mascot = ratio;
        computeTarget();
      },
      controller.signal
    ).then(() => {
      if (mounted) bumpCacheVersion();
    });

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!mounted) return;
        buckets.fonts = 1;
        computeTarget();
      });
    } else {
      buckets.fonts = 1;
      computeTarget();
    }

    const preloadRemainingClips = async () => {
      const rest =
        availableHeroVideos.length > 0
          ? availableHeroVideos.slice(1)
          : HERO_EDITORIAL_FALLBACKS.slice(1).map((f) => f.src);
      for (const assetUrl of rest) {
        await preloadMediaWithProgress(assetUrl);
        if (mounted) bumpCacheVersion();
      }
    };

    const tick = (now: number) => {
      if (!mounted) return;

      const elapsed = now - startTime;
      const timeCap = Math.min(100, (elapsed / minDisplay) * 100);
      const desired = Math.min(targetProgress, timeCap);

      smoothedProgress += (desired - smoothedProgress) * 0.16;
      if (desired >= 100 && smoothedProgress > 99.2) {
        smoothedProgress = 100;
      }

      setProgress(Math.round(smoothedProgress));

      if (!startedLockup && smoothedProgress >= 100 && elapsed >= minDisplay) {
        startedLockup = true;
        window.clearTimeout(safetyTimer);
        setPhase("lockup");
        preloadRemainingClips();

        lockupTimer = window.setTimeout(() => {
          if (!mounted) return;
          setPhase("exiting");

          revealTimer = window.setTimeout(
            () => {
              if (mounted) markHeroRevealing();
            },
            reducedMotion ? 40 : 240
          );

          finishTimer = window.setTimeout(
            () => {
              if (!mounted) return;
              setDone(true);
              markLoaderDone();
            },
            reducedMotion ? 120 : 780
          );
        }, lockupDuration);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      mounted = false;
      controller.abort();
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(lockupTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
    };
  }, [markHeroRevealing, markLoaderDone, bumpCacheVersion, availableHeroVideos]);

  if (done) return null;

  const isLockup = phase !== "loading";
  const isExiting = phase === "exiting";
  const ratio = progress / 100;
  const clipY = 56 - ratio * 56;

  return (
    <div
      data-home-loader
      data-phase={phase}
      aria-hidden={isExiting}
      className={`fixed inset-0 z-[100] grid place-items-center overflow-hidden ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{ "--load-p": ratio.toFixed(4) } as React.CSSProperties}
    >
      {/* Dual Counter-Sliding RDZN Kinetic Blades */}
      <div className="l7-preloader-panel" data-exiting={isExiting} />
      <div className="l7-preloader-blade-bot" data-exiting={isExiting} />

      {/* Geometric Slash Shards (RDZN-inspired dynamic framing) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[4] overflow-hidden transition-opacity duration-300 ${
          isExiting ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="l7-rdzn-shard l7-rdzn-shard--a" />
        <span className="l7-rdzn-shard l7-rdzn-shard--b" />
        <span className="l7-rdzn-shard l7-rdzn-shard--red" />
      </div>

      {/* Center Mark + Lockup + Claude Vector Bounding Box */}
      <div
        className={`relative z-10 flex flex-col items-center gap-6 transition-[opacity,transform] duration-300 ${
          isExiting
            ? "scale-[1.06] -translate-y-3 opacity-0"
            : "scale-100 translate-y-0 opacity-100"
        }`}
      >
        <div
          className="l7-vector-box relative flex items-center justify-center px-5 py-3.5 md:px-9 md:py-5"
          data-active={isLockup}
        >
          {/* Vector Selection Frame Border + 4 Corner Anchor Handles */}
          <span aria-hidden="true" className="l7-vector-box__frame">
            <span className="l7-vector-handle -left-[4px] -top-[4px]" />
            <span className="l7-vector-handle -right-[4px] -top-[4px]" />
            <span className="l7-vector-handle -bottom-[4px] -left-[4px]" />
            <span className="l7-vector-handle -bottom-[4px] -right-[4px]" />
            <span className="l7-vector-tag">LAMSIA7 · ED.26</span>
          </span>

          {/* Pantone Red Slash Streak Behind Lockup */}
          <span
            aria-hidden="true"
            className="l7-rdzn-slash-streak"
            data-active={isLockup}
          />

          <div className="relative z-10 flex items-center">
            {/* L7 Geometric Monogram with Squash-and-Stretch on Lockup */}
            <svg
              viewBox="0 0 64 56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`h-14 w-auto shrink-0 md:h-20 ${
                isLockup ? "l7-rdzn-squash" : ""
              }`}
            >
              <defs>
                <clipPath id="home-loader-clip">
                  <rect x="0" y={clipY} width="64" height="56" />
                </clipPath>
              </defs>

              <g fill="#F8F7F3" fillOpacity="0.16">
                <path d="M17.2 7.5L29.6 2L22.1 39.2L31.4 36.6L29.5 46.8L6.2 53.5L11.4 27.6L19.4 20.4L12.6 24.4L15.1 12.1L17.2 7.5Z" />
                <path d="M32.4 7.8L57.8 2L51.3 33.4L44.2 39.4L50.3 36.2L47.9 47.4L34.6 53.5L41.8 18.2L30.2 21.1L32.4 7.8Z" />
              </g>

              <g clipPath="url(#home-loader-clip)" fill="#F8F7F3">
                <path d="M17.2 7.5L29.6 2L22.1 39.2L31.4 36.6L29.5 46.8L6.2 53.5L11.4 27.6L19.4 20.4L12.6 24.4L15.1 12.1L17.2 7.5Z" />
                <path d="M32.4 7.8L57.8 2L51.3 33.4L44.2 39.4L50.3 36.2L47.9 47.4L34.6 53.5L41.8 18.2L30.2 21.1L32.4 7.8Z" />
              </g>
            </svg>

            {/* Unmasked LAMSIA7 Wordmark sliding out on Lockup */}
            <div className="l7-wordmark-slot" data-active={isLockup}>
              <span className="display block whitespace-nowrap pl-3.5 text-[42px] leading-[0.88] tracking-[-0.02em] text-[var(--color-cotton)] md:pl-5 md:text-[74px]">
                LAMSIA<span className="text-[var(--color-red-pantone)]">7</span>
              </span>
            </div>
          </div>
        </div>

        {/* Minimal Precision Telemetry Row */}
        <div className="flex items-center gap-3 text-[var(--color-cotton)]">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
              isLockup
                ? "bg-[var(--color-cotton)]"
                : "bg-[var(--color-red-pantone)]"
            }`}
          />
          <span className="label numeric text-[12px] tracking-[0.18em]">
            {String(progress).padStart(3, "0")}%
          </span>
          <span
            aria-hidden="true"
            className="relative block h-[2px] w-20 overflow-hidden bg-white/15 md:w-28"
          >
            <span
              className="absolute inset-0 origin-left bg-[var(--color-red-pantone)]"
              style={{ transform: `scaleX(${ratio.toFixed(4)})` }}
            />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
            {isLockup ? "READY" : "CASA · 26"}
          </span>
        </div>
      </div>
    </div>
  );
}

