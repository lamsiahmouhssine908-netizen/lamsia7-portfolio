"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  HERO_EDITORIAL_FALLBACKS,
  HERO_MASTER_POSTER,
  HERO_SCENES,
  TRACK_RECORD_MOMENTS,
} from "@/data/trackRecord";
import { CollectibleVideoCard } from "./CollectibleVideoCard";
import {
  isAssetFailed,
  resolveCachedUrl,
  useExperience,
} from "@/components/providers/ExperienceProvider";
import { setDocumentTheme, setRootCssVar } from "@/hooks/useScrollCssVars";
import { useScrollVelocity } from "@/hooks/useScrollVelocity";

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

// Desktop HomeStage scroll phase allocation (across 970vh scrollable runway)
const HERO_SCRUB_END = 0.34;
const WIPE_START = 0.34;
const WIPE_LEN = 0.14; // 0.34 -> 0.48
const RAIL_START = 0.45;
const RAIL_LEN = 0.55; // 0.45 -> 1.00

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computeBeatMotion(
  norm: number,
  index: number
): { opacity: number; y: number } {
  if (index === 0) {
    const out = smoothstep(0.25, 0.37, norm);
    return {
      opacity: 1 - out,
      y: -out * 28 - Math.min(norm, 0.25) * 18,
    };
  }
  if (index === 1) {
    const enter = smoothstep(0.4, 0.48, norm);
    const exit = smoothstep(0.67, 0.74, norm);
    return {
      opacity: enter * (1 - exit),
      y: (1 - enter) * 32 - exit * 26,
    };
  }
  const enter = smoothstep(0.76, 0.85, norm);
  return {
    opacity: enter,
    y: (1 - enter) * 32,
  };
}

function resolveSceneIndex(norm: number): number {
  for (let i = HERO_SCENES.length - 1; i >= 0; i--) {
    if (norm >= HERO_SCENES[i].startNorm) return i;
  }
  return 0;
}

