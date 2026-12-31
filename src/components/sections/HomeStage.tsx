"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  HERO_EDITORIAL_FALLBACKS,
  HERO_MASTER_POSTER,
  HERO_SCENES,
} from "@/data/trackRecord";
import { BRAND_SHOWCASE_GROUPS } from "@/data/brands";
import {
  isAssetFailed,
  resolveCachedUrl,
  useExperience,
} from "@/components/providers/ExperienceProvider";
import { setDocumentTheme, setRootCssVar } from "@/hooks/useScrollCssVars";
import { useScrollVelocity } from "@/hooks/useScrollVelocity";
import { easeOutBack, smoothstep } from "@/lib/spring";
import { foley } from "@/lib/foleyAudio";

// Desktop HomeStage scroll phase allocation (across 820vh scrollable runway)
const HERO_SCRUB_END = 0.36;
const WIPE_START = 0.36;
const WIPE_LEN = 0.1; // 0.36 -> 0.46
const BRANDS_START = 0.46;
const BRANDS_LEN = 0.54; // 0.46 -> 1.00

const HERO_BEAT_WORDS = HERO_SCENES.map((scene) => scene.headline.split(" "));

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function computeBeatMotion(
  norm: number,
  index: number
): { opacity: number; y: number } {
  if (index === 0) {
    const out = smoothstep(0.25, 0.37, norm);
    return {
      opacity: 1 - out,
      y: -out * 24 - Math.min(norm, 0.25) * 14,
    };
  }
  if (index === 1) {
    const enter = smoothstep(0.39, 0.47, norm);
    const exit = smoothstep(0.67, 0.74, norm);
    return {
      opacity: enter * (1 - exit),
      y: (1 - enter) * 24 - exit * 22,
    };
  }
  const enter = smoothstep(0.75, 0.84, norm);
  return {
    opacity: enter,
    y: (1 - enter) * 24,
  };
}

