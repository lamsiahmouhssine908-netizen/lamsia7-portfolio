"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { TrackRecordMoment } from "@/data/trackRecord";
import { foley } from "@/lib/foleyAudio";

interface CollectibleVideoCardProps {
  moment: TrackRecordMoment;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface FlipRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function easeEditorial(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  const x1 = 0.65;
  const y1 = 0.05;
  const x2 = 0.36;
  const y2 = 1.0;

  const sampleX = (u: number) =>
    3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
  const sampleY = (u: number) =>
    3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;

  let lo = 0;
  let hi = 1;
  let mid = t;
  for (let i = 0; i < 12; i++) {
    mid = (lo + hi) * 0.5;
    if (sampleX(mid) < t) lo = mid;
    else hi = mid;
  }
  return sampleY(mid);
}

function computeTargetVideoBox() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const padX = vw < 768 ? 24 : 56;
  const padY = vw < 768 ? 80 : 96;

  let w = Math.min(897, vw - padX);
  let h = w * (9 / 16);

  if (h > vh - padY) {
    h = vh - padY;
    w = h * (16 / 9);
  }

  return { targetW: w, targetH: h };
}

export function CollectibleVideoCard({
  moment,
  isOpen,
  onOpen,
  onClose,
}: CollectibleVideoCardProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const originFaceRef = useRef<HTMLDivElement>(null);
  const flipCardRef = useRef<HTMLDivElement>(null);
  const flipStageRef = useRef<HTMLDivElement>(null);
  const flipBackdropRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const openRafRef = useRef<number>(0);
  const closeRafRef = useRef<number>(0);

  const [portalMounted, setPortalMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const [originRect, setOriginRect] = useState<FlipRect | null>(null);
  const [imgError, setImgError] = useState(false);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpen || portalMounted || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - ny) * 20;
    const ry = (nx - 0.5) * 24;

    boxRef.current.style.setProperty("--hover", "1");
    boxRef.current.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    boxRef.current.style.setProperty("--ry-cursor", `${ry.toFixed(2)}deg`);
    boxRef.current.style.setProperty("--tz", "24px");
    boxRef.current.style.setProperty("--mxf", nx.toFixed(3));
    boxRef.current.style.setProperty("--myf", ny.toFixed(3));
  };

  const handlePointerLeave = () => {
    if (!boxRef.current) return;
    boxRef.current.style.setProperty("--hover", "0");
    boxRef.current.style.setProperty("--rx", "0deg");
    boxRef.current.style.setProperty("--ry-cursor", "0deg");
    boxRef.current.style.setProperty("--tz", "0px");
    boxRef.current.style.setProperty("--mxf", "0.5");
    boxRef.current.style.setProperty("--myf", "0.5");
  };

  const applyFlipFrame = useCallback(
    (t: number, rect: FlipRect) => {
      const cardEl = flipCardRef.current;
      const stageEl = flipStageRef.current;
      const backdropEl = flipBackdropRef.current;
      if (!cardEl || !stageEl) return;

      const { targetW, targetH } = computeTargetVideoBox();

      const originCx = rect.left + rect.width * 0.5;
      const originCy = rect.top + rect.height * 0.5;
      const targetCx = window.innerWidth * 0.5;
      const targetCy = window.innerHeight * 0.5;

      const finalScale = targetW / rect.height;
      const finalLocalW = targetH / finalScale;
      const localH = rect.height;

      const curW = rect.width + (finalLocalW - rect.width) * t;
      const curScale = 1 + (finalScale - 1) * t;
      const curCx = originCx + (targetCx - originCx) * t;
      const curCy = originCy + (targetCy - originCy) * t;

      const curRz = moment.tiltDeg * (1 - t) + 90 * t;
      const curRy = 180 * t;

      cardEl.style.width = `${curW.toFixed(2)}px`;
      cardEl.style.height = `${localH.toFixed(2)}px`;
      cardEl.style.left = `${(curCx - curW * 0.5).toFixed(2)}px`;
      cardEl.style.top = `${(curCy - localH * 0.5).toFixed(2)}px`;
      cardEl.style.transform = `rotateZ(${curRz.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) scale(${curScale.toFixed(4)})`;
      cardEl.style.setProperty("--open-ry", curRy.toFixed(2));
      cardEl.style.setProperty("--open-scale", curScale.toFixed(4));

      stageEl.style.width = `${localH.toFixed(2)}px`;
      stageEl.style.height = `${curW.toFixed(2)}px`;

      if (backdropEl) {
        backdropEl.style.setProperty("--flip-backdrop", t.toFixed(3));
      }
    },
    [moment.tiltDeg]
  );

  const handleTriggerOpen = () => {
    foley.playCameraShutter();
    if (originFaceRef.current) {
      const r = originFaceRef.current.getBoundingClientRect();
      setOriginRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    }
    handlePointerLeave();
    setClosing(false);
    setPortalMounted(true);
    onOpen();
  };

  useEffect(() => {
    if (!portalMounted || !isOpen || closing || !originRect) return;

    document.body.setAttribute("data-cursor", "CLOSE");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      applyFlipFrame(1, originRect);
    } else {
      const durationMs = 750;
      const start = performance.now();

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / durationMs);
        const eased = easeEditorial(raw);
        applyFlipFrame(eased, originRect);
        if (raw < 1) {
          openRafRef.current = requestAnimationFrame(step);
        }
      };

      applyFlipFrame(0, originRect);
      openRafRef.current = requestAnimationFrame(step);
    }

    const playTimer = window.setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = 0;
      v.muted = false;
      setMuted(false);
      v.play()
        .then(() => setPlaying(true))
        .catch(() => {
          v.muted = true;
          setMuted(true);
          v.play().catch(() => {});
        });
    }, 260);

    const onResize = () => {
      applyFlipFrame(1, originRect);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(openRafRef.current);
      window.clearTimeout(playTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [portalMounted, isOpen, closing, originRect, applyFlipFrame]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(closeRafRef.current);
    };
  }, []);

  const handleTriggerClose = useCallback(() => {
    if (!portalMounted || closing) return;
    foley.playMechanicalTick(0.85);
    setClosing(true);
    document.body.removeAttribute("data-cursor");

    if (videoRef.current) {
      videoRef.current.pause();
    }

    const liveRect = originFaceRef.current
      ? originFaceRef.current.getBoundingClientRect()
      : originRect;

    if (
      !liveRect ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPortalMounted(false);
      setClosing(false);
      onClose();
      return;
    }

    const landingRect: FlipRect = {
      left: liveRect.left,
      top: liveRect.top,
      width: liveRect.width,
      height: liveRect.height,
    };

    const durationMs = 640;
    const start = performance.now();

    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / durationMs);
      const eased = 1 - easeEditorial(raw);
      applyFlipFrame(eased, landingRect);

      if (raw < 1) {
        closeRafRef.current = requestAnimationFrame(step);
      } else {
        setPortalMounted(false);
        setClosing(false);
        onClose();
      }
    };

    cancelAnimationFrame(openRafRef.current);
    cancelAnimationFrame(closeRafRef.current);
    closeRafRef.current = requestAnimationFrame(step);
  }, [portalMounted, closing, originRect, applyFlipFrame, onClose]);

  useEffect(() => {
    if (!isOpen && portalMounted && !closing) {
      handleTriggerClose();
    }
  }, [isOpen, portalMounted, closing, handleTriggerClose]);

  useEffect(() => {
    if (!portalMounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleTriggerClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.removeAttribute("data-cursor");
    };
  }, [portalMounted, handleTriggerClose]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = pct * v.duration;
  };

  const renderCardFrontContent = () => (
    <div className="relative h-full w-full border border-[rgba(212,162,74,0.45)] bg-[#16171d] shadow-inner">
      {!imgError ? (
        <img
          src={moment.posterSrc}
          alt={moment.title}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1d1e26] via-[#121318] to-[#26090b] p-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="eyebrow text-[var(--color-red-pantone)]">
              {moment.accentLabel}
            </span>
            <span className="eyebrow numeric text-white/50">
              {moment.timecode}
            </span>
          </div>
          <div className="my-auto space-y-2">
            <span className="display block text-[76px] leading-none text-white/10">
              {moment.index}
            </span>
            <p className="display text-[38px] leading-[0.86] text-[var(--color-cotton)]">
              {moment.title}
            </p>
            <p className="eyebrow pt-2 text-[var(--color-taupe)]">
              {moment.category}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="eyebrow text-white/60">LAMSIA7 · 35MM</span>
            <span className="h-2 w-2 rounded-full bg-[var(--color-red-pantone)]" />
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
      <div className="pointer-events-none absolute inset-x-4 top-3.5 flex items-center justify-between">
        <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-cotton)] backdrop-blur-sm">
          {moment.index} · {moment.year}
        </span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--color-red-pantone)]">
          ● REC
        </span>
      </div>

      <div className="l7-card-glare" />
      <div className="l7-card-foil" />
      <div
        className="pointer-events-none absolute inset-0 rounded-[4%] transition-opacity duration-200"
        style={{
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.45)",
          opacity: "var(--hover, 0)",
        }}
      />
    </div>
  );

  return (
    <>
      <article
        className="l7-velocity-skew relative flex shrink-0 flex-col items-center"
        style={{ width: "clamp(220px, 19vw, 310px)" }}
      >
        <div
          className="w-full"
          style={{
            transform: `translate3d(0, ${moment.offsetVh}vh, 0) rotate(${moment.tiltDeg}deg)`,
          }}
        >
          <div
            ref={boxRef}
            data-card-box
            data-open={portalMounted}
            data-cursor="WATCH"
            role="button"
            tabIndex={0}
            aria-label={`Play video: ${moment.title}`}
            onClick={handleTriggerOpen}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleTriggerOpen();
              }
            }}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="l7-card-box group/card w-full cursor-pointer"
            style={{ visibility: portalMounted ? "hidden" : "visible" }}
          >
            <div
              className="l7-card-float"
              style={
                {
                  "--float-dur": moment.floatDur,
                  "--float-delay": moment.floatDelay,
                } as React.CSSProperties
              }
            >
              <div ref={originFaceRef} className="l7-card-3d">
                <div className="l7-card-face--front">
                  {renderCardFrontContent()}
                </div>
              </div>
            </div>
          </div>

          <div
            className="mt-5 text-center transition-all duration-300 ease-out"
            style={{ opacity: portalMounted ? 0.25 : 1 }}
          >
            <h3 className="label text-[var(--color-cotton)]">{moment.title}</h3>
            <p className="eyebrow mt-1.5 text-[var(--color-taupe)]">
              {moment.stat}
            </p>
          </div>
        </div>
      </article>

      {portalMounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={moment.title}
            className="l7-flip-portal"
          >
            <div
              ref={flipBackdropRef}
              onClick={handleTriggerClose}
              data-cursor="CLOSE"
              className="l7-flip-backdrop"
            />

            <div
              ref={flipCardRef}
              data-card-3d
              data-cursor=""
              onClick={(e) => e.stopPropagation()}
              className="l7-flip-card-3d"
            >
              <div className="l7-flip-face--front">
                {renderCardFrontContent()}
              </div>

              <div data-signature-player className="l7-flip-face--back">
                <div ref={flipStageRef} className="l7-flip-video-stage">
                  <video
                    ref={videoRef}
                    src={moment.videoSrc}
                    playsInline
                    loop
                    onClick={togglePlay}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      setCurrentTime(v.currentTime);
                      if (v.duration) {
                        setProgress((v.currentTime / v.duration) * 100);
                      }
                    }}
                    onLoadedMetadata={(e) =>
                      setDuration(e.currentTarget.duration)
                    }
                    className="h-full w-full cursor-pointer object-cover"
                  />

                  <div
                    className="l7-counter-scale-top flex items-center justify-between px-5 py-4"
                    style={{
                      background:
                        "linear-gradient(rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.28) 55%, transparent 100%)",
                    }}
                  >
                    <div>
                      <p className="label text-[var(--color-cotton)]">
                        {moment.title}
                      </p>
                      <p className="eyebrow text-[var(--color-taupe)]">
                        {moment.stat}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleTriggerClose}
                      aria-label="Close video"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-[var(--color-cotton)] transition-transform hover:scale-110"
                    >
                      ✕
                    </button>
                  </div>

                  <div
                    className="l7-counter-scale-bottom flex flex-col gap-3 px-5 pb-4 pt-8"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)",
                    }}
                  >
                    <div
                      onClick={handleSeek}
                      className="group/scrub relative flex h-3 w-full cursor-pointer items-center"
                    >
                      <div className="h-[2px] w-full rounded-full bg-white/25 transition-all group-hover/scrub:h-[4px]">
                        <div
                          className="h-full rounded-full bg-[var(--color-gold-micro)]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-cotton)]">
                      <div className="flex items-center gap-5">
                        <button
                          type="button"
                          onClick={togglePlay}
                          className="cursor-pointer transition-colors hover:text-[var(--color-red-pantone)]"
                        >
                          {playing ? "PAUSE" : "PLAY"}
                        </button>
                        <button
                          type="button"
                          onClick={toggleMute}
                          className="cursor-pointer transition-colors hover:text-[var(--color-red-pantone)]"
                        >
                          {muted ? "UNMUTE" : "MUTE"}
                        </button>
                      </div>
                      <span className="numeric text-white/80">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
