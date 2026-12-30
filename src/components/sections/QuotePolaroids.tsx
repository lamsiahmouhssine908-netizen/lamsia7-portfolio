"use client";

import React, { useEffect, useRef, useState } from "react";
import { POLAROID_STACK, type PolaroidItem } from "@/data/campaigns";
import { setDocumentTheme } from "@/hooks/useScrollCssVars";
import { foley } from "@/lib/foleyAudio";

interface LedMaskCache {
  w: number;
  h: number;
  cell: number;
  cols: number;
  rows: number;
  grid: Uint8Array;
}

function buildLedTypographyMask(w: number, h: number): LedMaskCache {
  const cell = w < 768 ? 14 : 20;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const grid = new Uint8Array(cols * rows);

  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const octx = off.getContext("2d", { willReadFrequently: true });

  if (octx) {
    octx.clearRect(0, 0, cols, rows);
    const displayFont =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-display")
        .trim() || '"Antonio", Impact, sans-serif';

    const targetW = cols * 0.86;
    let fontSize = Math.floor(rows * 0.56);
    octx.font = `700 ${fontSize}px ${displayFont}`;
    const measured = octx.measureText("LAMSIA7").width;
    if (measured > targetW) {
      fontSize = Math.max(10, Math.floor((fontSize * targetW) / measured));
      octx.font = `700 ${fontSize}px ${displayFont}`;
    }

    octx.textBaseline = "middle";
    const totalW = octx.measureText("LAMSIA7").width;
    const prefixW = octx.measureText("LAMSIA").width;
    const startX = cols * 0.5 - totalW * 0.5;
    const cy = rows * 0.52;

    octx.textAlign = "left";
    octx.fillStyle = "#ffffff";
    octx.fillText("LAMSIA", startX, cy);

    octx.fillStyle = "#ff0000";
    octx.fillText("7", startX + prefixW, cy);

    const img = octx.getImageData(0, 0, cols, rows).data;
    for (let i = 0; i < cols * rows; i++) {
      const r = img[i * 4];
      const g = img[i * 4 + 1];
      const a = img[i * 4 + 3];
      if (a > 90) {
        grid[i] = r > 180 && g < 80 ? 2 : 1;
      }
    }
  }

  return { w, h, cell, cols, rows, grid };
}

function DraggablePolaroid({
  item,
  registerEl,
}: {
  item: PolaroidItem;
  registerEl: (id: string, el: HTMLDivElement | null) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    registerEl(item.id, cardRef.current);
    return () => registerEl(item.id, null);
  }, [item.id, registerEl]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    foley.playPaperRustle();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = {
      x: e.clientX - dragOffset.current.x,
      y: e.clientY - dragOffset.current.y,
    };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current || !cardRef.current) return;
    dragOffset.current = {
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    };
    cardRef.current.style.setProperty("--drag-x", `${dragOffset.current.x}px`);
    cardRef.current.style.setProperty("--drag-y", `${dragOffset.current.y}px`);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStart.current = null;
    setDragging(false);
  };

  return (
    <div
      ref={cardRef}
      data-cursor="DRAG"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`l7-polaroid-card pointer-events-auto col-start-1 row-start-1 ${
        dragging ? "z-20 cursor-grabbing" : "cursor-grab"
      }`}
      style={
        {
          "--drag-x": "0px",
          "--drag-y": "0px",
          "--scrub-y": "165%",
          transform: `translate3d(calc(${item.baseX}% + var(--drag-x)), calc(var(--scrub-y) + var(--drag-y)), 0) rotate(${item.rotateDeg}deg)`,
        } as React.CSSProperties
      }
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#14151a]">
        {!imgErr ? (
          <img
            src={item.src}
            alt={item.caption}
            draggable={false}
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1b1c22] via-[#111216] to-[#2a0808] p-5 text-[var(--color-cotton)]">
            <span className="eyebrow text-[var(--color-red-pantone)]">
              {item.tag}
            </span>
            <p className="display text-4xl leading-[0.88]">{item.caption}</p>
            <span className="eyebrow text-white/45">
              LAMSIA7 ARCHIVE · 2026
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between px-0.5 text-[var(--color-obsidian)]">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.1em]">
          {item.caption}
        </span>
        <span className="font-mono text-[9px] opacity-50">35MM</span>
      </div>
    </div>
  );
}