export function HomeStage() {
  const { heroRevealing, cacheVersion, availableHeroVideos } = useExperience();
  const masterVideoUrl = availableHeroVideos[0] ?? null;
  useScrollVelocity({ maxSkew: 4.2, sensitivity: 0.085, lerp: 0.12 });

  const stageRef = useRef<HTMLElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dotFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);

  const displayScrubRef = useRef(0);
  const activeSceneRef = useRef(0);
  const videoDurationRef = useRef(10.458);
  const pendingRestoreTimeRef = useRef<number | null>(null);

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [videoMissing, setVideoMissing] = useState(!masterVideoUrl);
  const [openCardId, setOpenCardId] = useState<string | null>(null);

  // Bind seamless master Hero MP4 (upgrades cleanly to in-memory Blob URL when cached)
  useEffect(() => {
    if (!masterVideoUrl || isAssetFailed(masterVideoUrl)) {
      setVideoMissing(true);
      return;
    }

    const el = videoRef.current;
    if (!el) return;

    const resolved = resolveCachedUrl(masterVideoUrl);
    if (el.dataset.src !== resolved) {
      if (el.readyState >= 1 && Number.isFinite(el.currentTime)) {
        pendingRestoreTimeRef.current = el.currentTime;
      } else {
        pendingRestoreTimeRef.current =
          displayScrubRef.current * videoDurationRef.current;
      }
      el.dataset.src = resolved;
      el.src = resolved;
      el.load();
    }
    setVideoMissing(false);
  }, [cacheVersion, masterVideoUrl]);

  // Ensure mobile browsers decode the initial frame on first touch if deferred
  useEffect(() => {
    const onFirstTouch = () => {
      const el = videoRef.current;
      if (el && el.readyState < 2) {
        el.load();
      }
    };
    window.addEventListener("touchstart", onFirstTouch, {
      once: true,
      passive: true,
    });
    return () => window.removeEventListener("touchstart", onFirstTouch);
  }, []);

  const handleVideoReady = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const v = e.currentTarget;
      if (Number.isFinite(v.duration) && v.duration > 0) {
        videoDurationRef.current = v.duration;
      }
      if (!v.paused) {
        v.pause();
      }
      const dur = videoDurationRef.current;
      const maxT = Math.max(0.001, dur - 0.03);
      const restore =
        pendingRestoreTimeRef.current ?? displayScrubRef.current * dur;
      const clamped = Math.max(0.001, Math.min(maxT, restore));
      if (Math.abs(v.currentTime - clamped) >= 0.01) {
        try {
          v.currentTime = clamped;
        } catch {
          // Ignore seek before buffer decode completes
        }
      }
      pendingRestoreTimeRef.current = null;
    },
    []
  );

  const handleVideoError = useCallback(() => {
    setVideoMissing(true);
  }, []);

  // Jump cleanly to any of the 3 scenes when clicking its hairline indicator
  const scrollToScene = useCallback((sceneIdx: number) => {
    const scene = HERO_SCENES[sceneIdx] ?? HERO_SCENES[0];
    const targetNorm = scene.focusNorm;

    const isMobile =
      window.innerWidth <= 767 ||
      (window.innerWidth <= 900 &&
        window.matchMedia("(pointer: coarse)").matches);

    if (isMobile) {
      const track = heroTrackRef.current;
      if (!track) return;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const trackScrollable = Math.max(
        1,
        track.offsetHeight - window.innerHeight
      );
      window.scrollTo({
        top: Math.round(trackTop + trackScrollable * targetNorm),
        behavior: "smooth",
      });
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;
    const stageTop = stage.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: Math.round(stageTop + scrollable * (targetNorm * HERO_SCRUB_END)),
      behavior: "smooth",
    });
  }, []);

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

  // Master 60fps RAF loop: Pure Scroll-Scrub Hero + Diagonal Wipe + Track Record Rail
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const update = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const stage = stageRef.current;
      const isMobile =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 900 &&
          window.matchMedia("(pointer: coarse)").matches);

      let rawHeroScrub = 0;

      if (stage && !isMobile) {
        const rect = stage.getBoundingClientRect();
        const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

        // Phase 1 (0.00 -> 0.34): Pure Scroll-Scrub across the entire seamless Hero film
        rawHeroScrub = Math.max(0, Math.min(1, progress / HERO_SCRUB_END));

        // Phase 2 (0.34 -> 0.48): Counter-Rotated Diagonal Wipe reveals obsidian Track Record
        const wipe = Math.max(
          0,
          Math.min(1, (progress - WIPE_START) / WIPE_LEN)
        );
        setRootCssVar("--wipe", wipe.toFixed(4));

        if (rect.top <= 0 && rect.bottom > window.innerHeight * 0.4) {
          setDocumentTheme(wipe > 0.45 ? "tone-dark" : "home");
        }

        // Phase 3 (0.45 -> 1.00): Horizontal Track Record Rail & 24fps Timecode Ruler
        const railProgress = Math.max(
          0,
          Math.min(1, (progress - RAIL_START) / RAIL_LEN)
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
      } else if (isMobile) {
        setRootCssVar("--wipe", 0);
        const track = heroTrackRef.current;
        if (track) {
          const tRect = track.getBoundingClientRect();
          const tScrollable = Math.max(
            1,
            track.offsetHeight - window.innerHeight
          );
          rawHeroScrub = Math.max(0, Math.min(1, -tRect.top / tScrollable));
        }
      }

      // Frame-rate-independent exponential damp (identical response at 60Hz & 120Hz)
      if (reducedMotion) {
        displayScrubRef.current = 0;
      } else {
        const delta = rawHeroScrub - displayScrubRef.current;
        if (Math.abs(delta) < 0.0004) {
          displayScrubRef.current = rawHeroScrub;
        } else {
          const alpha = 1 - Math.exp(-12 * dt);
          displayScrubRef.current += delta * alpha;
        }
      }

      const norm = displayScrubRef.current;

      // Seek single continuous master video with zero-thrash hardware guard
      const video = videoRef.current;
      const dur =
        video && Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : videoDurationRef.current;
      const maxTime = Math.max(0.001, dur - 0.03);
      const desiredTime = Math.max(0.001, Math.min(maxTime, norm * dur));

      if (video) {
        if (!video.paused) {
          video.pause();
        }
        if (
          !video.seeking &&
          video.readyState >= 2 &&
          Math.abs(video.currentTime - desiredTime) >= 0.014
        ) {
          video.currentTime = desiredTime;
        }
      }

      // Sync 3 storytelling beats + hairline progress segments directly via CSS vars (zero React re-renders)
      for (let i = 0; i < HERO_SCENES.length; i++) {
        const fillEl = dotFillRefs.current[i];
        if (fillEl) {
          const sc = HERO_SCENES[i];
          const span = Math.max(0.001, sc.endNorm - sc.startNorm);
          const localFill = Math.max(
            0,
            Math.min(1, (norm - sc.startNorm) / span)
          );
          fillEl.style.setProperty("--dot-fill", localFill.toFixed(3));
        }

        const beatEl = beatRefs.current[i];
        if (beatEl) {
          const motion = computeBeatMotion(norm, i);
          beatEl.style.setProperty("--beat-o", motion.opacity.toFixed(4));
          beatEl.style.setProperty("--beat-y", `${motion.y.toFixed(2)}px`);
          beatEl.setAttribute(
            "aria-hidden",
            motion.opacity < 0.08 ? "true" : "false"
          );
        }
      }

      // Gently dismiss the initial "Scroll" cue once the user begins scrubbing
      if (scrollCueRef.current) {
        const cueOpacity = 1 - smoothstep(0.02, 0.14, norm);
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
        scrollCueRef.current.style.transform = `translate3d(0, ${(
          (1 - cueOpacity) *
          8
        ).toFixed(1)}px, 0)`;
      }

      // Only trigger React state when crossing a scene boundary
      const nextScene = resolveSceneIndex(norm);
      if (nextScene !== activeSceneRef.current) {
        activeSceneRef.current = nextScene;
        setActiveSceneIdx(nextScene);
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="top"
      ref={stageRef}
      data-section="home-stage"
      className="l7-home-stage"
    >
      <div className="l7-pin-pane">
        {/* LAYER B (UNDERLAY): SECTION 2 — TRACK RECORD & TIMECODE */}
        <div
          id="track-record"
          className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[var(--color-obsidian)] py-20 md:absolute md:inset-0 md:py-0"
        >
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
              TRACK RECORD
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
            <span className="eyebrow text-[var(--color-red-pantone)]">
              02 · TRACK RECORD &amp; AWARDS
            </span>
            <span className="eyebrow numeric hidden text-[var(--color-taupe)] md:inline">
              SCROLL TO SCRUB · CLICK CARD TO PLAY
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

        {/* LAYER A (FOREGROUND): SECTION 1 — SEAMLESS SCROLL-SCRUB VIDEO HERO */}
        <div ref={heroTrackRef} className="l7-hero-mobile-track">
          <div data-section="hero-editorial" className="l7-hero-window">
            <div className="l7-hero-window__content flex min-h-[100svh] flex-col justify-between bg-[var(--color-obsidian)]">
              <div
                data-revealed={heroRevealing}
                className="l7-hero-media-settle absolute inset-0 z-[10] overflow-hidden"
              >
                <div
                  className="relative h-full w-full"
                  style={{
                    transform: "scale(calc(1 - var(--wipe, 0) * 0.06))",
                  }}
                >
                  {!videoMissing ? (
                    <video
                      ref={videoRef}
                      poster={HERO_MASTER_POSTER}
                      muted
                      playsInline
                      disableRemotePlayback
                      preload="auto"
                      onLoadedMetadata={handleVideoReady}
                      onLoadedData={handleVideoReady}
                      onError={handleVideoError}
                      className="l7-hero-scrub-video"
                    />
                  ) : (
                    <div className="relative h-full w-full bg-[#111216]">
                      {HERO_EDITORIAL_FALLBACKS.map((frame, idx) => {
                        const isCurrent =
                          activeSceneIdx % HERO_EDITORIAL_FALLBACKS.length ===
                          idx;
                        return (
                          <img
                            key={frame.src}
                            src={frame.src}
                            alt={frame.label}
                            className={`absolute inset-0 h-full w-full object-cover object-[50%_22%] transition-[opacity,transform] duration-1000 ${
                              isCurrent
                                ? "z-[2] scale-100 opacity-100"
                                : "z-[1] scale-[1.06] opacity-0"
                            }`}
                            style={{
                              transitionTimingFunction: "var(--ease-editorial)",
                            }}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Subtle top header legibility veil + lower-third editorial gradient */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[3]"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(10,10,13,0.34) 0%, rgba(10,10,13,0) 22%, rgba(10,10,13,0) 54%, rgba(10,10,13,0.58) 78%, rgba(10,10,13,0.86) 100%)",
                    }}
                  />
                </div>
              </div>

              {/* Scroll-Synced Editorial Storytelling Overlay */}
              <div
                data-revealed={heroRevealing}
                className="l7-hero-story-stage page-gutter relative z-[30] mt-auto flex flex-col justify-between gap-7 pb-12 pt-28 md:flex-row md:items-end md:gap-12 md:pb-12"
              >
                <div className="grid max-w-[820px] flex-1">
                  {HERO_SCENES.map((scene, idx) => {
                    const HeadingTag = idx === 0 ? "h1" : "p";
                    return (
                      <div
                        key={scene.id}
                        ref={(el) => {
                          beatRefs.current[idx] = el;
                        }}
                        data-hero-beat={scene.id}
                        aria-hidden={idx !== 0}
                        className="l7-hero-beat col-start-1 row-start-1 self-end"
                        style={
                          {
                            "--beat-o": idx === 0 ? "1" : "0",
                            "--beat-y": idx === 0 ? "0px" : "32px",
                          } as React.CSSProperties
                        }
                      >
                        <HeadingTag className="display text-[clamp(42px,6.8vw,94px)] leading-[0.94] tracking-[-0.015em] text-[var(--color-cotton)] drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]">
                          {scene.headline}
                        </HeadingTag>
                        <p className="l7-hero-beat__sub mt-3 text-[15px] font-medium tracking-[0.01em] text-[var(--color-cotton)]/86 drop-shadow-[0_1px_12px_rgba(0,0,0,0.55)] md:mt-3.5 md:text-[18px]">
                          {scene.accentWord ? (
                            <>
                              <span className="font-semibold text-[var(--color-red-bright)]">
                                {scene.accentWord}
                              </span>
                              <span className="mx-2 text-white/40">—</span>
                              <span>{scene.subline}</span>
                            </>
                          ) : (
                            scene.subline
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Minimal Scroll Cue + 3 Clickable Hairline Scene Indicators */}
                <div className="flex shrink-0 flex-col items-start gap-2.5 md:items-end md:pb-1 md:pr-16">
                  <div
                    ref={scrollCueRef}
                    className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]"
                  >
                    <span>Scroll</span>
                    <span aria-hidden="true" className="l7-scroll-cue-bar" />
                  </div>

                  <div
                    className="flex items-center gap-2"
                    role="group"
                    aria-label="Hero sequence scenes"
                  >
                    {HERO_SCENES.map((scene, idx) => {
                      const isActive = activeSceneIdx === idx;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => scrollToScene(idx)}
                          aria-label={`Jump to ${scene.headline}`}
                          aria-current={isActive ? "step" : undefined}
                          className="group/tick flex cursor-pointer items-center py-2"
                        >
                          <span
                            className={`relative block h-[2px] overflow-hidden rounded-full bg-white/30 transition-[width,background-color] duration-300 group-hover/tick:bg-white/60 ${
                              isActive ? "w-11" : "w-5"
                            }`}
                          >
                            <span
                              ref={(el) => {
                                dotFillRefs.current[idx] = el;
                              }}
                              className="l7-hero-dot-fill"
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
