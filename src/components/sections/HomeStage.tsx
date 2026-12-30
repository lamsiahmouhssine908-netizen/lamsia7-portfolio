"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  HERO_EDITORIAL_FALLBACKS,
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

export function HomeStage() {
  const { heroRevealing, cacheVersion, availableHeroVideos } = useExperience();
  const activeHeroVideos = availableHeroVideos;
  useScrollVelocity({ maxSkew: 4.2, sensitivity: 0.085, lerp: 0.12 });

  const stageRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const mascotCardRef = useRef<HTMLDivElement>(null);
  const mascotTiltRef = useRef<HTMLDivElement>(null);

  const videoRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([
    null,
    null,
  ]);
  const switchingRef = useRef(false);
  const swapTimerRef = useRef<number | null>(null);
  const failedClipsRef = useRef<Set<number>>(new Set());
  const dotFillRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [allVideosMissing, setAllVideosMissing] = useState(
    activeHeroVideos.length === 0
  );
  const [mascotImgMissing, setMascotImgMissing] = useState(false);
  const [openCardId, setOpenCardId] = useState<string | null>(null);

  const loadIntoSlot = useCallback(
    (slot: 0 | 1, clipIdx: number) => {
      const el = videoRefs.current[slot];
      const rawUrl = activeHeroVideos[clipIdx];
      if (!el || !rawUrl || failedClipsRef.current.has(clipIdx)) return;

      const resolved = resolveCachedUrl(rawUrl);
      if (
        el.dataset.clipIdx !== String(clipIdx) ||
        el.dataset.src !== resolved
      ) {
        el.dataset.clipIdx = String(clipIdx);
        el.dataset.src = resolved;
        el.src = resolved;
        el.load();
      }
    },
    [activeHeroVideos]
  );

  useEffect(() => {
    if (activeHeroVideos.length === 0) {
      setAllVideosMissing(true);
      return;
    }

    activeHeroVideos.forEach((rawUrl, i) => {
      if (isAssetFailed(rawUrl)) {
        failedClipsRef.current.add(i);
      }
    });

    if (failedClipsRef.current.size >= activeHeroVideos.length) {
      setAllVideosMissing(true);
      return;
    }

    const firstValid = activeHeroVideos.findIndex(
      (_, i) => !failedClipsRef.current.has(i)
    );
    if (firstValid < 0) {
      setAllVideosMissing(true);
      return;
    }

    loadIntoSlot(0, firstValid);
    const secondValid = activeHeroVideos.findIndex(
      (_, i) => i !== firstValid && !failedClipsRef.current.has(i)
    );
    if (secondValid >= 0) {
      loadIntoSlot(1, secondValid);
    }

    const v0 = videoRefs.current[0];
    if (v0 && activeSlot === 0 && activeClipIdx === 0) {
      v0.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheVersion, loadIntoSlot, activeHeroVideos]);

  useEffect(() => {
    if (allVideosMissing || activeHeroVideos.length < 2) return;
    const inactiveSlot: 0 | 1 = activeSlot === 0 ? 1 : 0;
    const nextIdx = (activeClipIdx + 1) % activeHeroVideos.length;
    if (!switchingRef.current) {
      loadIntoSlot(inactiveSlot, nextIdx);
    }
  }, [
    allVideosMissing,
    activeHeroVideos.length,
    cacheVersion,
    activeSlot,
    activeClipIdx,
    loadIntoSlot,
  ]);

  // Ambient 3-scene editorial cycle when Hero MP4 clips are not yet dropped in
  useEffect(() => {
    if (!allVideosMissing) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      const fillEl = dotFillRefs.current[activeClipIdx];
      if (fillEl) fillEl.style.setProperty("--dot-fill", "1");
      return;
    }

    const durationMs = 4800;
    const start = performance.now();
    let rafId = 0;

    dotFillRefs.current.forEach((fill) => {
      if (fill) fill.style.setProperty("--dot-fill", "0");
    });

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / durationMs);
      const fillEl = dotFillRefs.current[activeClipIdx];
      if (fillEl) {
        fillEl.style.setProperty("--dot-fill", ratio.toFixed(3));
      }
      if (ratio >= 1) {
        setActiveClipIdx((prev) => (prev + 1) % HERO_EDITORIAL_FALLBACKS.length);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [allVideosMissing, activeClipIdx]);

  // GPU Power Lifecycle: pause Hero video when scrolled past or tab hidden
  useEffect(() => {
    if (allVideosMissing) return;
    const stage = stageRef.current;
    if (!stage) return;

    const syncHeroPower = (inView: boolean) => {
      const activeVideo = videoRefs.current[activeSlot];
      if (!activeVideo) return;
      if (inView && document.visibilityState === "visible") {
        activeVideo.play().catch(() => {});
      } else if (!activeVideo.paused) {
        activeVideo.pause();
      }
    };

    let currentlyInView = true;
    const obs = new IntersectionObserver(
      ([entry]) => {
        currentlyInView = entry.isIntersecting;
        syncHeroPower(currentlyInView);
      },
      { threshold: 0.02 }
    );

    const onVis = () => syncHeroPower(currentlyInView);
    obs.observe(stage);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [activeSlot, allVideosMissing]);

  const switchToClip = useCallback(
    (targetIdx: number) => {
      if (allVideosMissing) {
        setActiveClipIdx(targetIdx % HERO_EDITORIAL_FALLBACKS.length);
        return;
      }

      if (
        switchingRef.current ||
        targetIdx === activeClipIdx ||
        activeHeroVideos.length < 2
      ) {
        return;
      }

      if (failedClipsRef.current.has(targetIdx)) return;

      const incomingSlot: 0 | 1 = activeSlot === 0 ? 1 : 0;
      const outgoingSlot = activeSlot;
      const incomingVideo = videoRefs.current[incomingSlot];
      const outgoingVideo = videoRefs.current[outgoingSlot];
      if (!incomingVideo) return;

      switchingRef.current = true;
      loadIntoSlot(incomingSlot, targetIdx);
      incomingVideo.currentTime = 0;

      dotFillRefs.current.forEach((fill) => {
        if (!fill) return;
        fill.style.setProperty("--dot-fill", "0");
      });

      const commitSwap = () => {
        setActiveSlot(incomingSlot);
        setActiveClipIdx(targetIdx);

        if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
        swapTimerRef.current = window.setTimeout(() => {
          if (outgoingVideo) {
            outgoingVideo.pause();
            outgoingVideo.currentTime = 0;
          }
          const afterNextIdx = (targetIdx + 1) % activeHeroVideos.length;
          if (!failedClipsRef.current.has(afterNextIdx)) {
            loadIntoSlot(outgoingSlot, afterNextIdx);
          }
          switchingRef.current = false;
        }, 260);
      };

      const playPromise = incomingVideo.play();
      if (playPromise !== undefined) {
        playPromise.then(commitSwap).catch(() => commitSwap());
      } else {
        commitSwap();
      }
    },
    [allVideosMissing, activeHeroVideos, activeSlot, activeClipIdx, loadIntoSlot]
  );

  const handleSlotTimeUpdate = (
    slot: 0 | 1,
    e: React.SyntheticEvent<HTMLVideoElement>
  ) => {
    if (slot !== activeSlot) return;
    const v = e.currentTarget;
    if (!v.duration || !Number.isFinite(v.duration)) return;

    const ratio = Math.max(0, Math.min(1, v.currentTime / v.duration));
    const fillEl = dotFillRefs.current[activeClipIdx];
    if (fillEl) {
      fillEl.style.setProperty("--dot-fill", ratio.toFixed(3));
    }

    if (
      v.duration > 1 &&
      v.duration - v.currentTime <= 0.22 &&
      !switchingRef.current
    ) {
      const nextIdx = (activeClipIdx + 1) % activeHeroVideos.length;
      switchToClip(nextIdx);
    }
  };

  const handleSlotEnded = (slot: 0 | 1) => {
    if (slot !== activeSlot) return;
    const nextIdx = (activeClipIdx + 1) % activeHeroVideos.length;
    switchToClip(nextIdx);
  };

  const handleSlotError = (slot: 0 | 1) => {
    const el = videoRefs.current[slot];
    const clipIdx = Number(el?.dataset.clipIdx ?? -1);
    if (clipIdx >= 0) {
      failedClipsRef.current.add(clipIdx);
    }
    if (failedClipsRef.current.size >= activeHeroVideos.length) {
      setAllVideosMissing(true);
      return;
    }
    const nextCandidate = activeHeroVideos.findIndex(
      (_, i) => !failedClipsRef.current.has(i)
    );
    if (nextCandidate >= 0) {
      loadIntoSlot(slot, nextCandidate);
    } else {
      setAllVideosMissing(true);
    }
  };

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    };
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

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const stage = stageRef.current;
      const isMobile =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 900 &&
          window.matchMedia("(pointer: coarse)").matches);

      if (stage && !isMobile) {
        const rect = stage.getBoundingClientRect();
        const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

        const wipe = Math.max(0, Math.min(1, progress / 0.22));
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

        const railProgress = Math.max(0, Math.min(1, (progress - 0.18) / 0.82));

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
            className="l7-timecode-ruler l7-timecode-mask pointer-events-none absolute inset-y-0 left-0 z-[7] flex items-end pb-8"
            style={{ width: "260vw", willChange: "transform" }}
          >
            <div className="flex h-full w-full items-stretch">
              {TIMECODE_TICKS.map((tc) => (
                <div
                  key={tc}
                  className="relative flex h-full flex-1 flex-col justify-between border-l border-[rgba(248,247,243,0.1)] px-3 py-24"
                >
                  <span className="eyebrow numeric text-[rgba(248,247,243,0.22)]">
                    {tc}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="h-[1px] w-4 bg-[var(--color-red-pantone)]/60" />
                    <span className="eyebrow numeric text-[rgba(248,247,243,0.35)]">
                      {tc}:24
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="page-gutter relative z-[16] mb-8 flex items-center justify-between md:pointer-events-none md:absolute md:inset-x-0 md:top-24 md:mb-0">
            <span className="eyebrow text-[var(--color-red-pantone)]">
              02 · TRACK RECORD &amp; AWARDS
            </span>
            <span className="eyebrow numeric hidden text-[var(--color-taupe)] md:inline">
              SCROLL TO SCRUB · CLICK CARD TO PLAY
            </span>
          </div>

          <div className="relative z-[15] flex items-center">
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

        {/* LAYER A (FOREGROUND): SECTION 1 — ZERO-GAP VIDEO HERO */}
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
                {!allVideosMissing ? (
                  <>
                    <video
                      ref={(el) => {
                        videoRefs.current[0] = el;
                      }}
                      data-active={activeSlot === 0}
                      muted
                      playsInline
                      disableRemotePlayback
                      preload="auto"
                      onTimeUpdate={(e) => handleSlotTimeUpdate(0, e)}
                      onEnded={() => handleSlotEnded(0)}
                      onError={() => handleSlotError(0)}
                      className="l7-dual-video"
                    />
                    <video
                      ref={(el) => {
                        videoRefs.current[1] = el;
                      }}
                      data-active={activeSlot === 1}
                      muted
                      playsInline
                      disableRemotePlayback
                      preload="auto"
                      onTimeUpdate={(e) => handleSlotTimeUpdate(1, e)}
                      onEnded={() => handleSlotEnded(1)}
                      onError={() => handleSlotError(1)}
                      className="l7-dual-video"
                    />
                  </>
                ) : (
                  <div className="relative h-full w-full bg-[#111216]">
                    {HERO_EDITORIAL_FALLBACKS.map((frame, idx) => {
                      const isCurrent =
                        activeClipIdx % HERO_EDITORIAL_FALLBACKS.length === idx;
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
                    background: allVideosMissing
                      ? "radial-gradient(ellipse 75% 60% at 50% 88%, rgba(10,10,13,0.45) 0%, rgba(10,10,13,0) 75%)"
                      : "linear-gradient(180deg, rgba(248,247,243,0.42) 0%, rgba(17,18,22,0) 24%, rgba(17,18,22,0.12) 66%, rgba(17,18,22,0.72) 100%)",
                  }}
                />
              </div>
            </div>

            <div className="page-gutter relative z-[30] mt-auto flex flex-col justify-between gap-8 pb-10 pt-28 md:flex-row md:items-end md:pb-12">
              <div className="flex max-w-[27ch] flex-col gap-5">
                <div
                  ref={mascotCardRef}
                  data-hero-card
                  className="l7-mascot-tilt-outer w-[150px] md:w-[185px]"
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

              <div className="hidden flex-col items-center gap-2 pb-1 text-[var(--color-cotton)] md:flex">
                <div className="flex items-center gap-2">
                  {(allVideosMissing
                    ? HERO_EDITORIAL_FALLBACKS
                    : activeHeroVideos
                  ).map((_, idx) => {
                    const isActive = activeClipIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => switchToClip(idx)}
                        aria-label={`Play Hero Scene ${idx + 1}`}
                        className={`relative h-[4px] cursor-pointer overflow-hidden rounded-full bg-white/30 transition-all duration-300 ${
                          isActive ? "w-12" : "w-4 hover:bg-white/60"
                        }`}
                      >
                        <span
                          ref={(el) => {
                            dotFillRefs.current[idx] = el;
                          }}
                          className="l7-hero-dot-fill"
                          style={{ opacity: isActive ? 1 : 0 }}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="eyebrow numeric text-[10px] text-white/75">
                  SCENE 0{activeClipIdx + 1} / 0
                  {allVideosMissing
                    ? HERO_EDITORIAL_FALLBACKS.length
                    : activeHeroVideos.length}{" "}
                  · SCROLL ↓
                </span>
              </div>

              <div className="flex max-w-[25ch] flex-col items-start gap-4 md:items-end md:text-right">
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
                  className="text-[14px] leading-[1.5] text-[var(--color-cotton)] drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