export function QuotePolaroids() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCacheRef = useRef<LedMaskCache | null>(null);
  const cardMapRef = useRef<Record<string, HTMLDivElement | null>>({});

  const registerEl = (id: string, el: HTMLDivElement | null) => {
    cardMapRef.current[id] = el;
  };

  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        maskCacheRef.current = null;
      });
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const drawLedTypographySweep = (sweepProgress: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (reducedMotion || sweepProgress <= 0.01 || sweepProgress >= 0.36) {
        return;
      }

      if (
        !maskCacheRef.current ||
        maskCacheRef.current.w !== w ||
        maskCacheRef.current.h !== h
      ) {
        maskCacheRef.current = buildLedTypographyMask(w, h);
      }

      const { cell, cols, rows, grid } = maskCacheRef.current;
      const wave = (sweepProgress - 0.01) / 0.35;
      const bandCenter = wave * 1.48 - 0.24;
      const bandHalfWidth = 0.34;

      const veilAlpha = Math.sin(Math.min(1, wave) * Math.PI) * 0.42;
      if (veilAlpha > 0.01) {
        ctx.fillStyle = `rgba(11, 10, 15, ${veilAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        const dist = Math.abs(nx - bandCenter);
        if (dist > bandHalfWidth) continue;

        const waveIntensity = Math.pow(
          Math.max(0, 1 - dist / bandHalfWidth),
          1.25
        );
        const cx = c * cell + cell * 0.5;

        for (let r = 0; r < rows; r++) {
          const cellTag = grid[r * cols + c];
          const cy = r * cell + cell * 0.5;

          if (cellTag === 1 || cellTag === 2) {
            const radius = waveIntensity * (cell * 0.44);
            if (radius < 0.9) continue;

            ctx.fillStyle =
              cellTag === 2
                ? `rgba(217, 38, 38, ${Math.min(1, waveIntensity * 1.15).toFixed(2)})`
                : `rgba(248, 247, 243, ${Math.min(1, waveIntensity * 1.15).toFixed(2)})`;

            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const noise = Math.sin(c * 12.9898 + r * 78.233) * 0.5 + 0.5;
            if (noise > waveIntensity * 0.88) continue;

            const radius = waveIntensity * (cell * 0.16);
            if (radius < 0.7) continue;

            ctx.fillStyle = `rgba(248, 247, 243, ${(waveIntensity * 0.34).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const update = () => {
      const el = sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const scrollable = Math.max(1, el.offsetHeight - vh);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));

        if (rect.top < vh * 0.45 && rect.bottom > vh * 0.35) {
          setDocumentTheme(p < 0.55 ? "tone-red" : "tone-dark");
        }

        const entryWave = Math.max(
          0,
          Math.min(1, (vh * 0.92 - rect.top) / (vh * 1.45))
        );
        drawLedTypographySweep(entryWave);

        const isMobile = window.innerWidth <= 767;
        POLAROID_STACK.forEach((item) => {
          const cardEl = cardMapRef.current[item.id];
          if (!cardEl) return;
          if (isMobile || reducedMotion) {
            cardEl.style.setProperty("--scrub-y", "0%");
            return;
          }
          const local = Math.max(
            0,
            Math.min(1, (p - item.startP) / (item.endP - item.startP))
          );
          const eased = 1 - Math.pow(1 - local, 3);
          const yPct = (1 - eased) * 165;
          cardEl.style.setProperty("--scrub-y", `${yPct.toFixed(2)}%`);
        });
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      data-section="quote-photos"
      className="l7-quote-stage"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none sticky top-0 z-[65] -mb-[100svh] h-[100svh] w-full"
      />

      <div className="sticky top-0 z-[30] grid h-[100svh] place-items-center px-6 pt-20 text-center max-md:relative max-md:h-auto max-md:pb-10 max-md:pt-28 md:pt-24">
        <div className="flex max-w-[980px] flex-col items-center">
          <svg
            viewBox="0 0 36 28"
            fill="none"
            className="mb-6 w-9 text-[var(--color-cotton)] opacity-65"
            aria-hidden="true"
          >
            <path
              d="M0 28V16.8C0 7.4 5.2 1.8 14.2 0L16 4.4C10.8 6 8.4 9.6 8.4 14.2H14.8V28H0ZM21.2 28V16.8C21.2 7.4 26.4 1.8 35.4 0L36 4.4C31.2 6 29.2 9.6 29.2 14.2H35.6V28H21.2Z"
              fill="currentColor"
            />
          </svg>

          <h2
            className="display select-none text-[var(--color-cotton)]"
            style={{
              fontSize: "clamp(44px, calc(8.8 * var(--vu)), 134px)",
              lineHeight: 0.98,
            }}
          >
            <span className="block">MORE THAN PIXELS.</span>
            <span className="block">DIRECTION, STORY</span>
            <span className="block text-[var(--color-obsidian)]">
              &amp; REAL SYSTEMS.
            </span>
          </h2>

          <p className="mt-7 max-w-[46ch] text-[var(--color-cotton)] opacity-85">
            More than visuals, more than code, more than a single frame.
            Building tactile campaigns and interactive worlds that outlast the
            feed.
          </p>

          <span className="eyebrow mt-6 text-[var(--color-cotton)]/70">
            SCROLL TO REVEAL · DRAG POLAROIDS FREELY
          </span>
        </div>
      </div>

      <div className="pointer-events-none sticky top-0 z-[60] -mt-[100svh] grid h-[100svh] place-items-center overflow-hidden max-md:relative max-md:mt-0 max-md:h-auto max-md:pb-20 max-md:pt-4">
        <div className="grid place-items-center max-md:flex max-md:flex-col max-md:gap-8">
          {POLAROID_STACK.map((item) => (
            <DraggablePolaroid
              key={item.id}
              item={item}
              registerEl={registerEl}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
