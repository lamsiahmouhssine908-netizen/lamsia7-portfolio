"use client";

import React, { useEffect, useState } from "react";
import { HERO_EDITORIAL_FALLBACKS } from "@/data/trackRecord";
import {
  preloadMediaWithProgress,
  useExperience,
} from "@/components/providers/ExperienceProvider";

const MASCOT_URL = "/brand/mascot-sticker.png";
const MIN_DISPLAY_MS = 950;
const SAFETY_TIMEOUT_MS = 6500;

export function Preloader() {
  const {
    markHeroRevealing,
    markLoaderDone,
    bumpCacheVersion,
    availableHeroVideos,
  } = useExperience();
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let mounted = true;
    let rafId = 0;
    let revealTimer = 0;
    let finishTimer = 0;
    let exitDelayTimer = 0;
    let startedExit = false;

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
            (buckets.clip1 * 0.65 +
              buckets.mascot * 0.15 +
              buckets.fonts * 0.2) *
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
      const timeCap = Math.min(100, (elapsed / MIN_DISPLAY_MS) * 100);
      const desired = Math.min(targetProgress, timeCap);

      smoothedProgress += (desired - smoothedProgress) * 0.14;
      if (desired >= 100 && smoothedProgress > 99.3) {
        smoothedProgress = 100;
      }

      setProgress(Math.round(smoothedProgress));

      if (!startedExit && smoothedProgress >= 100 && elapsed >= MIN_DISPLAY_MS) {
        startedExit = true;
        window.clearTimeout(safetyTimer);

        exitDelayTimer = window.setTimeout(() => {
          if (!mounted) return;
          setExiting(true);
          preloadRemainingClips();

          revealTimer = window.setTimeout(() => {
            if (mounted) markHeroRevealing();
          }, 340);

          finishTimer = window.setTimeout(() => {
            if (!mounted) return;
            setDone(true);
            markLoaderDone();
          }, 890);
        }, 120);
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
      window.clearTimeout(exitDelayTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
    };
  }, [markHeroRevealing, markLoaderDone, bumpCacheVersion, availableHeroVideos]);

  if (done) return null;

  const clipY = 56 - (progress / 100) * 56;

  return (
    <div
      data-home-loader
      aria-hidden={exiting}
      className={`fixed inset-0 z-[100] grid place-items-center ${
        exiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <div className="l7-preloader-panel" data-exiting={exiting} />

      <div
        className="relative z-10 flex flex-col items-center gap-5 transition-opacity duration-500"
        style={{ opacity: exiting ? 0 : 1 }}
      >
        <svg
          viewBox="0 0 64 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-24 w-auto md:h-32"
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

        <div className="flex items-center gap-2.5 text-[var(--color-cotton)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]" />
          <span className="label numeric text-[13px]">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
