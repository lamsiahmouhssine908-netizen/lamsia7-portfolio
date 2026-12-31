"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { BrandShowcaseGroup, ShowcaseBrandLogo } from "@/data/brands";
import { foley } from "@/lib/foleyAudio";
import { usePageTransition } from "@/components/chrome/TransitionProvider";
import { RisingDomePill } from "@/components/ui/RisingDomePill";

interface BrandSwitchboardProps {
  group: BrandShowcaseGroup;
  animateLogos: boolean;
}

interface ActiveDossierState {
  brand: ShowcaseBrandLogo;
  groupIndex: string;
  groupTitle: string;
  siblings: readonly ShowcaseBrandLogo[];
  siblingIdx: number;
  originRect: DOMRect | null;
}

export function BrandSwitchboard({
  group,
  animateLogos,
}: BrandSwitchboardProps) {
  const { navigateTo } = usePageTransition();
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const closingRef = useRef(false);

  const [activeDossier, setActiveDossier] = useState<ActiveDossierState | null>(
    null
  );
  const [contentSwapKey, setContentSwapKey] = useState(0);

  const handleTilePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    el.style.setProperty("--bx", `${(nx * 7).toFixed(2)}px`);
    el.style.setProperty("--by", `${(ny * 5).toFixed(2)}px`);
  };

  const handleTilePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--bx", "0px");
    el.style.setProperty("--by", "0px");
  };

  const openBrand = useCallback(
    (brand: ShowcaseBrandLogo, siblingIdx: number, tileEl: HTMLElement | null) => {
      closingRef.current = false;
      foley.playSpringPop(1.06);
      const rect = tileEl ? tileEl.getBoundingClientRect() : null;
      setContentSwapKey(0);
      setActiveDossier({
        brand,
        groupIndex: group.index,
        groupTitle: group.title,
        siblings: group.brands,
        siblingIdx,
        originRect: rect,
      });
    },
    [group]
  );

  const closeDossier = useCallback(() => {
    if (!activeDossier || closingRef.current) return;
    closingRef.current = true;
    foley.playMechanicalTick(0.92);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const card = cardRef.current;
    const backdrop = backdropRef.current;
    const targetTile = tileRefs.current[activeDossier.brand.id];

    if (reducedMotion || !card) {
      closingRef.current = false;
      setActiveDossier(null);
      return;
    }

    if (backdrop) {
      backdrop.style.transition = "opacity 240ms cubic-bezier(0.4, 0, 0.2, 1)";
      backdrop.style.opacity = "0";
    }

    if (targetTile) {
      const destRect = targetTile.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const dx =
        destRect.left +
        destRect.width / 2 -
        (cardRect.left + cardRect.width / 2);
      const dy =
        destRect.top +
        destRect.height / 2 -
        (cardRect.top + cardRect.height / 2);
      const sx = Math.max(0.28, Math.min(0.65, destRect.width / cardRect.width));
      const sy = Math.max(
        0.22,
        Math.min(0.65, destRect.height / cardRect.height)
      );

      card.style.transition =
        "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out";
      card.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(
        1
      )}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      card.style.opacity = "0";
    } else {
      card.style.transition =
        "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out";
      card.style.transform = "translate3d(0, 14px, 0) scale(0.94)";
      card.style.opacity = "0";
    }

    window.setTimeout(() => {
      closingRef.current = false;
      setActiveDossier(null);
    }, 265);
  }, [activeDossier]);

  const stepSibling = useCallback((dir: -1 | 1) => {
    setActiveDossier((prev) => {
      if (!prev) return prev;
      const total = prev.siblings.length;
      const nextIdx = (prev.siblingIdx + dir + total) % total;
      const nextBrand = prev.siblings[nextIdx];
      if (!nextBrand) return prev;
      foley.playSpringPop(dir > 0 ? 1.08 : 0.94);
      setContentSwapKey((k) => k + 1);
      return {
        ...prev,
        brand: nextBrand,
        siblingIdx: nextIdx,
      };
    });
  }, []);

  // True FLIP entrance animation from exact clicked tile DOMRect -> centered Studio Dossier
  useLayoutEffect(() => {
    if (!activeDossier) return;
    const card = cardRef.current;
    const backdrop = backdropRef.current;
    if (!card) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      card.style.transform = "translate3d(0, 0, 0) scale(1)";
      card.style.opacity = "1";
      if (backdrop) backdrop.style.opacity = "1";
      return;
    }

    const lastRect = card.getBoundingClientRect();
    const first = activeDossier.originRect;

    let initialTransform = "translate3d(0, 22px, 0) scale(0.92)";
    if (first && lastRect.width > 0 && lastRect.height > 0) {
      const dx =
        first.left + first.width / 2 - (lastRect.left + lastRect.width / 2);
      const dy =
        first.top + first.height / 2 - (lastRect.top + lastRect.height / 2);
      const sx = Math.max(0.28, Math.min(0.68, first.width / lastRect.width));
      const sy = Math.max(0.22, Math.min(0.68, first.height / lastRect.height));
      initialTransform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(
        1
      )}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    }

    card.style.transition = "none";
    card.style.transform = initialTransform;
    card.style.opacity = "0.25";

    if (backdrop) {
      backdrop.style.transition = "none";
      backdrop.style.opacity = "0";
    }

    // Force layout flush before releasing to target with elastic spring curve
    card.getBoundingClientRect();

    const rafId = requestAnimationFrame(() => {
      card.style.transition =
        "transform 460ms cubic-bezier(0.34, 1.38, 0.64, 1), opacity 240ms ease-out";
      card.style.transform = "translate3d(0, 0, 0) scale(1)";
      card.style.opacity = "1";

      if (backdrop) {
        backdrop.style.transition = "opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)";
        backdrop.style.opacity = "1";
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [activeDossier?.originRect]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard navigation while Dossier is open (Escape / Left / Right)
  useEffect(() => {
    if (!activeDossier) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDossier();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSibling(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSibling(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeDossier, closeDossier, stepSibling]);

  const handleActionClick = (href: string) => {
    closingRef.current = false;
    setActiveDossier(null);
    window.setTimeout(() => {
      navigateTo(href);
    }, 30);
  };

  return (
    <>
      <div
        key={group.id}
        data-brands-group={group.id}
        className="grid grid-cols-2 items-center justify-items-center gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-5 md:gap-x-5"
      >
        {group.brands.map((brand, idx) => {
          const isOpen = activeDossier?.brand.id === brand.id;
          return (
            <button
              key={brand.id}
              ref={(el) => {
                tileRefs.current[brand.id] = el;
              }}
              type="button"
              data-brand-tile={brand.id}
              data-active={isOpen}
              data-cursor="INSPECT"
              aria-label={`Inspect work for ${brand.name}`}
              onClick={(e) => openBrand(brand, idx, e.currentTarget)}
              onMouseEnter={() => foley.playHoverTick()}
              onPointerMove={handleTilePointerMove}
              onPointerLeave={handleTilePointerLeave}
              style={
                animateLogos
                  ? { animationDelay: `${idx * 48}ms` }
                  : undefined
              }
              className={`l7-brand-tile group/brand relative flex min-h-[108px] w-full flex-col items-center justify-center rounded-[10px] px-4 py-5 text-center last:col-span-2 sm:last:col-span-1 md:min-h-[132px] ${
                animateLogos ? "l7-brand-tile-enter" : ""
              }`}
            >
              {/* Opal-Inspired Hairline SVG Perimeter Beam (illuminates cleanly on hover/focus) */}
              <svg
                aria-hidden="true"
                className="l7-brand-beam pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <rect
                  x="0.75"
                  y="0.75"
                  width="calc(100% - 1.5px)"
                  height="calc(100% - 1.5px)"
                  rx="10"
                  ry="10"
                  pathLength={100}
                  className="l7-brand-beam__base"
                />
                <rect
                  x="0.75"
                  y="0.75"
                  width="calc(100% - 1.5px)"
                  height="calc(100% - 1.5px)"
                  rx="10"
                  ry="10"
                  pathLength={100}
                  className="l7-brand-beam__trace"
                />
              </svg>

              {/* Subtle Top-Right Micro Index Dot on Hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1 font-mono text-[9px] font-medium tracking-[0.14em] text-[#111216]/45 opacity-0 transition-opacity duration-200 group-hover/brand:opacity-100 group-focus-visible/brand:opacity-100"
              >
                <span className="h-1 w-1 rounded-full bg-[var(--color-red-pantone)]" />
                0{idx + 1}
              </span>

              {/* Magnetic Optical Monochrome Mark */}
              <span className="l7-brand-tile__mark flex items-center justify-center">
                <img
                  src={brand.logoSrc}
                  alt={brand.name}
                  draggable={false}
                  style={
                    {
                      "--logo-h": `${brand.displayHeight}px`,
                    } as React.CSSProperties
                  }
                  className="l7-brand-logo-img w-auto max-w-[155px] select-none object-contain opacity-82 transition-[opacity,transform] duration-300 group-hover/brand:scale-[1.05] group-hover/brand:opacity-100 md:max-w-[190px]"
                />
              </span>

              {/* Micro Year + Inspect Hint Revealed Smoothly on Hover */}
              <span
                aria-hidden="true"
                className="l7-brand-tile__meta pointer-events-none absolute bottom-2 left-0 right-0 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#111216]/50"
              >
                {brand.year} · <span className="text-[var(--color-red-pantone)]">Inspect</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* True FLIP Morph Studio Dossier Portal */}
      {activeDossier &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeDossier.brand.name} studio dossier`}
            data-brand-dossier={activeDossier.brand.id}
            className="fixed inset-0 z-[98] grid place-items-center p-4"
          >
            {/* Matte Obsidian Veil */}
            <div
              ref={backdropRef}
              onClick={closeDossier}
              className="absolute inset-0 bg-[#0A0A0D]/55 backdrop-blur-[6px]"
            />

            {/* FLIP-Morphed Warm Cotton Editorial Card */}
            <div
              ref={cardRef}
              className="relative z-10 max-h-[calc(100svh-2.5rem)] w-full max-w-[660px] overflow-y-auto rounded-[14px] border border-[#111216]/16 bg-[var(--color-cotton)] text-[var(--color-obsidian)] shadow-[0_36px_100px_-24px_rgba(10,10,13,0.62)]"
              style={{ willChange: "transform, opacity" }}
            >
              {/* Top Architectural Header Bar */}
              <div className="flex items-center justify-between border-b border-[#111216]/12 px-5 py-3.5 md:px-7 md:py-4">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#111216]/55">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]" />
                  <span className="numeric font-semibold text-[var(--color-red-pantone)]">
                    {activeDossier.groupIndex}
                  </span>
                  <span>{activeDossier.groupTitle}</span>
                  <span className="text-[#111216]/25">·</span>
                  <span className="numeric text-[#111216]/75">
                    0{activeDossier.siblingIdx + 1}/0{activeDossier.siblings.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={closeDossier}
                  aria-label="Close brand dossier"
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#111216]/60 transition-colors hover:text-[var(--color-red-pantone)]"
                >
                  <span>Close</span>
                  <span aria-hidden="true" className="text-[15px] leading-none">
                    ×
                  </span>
                </button>
              </div>

              {/* Animated Content Body (cross-springs cleanly when stepping Prev/Next) */}
              <div
                key={`${activeDossier.brand.id}-${contentSwapKey}`}
                className={`px-5 py-6 md:px-7 md:py-7 ${
                  contentSwapKey > 0 ? "l7-dossier-swap" : ""
                }`}
              >
                {/* Logo Vector Plate + Role / Identity Header */}
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                  {/* Claude-Style Vector Framed Logo Plate */}
                  <div className="relative flex h-[96px] w-full shrink-0 items-center justify-center border border-[#111216]/16 bg-white/75 px-5 sm:h-[112px] sm:w-[196px]">
                    <span
                      aria-hidden="true"
                      className="l7-dossier-handle -left-[3.5px] -top-[3.5px]"
                    />
                    <span
                      aria-hidden="true"
                      className="l7-dossier-handle -right-[3.5px] -top-[3.5px]"
                    />
                    <span
                      aria-hidden="true"
                      className="l7-dossier-handle -bottom-[3.5px] -left-[3.5px]"
                    />
                    <span
                      aria-hidden="true"
                      className="l7-dossier-handle -bottom-[3.5px] -right-[3.5px]"
                    />
                    <img
                      src={activeDossier.brand.logoSrc}
                      alt={activeDossier.brand.name}
                      draggable={false}
                      style={
                        {
                          maxHeight: `${Math.min(
                            62,
                            Math.round(activeDossier.brand.displayHeight * 1.04)
                          )}px`,
                        } as React.CSSProperties
                      }
                      className="w-auto max-w-[148px] select-none object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-red-pantone)]">
                      {activeDossier.brand.year} · {activeDossier.brand.context}
                    </p>
                    <h3 className="display mt-1.5 text-[clamp(30px,4.5vw,44px)] leading-[0.96] tracking-[-0.015em] text-[var(--color-obsidian)]">
                      {activeDossier.brand.name}
                    </h3>
                    <p className="mt-1.5 text-[14px] font-semibold text-[#111216]/78 md:text-[15px]">
                      {activeDossier.brand.role}
                    </p>
                  </div>
                </div>

                {/* Editorial Summary */}
                <p className="mt-5 text-[14.5px] leading-[1.6] text-[#111216]/72 md:mt-6 md:text-[15.5px]">
                  {activeDossier.brand.summary}
                </p>

                {/* Crisp Swiss Hairline Deliverables */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#111216]/10 pt-4">
                  <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#111216]/40">
                    Scope
                  </span>
                  {activeDossier.brand.deliverables.map((item) => (
                    <span
                      key={item}
                      className="border border-[#111216]/14 bg-white/60 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#111216]/80"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer Action & Sibling Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#111216]/12 bg-[#EFECE5]/65 px-5 py-4 md:px-7">
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => stepSibling(-1)}
                    className="cursor-pointer font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111216]/65 transition-colors hover:text-[var(--color-obsidian)]"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSibling(1)}
                    className="cursor-pointer font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111216]/65 transition-colors hover:text-[var(--color-red-pantone)]"
                  >
                    Next →
                  </button>
                </div>

                {activeDossier.brand.actionHref &&
                  activeDossier.brand.actionLabel && (
                    <RisingDomePill
                      variant="obsidian"
                      onClick={() =>
                        handleActionClick(activeDossier.brand.actionHref!)
                      }
                      className="!px-6 !py-3 !text-[12px]"
                    >
                      {activeDossier.brand.actionLabel} →
                    </RisingDomePill>
                  )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
