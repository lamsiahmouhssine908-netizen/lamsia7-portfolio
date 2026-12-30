"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CultureArchiveItem } from "@/data/systemsAndCulture";
import { foley } from "@/lib/foleyAudio";

interface LightboxContactSheetProps {
  items: CultureArchiveItem[];
  mediaErrors: Record<string, boolean>;
  onMediaError: (id: string) => void;
  onSelectItem: (item: CultureArchiveItem) => void;
}

type LampMode = "daylight" | "darkroom";
const ZOOM_LEVELS = [1.8, 2.2, 3.0] as const;
const LOUPE_SIZE = 204;
const LOUPE_RADIUS = LOUPE_SIZE / 2;

export function LightboxContactSheet({
  items,
  mediaErrors,
  onMediaError,
  onSelectItem,
}: LightboxContactSheetProps) {
  const [lamp, setLamp] = useState<LampMode>("daylight");
  const [zoomIdx, setZoomIdx] = useState<number>(1);
  const [activeFrame, setActiveFrame] = useState<{
    item: CultureArchiveItem;
    width: number;
    height: number;
  } | null>(null);
  const [isCoarse, setIsCoarse] = useState(false);

  const loupeRef = useRef<HTMLDivElement>(null);
  const innerMediaRef = useRef<HTMLDivElement>(null);
  const coordReadoutRef = useRef<HTMLSpanElement>(null);

  const zoom = ZOOM_LEVELS[zoomIdx];

  useEffect(() => {
    setIsCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "l" && activeFrame) {
        foley.playMechanicalTick(1.15);
        setZoomIdx((prev) => (prev + 1) % ZOOM_LEVELS.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeFrame]);

  const updateLoupePosition = (
    e: React.PointerEvent<HTMLButtonElement>,
    item: CultureArchiveItem
  ) => {
    if (isCoarse) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ly = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    if (
      !activeFrame ||
      activeFrame.item.id !== item.id ||
      Math.abs(activeFrame.width - rect.width) > 1 ||
      Math.abs(activeFrame.height - rect.height) > 1
    ) {
      setActiveFrame({ item, width: rect.width, height: rect.height });
    }

    if (loupeRef.current) {
      loupeRef.current.style.transform = `translate3d(${(
        e.clientX - LOUPE_RADIUS
      ).toFixed(1)}px, ${(e.clientY - LOUPE_RADIUS).toFixed(1)}px, 0)`;
    }

    if (innerMediaRef.current) {
      const tx = LOUPE_RADIUS - lx * zoom;
      const ty = LOUPE_RADIUS - ly * zoom;
      innerMediaRef.current.style.transform = `translate3d(${tx.toFixed(
        1
      )}px, ${ty.toFixed(1)}px, 0)`;
    }

    if (coordReadoutRef.current) {
      const mmX = ((lx / rect.width) * 36).toFixed(1);
      const mmY = ((ly / rect.height) * 24).toFixed(1);
      coordReadoutRef.current.textContent = `${mmX}×${mmY}MM`;
    }
  };

  const strips = [items.slice(0, 4), items.slice(4, 8)];

  const activeSrc = activeFrame
    ? activeFrame.item.mediaType === "video"
      ? activeFrame.item.posterSrc || activeFrame.item.src
      : activeFrame.item.src
    : "";

  const activeHasErr = activeFrame ? mediaErrors[activeFrame.item.id] : false;

  return (
    <div className="page-gutter mt-8">
      <div
        data-lamp={lamp}
        className="l7-lighttable overflow-hidden p-4 sm:p-6 md:p-8"
      >
        <div
          className={`mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
            lamp === "daylight"
              ? "border-black/12 text-[var(--color-obsidian)]"
              : "border-white/12 text-[var(--color-cotton)]"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-red-pantone)] shadow-[0_0_10px_rgba(217,38,38,0.8)]" />
            <span className="eyebrow">
              KODAK 5219 · CONTACT SHEET ·{" "}
              {lamp === "daylight" ? "5600K DAYLIGHT" : "SAFELIGHT DARKROOM"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`hidden items-center rounded-full border p-0.5 md:flex ${
                lamp === "daylight" ? "border-black/15" : "border-white/15"
              }`}
            >
              {ZOOM_LEVELS.map((z, idx) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => {
                    foley.playMechanicalTick(1.0 + idx * 0.1);
                    setZoomIdx(idx);
                  }}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                    zoomIdx === idx
                      ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)]"
                      : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {z.toFixed(1)}×
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                foley.playMechanicalTick(0.9);
                setLamp((l) => (l === "daylight" ? "darkroom" : "daylight"));
              }}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                lamp === "daylight"
                  ? "border-black/20 bg-black/5 hover:border-[var(--color-red-pantone)]"
                  : "border-white/20 bg-white/5 hover:border-[var(--color-red-pantone)]"
              }`}
            >
              {lamp === "daylight" ? "● DARKROOM MODE" : "☀ 5600K LIGHTBOX"}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {strips.map((strip, stripIdx) => (
            <div
              key={`strip-${stripIdx}`}
              className="l7-film-strip px-2 py-2.5 sm:px-3"
            >
              <div className="mb-1.5 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#d4a24a]/80">
                <span>LAMSIA7 SAFETY FILM · 400TX</span>
                <span className="hidden sm:inline">
                  ROLL 0{stripIdx + 1} · CASABLANCA · 2026
                </span>
                <span>
                  ▲ {stripIdx * 4 + 1}A — {stripIdx * 4 + strip.length}A
                </span>
              </div>
              <div className="l7-sprocket-row mb-2.5" aria-hidden="true" />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {strip.map((item, idx) => {
                  const frameNum = stripIdx * 4 + idx + 1;
                  const isStarred =
                    frameNum === 1 || frameNum === 3 || frameNum === 7;
                  const hasErr = mediaErrors[item.id];
                  const thumbSrc =
                    item.mediaType === "video"
                      ? item.posterSrc || item.src
                      : item.src;

                  return (
                    <div key={item.id} className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onPointerEnter={(e) => {
                          foley.playHoverTick();
                          updateLoupePosition(e, item);
                        }}
                        onPointerMove={(e) => updateLoupePosition(e, item)}
                        onPointerLeave={() => setActiveFrame(null)}
                        onClick={() => {
                          foley.playCameraShutter();
                          setActiveFrame(null);
                          onSelectItem(item);
                        }}
                        className="group/frame relative aspect-[4/5] w-full overflow-hidden rounded-[2px] border border-white/10 bg-[#14151a] text-left md:cursor-none"
                      >
                        {!hasErr ? (
                          item.mediaType === "video" && !item.posterSrc ? (
                            <video
                              src={item.src}
                              muted
                              loop
                              playsInline
                              autoPlay
                              onError={() => onMediaError(item.id)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={thumbSrc}
                              alt={item.title}
                              draggable={false}
                              onError={() => onMediaError(item.id)}
                              className="h-full w-full object-cover transition-opacity duration-300 group-hover/frame:opacity-95"
                            />
                          )
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1f2027] via-[#111216] to-[#320909] p-4 text-[var(--color-cotton)]">
                            <div className="flex items-center justify-between font-mono text-[9px] text-[var(--color-red-pantone)]">
                              <span>{item.category}</span>
                              <span>f/2.8</span>
                            </div>
                            <div>
                              <p className="display text-3xl leading-[0.88]">
                                {item.title}
                              </p>
                              <p className="mt-2 font-mono text-[9px] tracking-[0.14em] text-white/55">
                                1/250s · ISO 400 · 35MM
                              </p>
                            </div>
                            <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[9px] text-white/45">
                              <span>LAMSIA7 ARCHIVE</span>
                              <span>{item.year}</span>
                            </div>
                          </div>
                        )}

                        {isStarred && (
                          <svg
                            viewBox="0 0 100 125"
                            fill="none"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
                          >
                            <path
                              d="M8 22 L8 8 L22 8 M78 8 L92 8 L92 22 M92 103 L92 117 L78 117 M22 117 L8 117 L8 103"
                              stroke="#D92626"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </button>

                      <div className="flex items-center justify-between px-0.5 font-mono text-[10px] text-white/70">
                        <span className="truncate pr-2">
                          <span className="text-[#d4a24a]">
                            {String(frameNum).padStart(2, "0")}A
                          </span>{" "}
                          · {item.title}
                        </span>
                        {isStarred && (
                          <span className="shrink-0 text-[9px] text-[var(--color-red-pantone)]">
                            ★ SELECT
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="l7-sprocket-row mt-2.5" aria-hidden="true" />
            </div>
          ))}
        </div>

        <div
          className={`mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] ${
            lamp === "daylight" ? "text-black/55" : "text-white/50"
          }`}
        >
          <span>
            HOVER FRAME TO INSPECT WITH {zoom.toFixed(1)}× OPTICAL LOUPE
          </span>
          <span className="hidden md:inline">
            PRESS [L] TO CYCLE ZOOM · CLICK TO OPEN FULLSCREEN
          </span>
        </div>
      </div>

      {activeFrame &&
        !isCoarse &&
        typeof document !== "undefined" &&
        createPortal(
          <div ref={loupeRef} aria-hidden="true" className="l7-loupe-lens">
            <div
              ref={innerMediaRef}
              className="absolute left-0 top-0 will-change-transform"
              style={{
                width: `${(activeFrame.width * zoom).toFixed(1)}px`,
                height: `${(activeFrame.height * zoom).toFixed(1)}px`,
              }}
            >
              {!activeHasErr ? (
                <img
                  src={activeSrc}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1f2027] via-[#111216] to-[#320909] text-[var(--color-cotton)]"
                  style={{ padding: `${16 * zoom}px` }}
                >
                  <div
                    className="flex items-center justify-between font-mono text-[var(--color-red-pantone)]"
                    style={{ fontSize: `${9 * zoom}px` }}
                  >
                    <span>{activeFrame.item.category}</span>
                    <span>f/2.8</span>
                  </div>
                  <div>
                    <p
                      className="display leading-[0.88]"
                      style={{ fontSize: `${30 * zoom}px` }}
                    >
                      {activeFrame.item.title}
                    </p>
                    <p
                      className="mt-3 font-mono tracking-[0.14em] text-white/60"
                      style={{ fontSize: `${9 * zoom}px` }}
                    >
                      1/250s · ISO 400 · 35MM
                    </p>
                  </div>
                  <div
                    className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-white/45"
                    style={{ fontSize: `${9 * zoom}px` }}
                  >
                    <span>LAMSIA7 ARCHIVE</span>
                    <span>{activeFrame.item.year}</span>
                  </div>
                </div>
              )}
            </div>

            <svg
              viewBox="0 0 204 204"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <line
                x1="102"
                y1="14"
                x2="102"
                y2="34"
                stroke="rgba(217,38,38,0.75)"
                strokeWidth="1"
              />
              <line
                x1="102"
                y1="170"
                x2="102"
                y2="190"
                stroke="rgba(217,38,38,0.75)"
                strokeWidth="1"
              />
              <line
                x1="14"
                y1="102"
                x2="34"
                y2="102"
                stroke="rgba(217,38,38,0.75)"
                strokeWidth="1"
              />
              <line
                x1="170"
                y1="102"
                x2="190"
                y2="102"
                stroke="rgba(217,38,38,0.75)"
                strokeWidth="1"
              />
              <circle
                cx="102"
                cy="102"
                r="6"
                stroke="rgba(248,247,243,0.55)"
                strokeWidth="0.9"
              />
            </svg>

            <div className="l7-loupe-glass" />

            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--color-cotton)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
              <span className="rounded bg-black/65 px-1.5 py-0.5 text-[var(--color-red-pantone)]">
                {zoom.toFixed(1)}×
              </span>
              <span
                ref={coordReadoutRef}
                className="numeric rounded bg-black/65 px-1.5 py-0.5"
              >
                18.0×12.0MM
              </span>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
