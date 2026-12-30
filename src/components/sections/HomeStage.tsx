"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  HERO_EDITORIAL_FALLBACKS,
  HERO_MASTER_POSTER,
  HERO_SCENES,
  TRACK_RECORD_MOMENTS,
} from "@/data/trackRecord";
import { CollectibleVideoCard } from "./CollectibleVideoCard";
import { CharReveal } from "@/components/ui/CharReveal";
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

const HERO_LEFT_COPY =
  "Art Direction, 35mm Cinema & Interactive Systems crafted from Casablanca — bridging strategy, motion, and 60fps code.";

const HERO_RIGHT_COPY =
  "From Ben M'Sick & L'uZine to agency campaigns. Every frame carries intention, grit, and a story beyond the screen.";

// Desktop HomeStage scroll phase allocation (across 970vh scrollable runway)
const HERO_SCRUB_END = 0.34;
const WIPE_START = 0.34;
const WIPE_LEN = 0.14; // 0.34 -> 0.48
const RAIL_START = 0.45;
const RAIL_LEN = 0.55; // 0.45 -> 1.00

function formatFilmTimecode(seconds: number): string {
  const safe = Math.max(0, seconds);
  const wholeSec = Math.floor(safe);
  const mins = Math.floor(wholeSec / 60);
  const secs = wholeSec % 60;
  const frames = Math.min(23, Math.floor((safe - wholeSec) * 24));
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(
    2,
    "0"
  )}:${String(frames).padStart(2, "0")}`;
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
  const mascotCardRef = useRef<HTMLDivElement>(null);
  const mascotTiltRef = useRef<HTMLDivElement>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dotFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const timecodeRef = useRef<HTMLSpanElement | null>(null);

  const displayScrubRef = useRef(0);
  const activeSceneRef = useRef(0);
  const videoDurationRef = useRef(10.458);
  const pendingRestoreTimeRef = useRef<number | null>(null);

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [videoMissing, setVideoMissing] = useState(!masterVideoUrl);
  const [mascotImgMissing, setMascotImgMissing] = useState(false);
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

  // Jump cleanly to any of the 3 scenes when clicking its progress segment
  const scrollToScene = useCallback((sceneIdx: number) => {
    const scene = HERO_SCENES[sceneIdx] ?? HERO_SCENES[0];
    const targetNorm = sceneIdx === 0 ? 0 : Math.min(0.98, scene.startNorm + 0.03);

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

  const handleMascotPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = mascotTiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - ny) * 22;
    const ry = (nx - 0.5) * 26;

    el.style.setProperty("--m-rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--m-ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--m-tz", "18px");
    el.style.setProperty("--m-mx", `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty("--m-my", `${(ny * 100).toFixed(1)}%`);
    el.style.setProperty("--m-hover", "1");
  };

  const handleMascotPointerLeave = () => {
    const el = mascotTiltRef.current;
    if (!el) return;
    el.style.setProperty("--m-rx", "0deg");
    el.style.setProperty("--m-ry", "0deg");
    el.style.setProperty("--m-tz", "0px");
    el.style.setProperty("--m-hover", "0");
  };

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

        if (mascotCardRef.current) {
          const shiftX = wipe * 48;
          const shiftY = wipe * -70;
          const rot = -4 + wipe * 7;
          mascotCardRef.current.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) rotate(${rot}deg)`;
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

      // Sync 3 scene progress segments directly via CSS var (zero React re-renders)
      for (let i = 0; i < HERO_SCENES.length; i++) {
        const fillEl = dotFillRefs.current[i];
        if (!fillEl) continue;
        const sc = HERO_SCENES[i];
        const span = Math.max(0.001, sc.endNorm - sc.startNorm);
        const localFill = Math.max(0, Math.min(1, (norm - sc.startNorm) / span));
        fillEl.style.setProperty("--dot-fill", localFill.toFixed(3));
      }

      // Update live 24fps film timecode readout directly via DOM ref
      if (timecodeRef.current) {
        timecodeRef.current.textContent = formatFilmTimecode(desiredTime);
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

  const currentScene = HERO_SCENES[activeSceneIdx] ?? HERO_SCENES[0];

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
            <div className="l7-hero-window__content flex min-h-[100svh] flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] flex flex-col justify-center overflow-hidden opacity-25"
                style={{ mixBlendMode: "soft-light", filter: "blur(1px)" }}
              >
                <div
                  className="flex whitespace-nowrap"
                  style={{ animation: "bg-marquee-left 90s linear infinite" }}
                >
                  <span className="display pr-16 text-[36vh] leading-[0.82] text-[var(--color-obsidian)]">
                    LAMSIA7 · LAMSIA7 · LAMSIA7 · LAMSIA7 ·
                  </span>
                  <span className="display pr-16 text-[36vh] leading-[0.82] text-[var(--color-obsidian)]">
                    LAMSIA7 · LAMSIA7 · LAMSIA7 · LAMSIA7 ·
                  </span>
                </div>
                <div
                  className="flex whitespace-nowrap"
                  style={{ animation: "bg-marquee-right 90s linear infinite" }}
                >
                  <span className="display pr-16 text-[36vh] leading-[0.82] text-[var(--color-obsidian)]">
                    CASABLANCA · EDITION 2026 · CASABLANCA ·
                  </span>
                  <span className="display pr-16 text-[36vh] leading-[0.82] text-[var(--color-obsidian)]">
                    CASABLANCA · EDITION 2026 · CASABLANCA ·
                  </span>
                </div>
              </div>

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
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[2]"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(17,18,22,0.56) 0%, rgba(17,18,22,0.16) 42%, rgba(17,18,22,0.78) 100%)",
                        }}
                      />
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[3]"
                    style={{
                      background: videoMissing
                        ? "radial-gradient(ellipse 75% 60% at 50% 88%, rgba(10,10,13,0.45) 0%, rgba(10,10,13,0) 75%)"
                        : "linear-gradient(180deg, rgba(248,247,243,0.34) 0%, rgba(17,18,22,0) 24%, rgba(17,18,22,0.12) 66%, rgba(17,18,22,0.76) 100%)",
                    }}
                  />
                </div>
              </div>

              <div className="page-gutter relative z-[30] mt-auto flex flex-col justify-between gap-6 pb-8 pt-28 md:flex-row md:items-end md:gap-8 md:pb-12">
                <div className="flex max-w-[27ch] flex-col gap-5">
                  <div
                    ref={mascotCardRef}
                    data-hero-card
                    className="l7-mascot-tilt-outer w-[138px] md:w-[185px]"
                    style={{ transform: "rotate(-4deg)" }}
                  >
                    <div className="l7-card-float">
                      <div
                        ref={mascotTiltRef}
                        data-cursor="EXPLORE"
                        onPointerMove={handleMascotPointerMove}
                        onPointerLeave={handleMascotPointerLeave}
                        className="l7-mascot-tilt-inner overflow-hidden rounded-[10px] border border-white/25 bg-[var(--color-obsidian)] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
                      >
                        <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[6px] bg-[#16171d]">
                          {!mascotImgMissing ? (
                            <img
                              src={resolveCachedUrl("/brand/mascot-sticker.png")}
                              alt="LAMSIA7 Mascot Edition 2026"
                              onError={() => setMascotImgMissing(true)}
                              className="h-full w-full object-contain p-2"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center p-3 text-center">
                              <span className="display text-4xl text-[var(--color-cotton)]">
                                L
                                <span className="text-[var(--color-red-pantone)]">
                                  7
                                </span>
                              </span>
                              <span className="eyebrow mt-2 text-[9px] text-white/50">
                                EDITION 2026
                              </span>
                            </div>
                          )}
                          <span className="absolute right-2 top-2 rounded-full bg-[var(--color-red-pantone)] px-2 py-0.5 font-mono text-[9px] font-medium text-[var(--color-cotton)]">
                            #01
                          </span>
                          <div className="l7-mascot-glare" aria-hidden="true" />
                        </div>
                        <div className="mt-2 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--color-cotton)]/75">
                          <span>LAMSIA7</span>
                          <span>CASA · MA</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <CharReveal
                    text={HERO_LEFT_COPY}
                    revealed={heroRevealing}
                    baseDelayMs={120}
                    staggerMs={14}
                    className="text-[14px] leading-[1.5] text-[var(--color-cotton)] drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]"
                  />
                </div>

                {/* Scroll-Scrub 3-Scene Timeline HUD (Desktop + Compact Mobile) */}
                <div className="flex flex-col items-start gap-2 pb-1 text-[var(--color-cotton)] md:items-center">
                  <div className="flex items-center gap-2">
                    {HERO_SCENES.map((scene, idx) => {
                      const isActive = activeSceneIdx === idx;
                      const isPast = idx < activeSceneIdx;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => scrollToScene(idx)}
                          aria-label={`Scroll to Hero Scene ${scene.code}: ${scene.label}`}
                          className={`relative h-[4px] cursor-pointer overflow-hidden rounded-full bg-white/30 transition-all duration-300 ${
                            isActive
                              ? "w-14"
                              : isPast
                              ? "w-7 hover:bg-white/60"
                              : "w-5 hover:bg-white/60"
                          }`}
                        >
                          <span
                            ref={(el) => {
                              dotFillRefs.current[idx] = el;
                            }}
                            className="l7-hero-dot-fill"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 text-white/80 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                    <span className="eyebrow numeric text-[10px]">
                      {currentScene.code} / 0{HERO_SCENES.length} ·{" "}
                      {currentScene.label}
                    </span>
                    <span className="text-[10px] text-white/40">·</span>
                    <span
                      ref={timecodeRef}
                      className="eyebrow numeric text-[10px] text-[var(--color-red-bright)]"
                    >
                      00:00:00
                    </span>
                    <span className="text-[10px] text-white/40">·</span>
                    <span className="eyebrow text-[10px]">SCROLL ↓</span>
                  </div>
                </div>

                <div className="hidden max-w-[26ch] flex-col items-start gap-4 md:flex md:items-end md:pb-8 md:pr-12 md:text-right">
                  <svg
                    viewBox="0 0 180 56"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-11 w-auto"
                    aria-label="Mouhssine Lamsiah Signature"
                  >
                    <path
                      data-revealed={heroRevealing}
                      className="l7-signature-gated"
                      d="M12 44 C18 22, 26 10, 30 8 C26 24, 20 38, 18 44 C26 42, 38 38, 48 34 C54 24, 62 16, 68 16 C64 26, 60 36, 64 40 C70 42, 82 28, 92 20 C90 30, 88 38, 94 38 C102 38, 114 22, 126 18 C124 26, 122 34, 130 34 C140 34, 152 14, 168 10 C156 26, 146 40, 140 50"
                      stroke="var(--color-red-pantone)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <CharReveal
                    text={HERO_RIGHT_COPY}
                    revealed={heroRevealing}
                    baseDelayMs={240}
                    staggerMs={14}
                    className="text-[14px] leading-[1.55] text-[var(--color-cotton)] drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