function computeWordMotion(
  norm: number,
  beatIdx: number,
  wordIdx: number
): { yPct: number; skew: number; opacity: number } {
  if (beatIdx === 0) {
    const stagger = wordIdx * 0.032;
    const out = smoothstep(0.21 + stagger, 0.33 + stagger, norm);
    return {
      yPct: -out * 114,
      skew: -out * 4.5,
      opacity: 1 - smoothstep(0.24 + stagger, 0.35 + stagger, norm),
    };
  }
  if (beatIdx === 1) {
    const inStagger = wordIdx * 0.03;
    const rawIn = clamp01((norm - (0.39 + inStagger)) / 0.095);
    const easedIn = easeOutBack(rawIn, 1.22);
    const outStagger = wordIdx * 0.026;
    const out = smoothstep(0.66 + outStagger, 0.74 + outStagger, norm);
    return {
      yPct: (1 - easedIn) * 114 - out * 114,
      skew: (1 - rawIn) * 5.8 - out * 4.5,
      opacity:
        smoothstep(0.385 + inStagger, 0.43 + inStagger, norm) *
        (1 - smoothstep(0.67 + outStagger, 0.74 + outStagger, norm)),
    };
  }
  const inStagger = wordIdx * 0.022;
  const rawIn = clamp01((norm - (0.745 + inStagger)) / 0.075);
  const easedIn = easeOutBack(rawIn, 1.22);
  return {
    yPct: (1 - easedIn) * 114,
    skew: (1 - rawIn) * 5.2,
    opacity: smoothstep(0.74 + inStagger, 0.79 + inStagger, norm),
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
  const brandsRef = useRef<HTMLDivElement>(null);
  const brandsProgressRef = useRef<HTMLSpanElement | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dotFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordRefs = useRef<(HTMLSpanElement | null)[][]>(
    HERO_SCENES.map(() => [])
  );
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const tapPulseTimerRef = useRef<number | null>(null);

  const displayScrubRef = useRef(0);
  const activeSceneRef = useRef(0);
  const activeBrandRef = useRef(0);
  const hasBrandSwitchedRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);
  const videoDurationRef = useRef(10.458);
  const pendingRestoreTimeRef = useRef<number | null>(null);

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [activeBrandIdx, setActiveBrandIdx] = useState(0);
  const [tappedBeatIdx, setTappedBeatIdx] = useState<number | null>(null);
  const [videoMissing, setVideoMissing] = useState(!masterVideoUrl);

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

  // Jump cleanly to any of the 3 Hero scenes when clicking its hairline indicator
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

  // Jump cleanly to any of the 4 Brand groups (scroll-synced on desktop, instant on mobile)
  const selectBrandGroup = useCallback((groupIdx: number) => {
    const total = BRAND_SHOWCASE_GROUPS.length;
    const clamped = Math.max(0, Math.min(total - 1, groupIdx));

    const isMobile =
      window.innerWidth <= 767 ||
      (window.innerWidth <= 900 &&
        window.matchMedia("(pointer: coarse)").matches);

    if (isMobile) {
      hasBrandSwitchedRef.current = true;
      activeBrandRef.current = clamped;
      setActiveBrandIdx(clamped);
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;
    const stageTop = stage.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
    const groupProgress = BRANDS_START + ((clamped + 0.35) / total) * BRANDS_LEN;
    window.scrollTo({
      top: Math.round(stageTop + scrollable * groupProgress),
      behavior: "smooth",
    });
  }, []);

  // Click active Hero beat headline to spring-pulse & advance to next beat (or jump to #brands on final beat)
  const handleBeatClick = useCallback(
    (beatIdx: number) => {
      foley.playSpringPop(1 + beatIdx * 0.12);
      setTappedBeatIdx(beatIdx);
      if (tapPulseTimerRef.current) {
        window.clearTimeout(tapPulseTimerRef.current);
      }
      tapPulseTimerRef.current = window.setTimeout(() => {
        setTappedBeatIdx(null);
      }, 340);

      if (beatIdx < HERO_SCENES.length - 1) {
        scrollToScene(beatIdx + 1);
        return;
      }

      const isMobile =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 900 &&
          window.matchMedia("(pointer: coarse)").matches);

      if (isMobile) {
        brandsRef.current?.scrollIntoView({ behavior: "smooth" });
      } else {
        selectBrandGroup(0);
      }
    },
    [scrollToScene, selectBrandGroup]
  );

  useEffect(() => {
    return () => {
      if (tapPulseTimerRef.current) {
        window.clearTimeout(tapPulseTimerRef.current);
      }
    };
  }, []);

  const handleBrandsTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleBrandsTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0 && activeBrandIdx < BRAND_SHOWCASE_GROUPS.length - 1) {
      selectBrandGroup(activeBrandIdx + 1);
    } else if (dx > 0 && activeBrandIdx > 0) {
      selectBrandGroup(activeBrandIdx - 1);
    }
  };

  // Master 60fps RAF loop: Scroll-Scrub Hero + Diagonal Wipe + Scroll-Stepped Brands Stage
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

        // Phase 1 (0.00 -> 0.36): Pure Scroll-Scrub across the seamless Hero film
        rawHeroScrub = Math.max(0, Math.min(1, progress / HERO_SCRUB_END));

        // Phase 2 (0.36 -> 0.46): Counter-Rotated Diagonal Wipe reveals warm cotton Brands stage
        const wipe = Math.max(
          0,
          Math.min(1, (progress - WIPE_START) / WIPE_LEN)
        );
        setRootCssVar("--wipe", wipe.toFixed(4));

        if (rect.top <= 0 && rect.bottom > window.innerHeight * 0.4) {
          setDocumentTheme(wipe > 0.45 ? "tone-light" : "home");
        }

        // Phase 3 (0.46 -> 1.00): Sequential 4-Group Brand Reveal
        const brandsProgress = Math.max(
          0,
          Math.min(1, (progress - BRANDS_START) / BRANDS_LEN)
        );

        if (brandsProgressRef.current) {
          const minFill = 1 / BRAND_SHOWCASE_GROUPS.length;
          const visualFill = minFill + brandsProgress * (1 - minFill);
          brandsProgressRef.current.style.setProperty(
            "--brands-p",
            visualFill.toFixed(4)
          );
        }

        const nextGroup = Math.min(
          BRAND_SHOWCASE_GROUPS.length - 1,
          Math.floor(brandsProgress * BRAND_SHOWCASE_GROUPS.length)
        );
        if (nextGroup !== activeBrandRef.current) {
          hasBrandSwitchedRef.current = true;
          activeBrandRef.current = nextGroup;
          setActiveBrandIdx(nextGroup);
        }
      } else if (isMobile) {
        setRootCssVar("--wipe", 0);
        const track = heroTrackRef.current;
        const brandsEl = brandsRef.current;

        if (track) {
          const tRect = track.getBoundingClientRect();
          const tScrollable = Math.max(
            1,
            track.offsetHeight - window.innerHeight
          );
          rawHeroScrub = Math.max(0, Math.min(1, -tRect.top / tScrollable));

          if (
            tRect.top <= window.innerHeight * 0.5 &&
            tRect.bottom > window.innerHeight * 0.45
          ) {
            setDocumentTheme("home");
          } else if (brandsEl) {
            const bRect = brandsEl.getBoundingClientRect();
            if (
              bRect.top <= window.innerHeight * 0.45 &&
              bRect.bottom > window.innerHeight * 0.4
            ) {
              setDocumentTheme("tone-light");
            }
          }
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

      // Sync 3 storytelling beats + per-word spring masks + hairline progress segments directly via DOM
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
          beatEl.style.pointerEvents = motion.opacity > 0.35 ? "auto" : "none";
          beatEl.setAttribute(
            "aria-hidden",
            motion.opacity < 0.08 ? "true" : "false"
          );
        }

        const beatWords = wordRefs.current[i];
        if (beatWords) {
          for (let wIdx = 0; wIdx < beatWords.length; wIdx++) {
            const wEl = beatWords[wIdx];
            if (!wEl) continue;
            const wm = computeWordMotion(norm, i, wIdx);
            wEl.style.transform = `translate3d(0, ${wm.yPct.toFixed(
              2
            )}%, 0) skewY(${wm.skew.toFixed(2)}deg)`;
            wEl.style.opacity = wm.opacity.toFixed(3);
          }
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

  const currentBrandGroup =
    BRAND_SHOWCASE_GROUPS[activeBrandIdx] ?? BRAND_SHOWCASE_GROUPS[0];
  const animateLogos = hasBrandSwitchedRef.current;

  return (
    <section
      id="top"
      ref={stageRef}
      data-section="home-stage"
      className="l7-home-stage"
    >
      <div className="l7-pin-pane">
        {/* LAYER B (UNDERLAY): SECTION 2 — BRANDS I'VE WORKED WITH (4 SCROLL-STEPPED GROUPS) */}
        <div
          id="brands"
          ref={brandsRef}
          data-section="brands-stage"
          onTouchStart={handleBrandsTouchStart}
          onTouchEnd={handleBrandsTouchEnd}
          className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[var(--color-cotton)] text-[var(--color-obsidian)] md:absolute md:inset-0"
        >
          {/* Top Editorial Title Row */}
          <div className="page-gutter pt-28 md:pt-32">
            <div className="flex flex-col gap-3 border-b border-[#111216]/12 pb-5 md:flex-row md:items-baseline md:justify-between md:pb-6">
              <h2 className="display text-[clamp(36px,5.4vw,72px)] leading-[0.94] tracking-[-0.015em] text-[var(--color-obsidian)]">
                BRANDS I&apos;VE WORKED WITH
              </h2>

              <p className="flex items-baseline gap-2 text-[13px] font-medium tracking-[0.04em] text-[#111216]/60 md:text-[14px]">
                <span className="numeric font-semibold text-[var(--color-red-pantone)]">
                  {currentBrandGroup.index}
                </span>
                <span className="numeric text-[#111216]/30">
                  / 0{BRAND_SHOWCASE_GROUPS.length}
                </span>
                <span className="text-[#111216]/25">—</span>
                <span className="text-[var(--color-obsidian)]">
                  {currentBrandGroup.title}
                </span>
              </p>
            </div>
          </div>

          {/* Center Monochrome Logo Gallery (One Clean Group of 5 at a Time) */}
          <div className="page-gutter flex flex-1 flex-col justify-center gap-10 py-10 md:gap-16 md:py-8">
            <p
              key={`${currentBrandGroup.id}-caption`}
              className={`max-w-[54ch] text-[15px] leading-[1.55] text-[#111216]/60 md:text-[18px] ${
                animateLogos ? "l7-brand-logo-enter" : ""
              }`}
            >
              {currentBrandGroup.caption}
            </p>

            <div
              key={currentBrandGroup.id}
              data-brands-group={currentBrandGroup.id}
              className="grid grid-cols-2 items-center justify-items-center gap-x-8 gap-y-12 sm:grid-cols-3 md:grid-cols-5 md:gap-x-10"
            >
              {currentBrandGroup.brands.map((brand, idx) => (
                <div
                  key={brand.id}
                  style={
                    animateLogos
                      ? { animationDelay: `${idx * 55}ms` }
                      : undefined
                  }
                  className={`flex min-h-[76px] w-full items-center justify-center last:col-span-2 sm:last:col-span-1 md:min-h-[92px] ${
                    animateLogos ? "l7-brand-logo-enter" : ""
                  }`}
                >
                  <img
                    src={brand.logoSrc}
                    alt={brand.name}
                    title={brand.name}
                    draggable={false}
                    style={
                      {
                        "--logo-h": `${brand.displayHeight}px`,
                      } as React.CSSProperties
                    }
                    className="l7-brand-logo-img w-auto max-w-[165px] select-none object-contain opacity-85 transition-[opacity,transform] duration-300 hover:scale-[1.04] hover:opacity-100 md:max-w-[205px]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Architectural Group Switcher & Progress Hairline */}
          <div className="page-gutter pb-10 md:pb-12">
            <div className="flex flex-col gap-5 border-t border-[#111216]/12 pt-5 md:flex-row md:items-center md:justify-between md:pr-16 md:pt-6">
              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-3 md:gap-x-9"
                role="tablist"
                aria-label="Brand categories"
              >
                {BRAND_SHOWCASE_GROUPS.map((group, idx) => {
                  const isActive = idx === activeBrandIdx;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectBrandGroup(idx)}
                      className={`group/tab relative cursor-pointer pb-2 text-left text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 md:text-[13px] ${
                        isActive
                          ? "text-[var(--color-obsidian)]"
                          : "text-[#111216]/38 hover:text-[#111216]/75"
                      }`}
                    >
                      <span
                        className={`numeric mr-1.5 ${
                          isActive
                            ? "text-[var(--color-red-pantone)]"
                            : "text-[#111216]/30"
                        }`}
                      >
                        {group.index}
                      </span>
                      <span>{group.shortLabel}</span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-red-pantone)] transition-transform duration-300 origin-left ${
                          isActive ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Desktop hairline scroll progress */}
              <div
                aria-hidden="true"
                className="hidden items-center gap-3 md:flex"
              >
                <span className="relative block h-[2px] w-32 overflow-hidden bg-[#111216]/12">
                  <span
                    ref={brandsProgressRef}
                    className="l7-brands-progress-fill"
                  />
                </span>
              </div>

              {/* Mobile prev/next plain-text steppers (left-aligned clear of SoundToggle) */}
              <div className="flex items-center gap-8 pr-16 pt-1 md:hidden">
                <button
                  type="button"
                  disabled={activeBrandIdx === 0}
                  onClick={() => selectBrandGroup(activeBrandIdx - 1)}
                  className="cursor-pointer text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--color-obsidian)] transition-opacity disabled:cursor-default disabled:opacity-25"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  disabled={activeBrandIdx === BRAND_SHOWCASE_GROUPS.length - 1}
                  onClick={() => selectBrandGroup(activeBrandIdx + 1)}
                  className="cursor-pointer text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--color-red-pantone)] transition-opacity disabled:cursor-default disabled:opacity-25"
                >
                  Next →
                </button>
              </div>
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
                    transform: "scale(calc(1 + var(--wipe, 0) * 0.04))",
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
                <div className="grid max-w-[860px] flex-1">
                  {HERO_SCENES.map((scene, idx) => {
                    const HeadingTag = idx === 0 ? "h1" : "p";
                    const words = HERO_BEAT_WORDS[idx] ?? [scene.headline];
                    const isLastBeat = idx === HERO_SCENES.length - 1;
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
                            "--beat-y": idx === 0 ? "0px" : "24px",
                            pointerEvents: idx === 0 ? "auto" : "none",
                          } as React.CSSProperties
                        }
                      >
                        <HeadingTag className="display text-[clamp(42px,6.8vw,94px)] leading-[0.98] tracking-[-0.015em] text-[var(--color-cotton)] drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]">
                          <button
                            type="button"
                            onClick={() => handleBeatClick(idx)}
                            data-tapped={tappedBeatIdx === idx}
                            data-cursor={isLastBeat ? "BRANDS ↓" : "NEXT SCENE"}
                            aria-label={
                              isLastBeat
                                ? `${scene.headline} — continue to brands`
                                : `${scene.headline} — advance to next scene`
                            }
                            className="l7-hero-headline-btn cursor-pointer text-left uppercase"
                          >
                            {words.map((word, wIdx) => (
                              <span
                                key={`${scene.id}-w-${wIdx}`}
                                className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] pr-[0.03em] mr-[0.22em] last:mr-0"
                              >
                                <span
                                  className={
                                    idx === 0
                                      ? "l7-hero-word-reveal inline-block"
                                      : "inline-block"
                                  }
                                  style={
                                    idx === 0
                                      ? {
                                          transitionDelay: `${180 + wIdx * 95}ms`,
                                        }
                                      : undefined
                                  }
                                >
                                  <span
                                    ref={(el) => {
                                      if (!wordRefs.current[idx]) {
                                        wordRefs.current[idx] = [];
                                      }
                                      wordRefs.current[idx][wIdx] = el;
                                    }}
                                    className="l7-hero-word inline-block"
                                  >
                                    {word}
                                  </span>
                                </span>
                              </span>
                            ))}
                          </button>
                        </HeadingTag>

                        <p className="l7-hero-beat__sub mt-3 flex flex-wrap items-center gap-y-1 text-[15px] font-medium tracking-[0.01em] text-[var(--color-cotton)]/86 drop-shadow-[0_1px_12px_rgba(0,0,0,0.55)] md:mt-3.5 md:text-[18px]">
                          {scene.accentWord ? (
                            <>
                              <span className="l7-vector-chip relative inline-flex items-center px-2 py-0.5 font-mono text-[12px] font-semibold tracking-[0.14em] text-[var(--color-red-bright)] md:text-[13px]">
                                <span
                                  aria-hidden="true"
                                  className="l7-vector-chip__dot -left-[2.5px] -top-[2.5px]"
                                />
                                <span
                                  aria-hidden="true"
                                  className="l7-vector-chip__dot -right-[2.5px] -top-[2.5px]"
                                />
                                <span
                                  aria-hidden="true"
                                  className="l7-vector-chip__dot -bottom-[2.5px] -left-[2.5px]"
                                />
                                <span
                                  aria-hidden="true"
                                  className="l7-vector-chip__dot -bottom-[2.5px] -right-[2.5px]"
                                />
                                {scene.accentWord}
                              </span>
                              <span className="mx-2.5 text-white/35">—</span>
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
                          onClick={() => {
                            foley.playSpringPop(0.95 + idx * 0.1);
                            scrollToScene(idx);
                          }}
                          data-cursor={scene.code}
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
