"use client";

import React, { useEffect, useRef, useState } from "react";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { OpticalBrandMarquee } from "@/components/ui/OpticalBrandMarquee";
import { ContactModal } from "@/components/chrome/ContactModal";
import { TransitionLink } from "@/components/chrome/TransitionProvider";
import { setDocumentTheme, setRootCssVar } from "@/hooks/useScrollCssVars";

const FOOTER_LINKS = [
  { label: "HOME", href: "/" },
  { label: "TRACK RECORD", href: "/#track-record" },
  { label: "MANIFESTO", href: "/#manifesto" },
  { label: "CAMPAIGNS", href: "/#campaigns" },
  { label: "SYSTEMS", href: "/#systems" },
  { label: "CULTURE", href: "/#culture" },
  { label: "DOSSIER", href: "/#dossier" },
  { label: "INQUIRIES", href: "#contact" },
];

export function SteppedGlassFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [mascotErr, setMascotErr] = useState(false);
  const [bgErr, setBgErr] = useState(false);
  const [lockupErr, setLockupErr] = useState(false);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        const active = entry.isIntersecting && entry.intersectionRatio > 0.2;
        setRootCssVar("--fdp", active ? 1 : 0);
        if (active) {
          document.documentElement.setAttribute("data-footer-active", "true");
          setDocumentTheme("tech-light");
        } else {
          document.documentElement.removeAttribute("data-footer-active");
        }
      },
      { threshold: [0.1, 0.25, 0.5] }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
      setRootCssVar("--fdp", 0);
      document.documentElement.removeAttribute("data-footer-active");
    };
  }, []);

  return (
    <>
      <footer id="contact" ref={footerRef} data-footer className="l7-footer">
        {/* PURE WHITE STUDIO BACKDROP WITH FULL-BLEED 16:9 PORTRAIT */}
        <div aria-hidden="true" className="l7-footer-backdrop">
          {!bgErr && (
            <img
              src="/images/footer-bg.webp"
              alt=""
              onError={() => setBgErr(true)}
              className="hidden h-full w-full object-cover object-left-bottom md:block"
            />
          )}

          {/* Subtle right-side pure-white feather ensuring crisp obsidian readability at all desktop aspect ratios */}
          <div
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 44%, rgba(255,255,255,0.68) 57%, rgba(255,255,255,0.96) 69%, rgba(255,255,255,1) 100%)",
            }}
          />
        </div>

        {/* MOBILE FULL-BLEED 16:9 STUDIO PORTRAIT HEADER (UNOBSTRUCTED) */}
        <div className="relative z-[6] block w-full overflow-hidden bg-white pt-4 md:hidden">
          {!bgErr && (
            <div className="aspect-[16/9] w-full overflow-hidden">
              <img
                src="/images/footer-bg.webp"
                alt="Mouhssine Lamsiah (LA32)"
                onError={() => setBgErr(true)}
                className="h-full w-full object-cover object-[22%_top]"
              />
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent"
          />
        </div>

        {/* RIGHT-ALIGNED BLACK EDITORIAL COLUMN (DESKTOP) / CLEAN WHITE STACK (MOBILE) */}
        <div
          data-footer-center
          className="page-gutter relative z-[10] flex w-full flex-col justify-between pb-20 pt-4 md:h-full md:pb-[74px] md:pt-[76px]"
        >
          <div className="flex w-full flex-col justify-between gap-6 md:ml-auto md:h-full md:w-[48%] lg:w-[45%]">
            {/* TOP LOCKUP & EDITION BAR */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--color-obsidian)]/12 pb-4">
              <TransitionLink
                href="/"
                aria-label="LAMSIA7 Home"
                className="inline-flex items-center"
              >
                {!lockupErr ? (
                  <img
                    src="/brand/lamsia7-lockup-light.png"
                    alt="LAMSIA7"
                    onError={() => setLockupErr(true)}
                    className="h-11 w-auto object-contain md:h-14"
                  />
                ) : (
                  <span className="display text-3xl tracking-[0.12em] text-[var(--color-obsidian)]">
                    LAMSIA
                    <span className="text-[var(--color-red-pantone)]">7</span>
                  </span>
                )}
              </TransitionLink>

              <div className="flex items-center gap-3">
                <span className="eyebrow hidden text-[10px] text-[var(--color-obsidian)]/60 sm:inline">
                  ED. 26 · CASABLANCA
                </span>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  data-cursor="EXPLORE"
                  aria-label="Open LAMSIA7 contact card"
                  className="l7-footer-float-badge flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--color-obsidian)]/12 bg-white shadow-[0_8px_22px_rgba(17,18,22,0.1)]"
                >
                  {!mascotErr ? (
                    <img
                      src="/brand/mascot-sticker.png"
                      alt="LAMSIA7 Sticker"
                      onError={() => setMascotErr(true)}
                      className="h-9 w-9 object-contain"
                    />
                  ) : (
                    <span className="font-display text-sm font-bold text-[var(--color-red-pantone)]">
                      L7
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* HERO BLACK DISPLAY HEADLINE & OBSIDIAN CTA */}
            <div className="my-auto py-2">
              <p className="eyebrow mb-3 text-[var(--color-red-pantone)]">
                AVAILABLE FOR COLLABORATIONS · REMOTE OK
              </p>

              <h2
                className="display text-[var(--color-obsidian)]"
                style={{
                  fontSize: "clamp(46px, calc(6.4 * var(--vu)), 88px)",
                  lineHeight: 0.96,
                }}
              >
                <span className="block">READY FOR THE</span>
                <span className="block">
                  NEXT{" "}
                  <span className="text-[var(--color-red-pantone)]">FRAME</span>
                </span>
              </h2>

              <div className="mt-7 md:mt-8">
                <RisingDomePill
                  variant="obsidian-hero"
                  cursorLabel="EXPLORE"
                  onClick={() => setContactOpen(true)}
                >
                  START A PROJECT
                </RisingDomePill>
              </div>
            </div>

            {/* LIGHT STEPPED-GLASS NAVIGATION & DIRECT CONTACT PANEL */}
            <aside
              data-footer-panel
              className="l7-footer-light-panel rounded-2xl border border-[var(--color-obsidian)]/12 bg-white/80 p-4 backdrop-blur-md md:p-5"
            >
              <nav
                aria-label="Footer navigation"
                className="flex flex-wrap gap-x-5 gap-y-2"
              >
                {FOOTER_LINKS.map((link) => (
                  <TransitionLink
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      if (link.label === "INQUIRIES") {
                        e.preventDefault();
                        setContactOpen(true);
                      }
                    }}
                    className="menu-link display w-fit"
                    style={{
                      fontSize: "clamp(17px, 1.45vw, 22px)",
                      lineHeight: 1.08,
                    }}
                  >
                    <span className="menu-link-lift text-[var(--color-obsidian)]">
                      {link.label}
                      <span
                        aria-hidden="true"
                        className="menu-link-fill text-[var(--color-red-pantone)]"
                      >
                        {link.label}
                      </span>
                    </span>
                  </TransitionLink>
                ))}
              </nav>

              <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[var(--color-obsidian)]/12 pt-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-obsidian)]/80">
                  <a
                    href="https://www.instagram.com/3141918_/"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--color-red-pantone)]"
                  >
                    IG
                  </a>
                  <a
                    href="https://www.linkedin.com/in/mouhssine-lamsiah-479b543a9"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--color-red-pantone)]"
                  >
                    IN
                  </a>
                  <a
                    href="https://github.com/lamsiahmouhssine908-netizen"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--color-red-pantone)]"
                  >
                    GH
                  </a>
                </div>

                <p className="font-mono text-[10.5px] leading-relaxed text-[var(--color-obsidian)]/65">
                  © 2026 Mouhssine Lamsiah (LA32) ·{" "}
                  <a
                    href="tel:+212780024018"
                    className="numeric font-medium text-[var(--color-obsidian)] underline decoration-[var(--color-obsidian)]/25 underline-offset-2 transition-colors hover:text-[var(--color-red-pantone)]"
                  >
                    +212 780 024 018
                  </a>
                </p>
              </div>
            </aside>
          </div>
        </div>

        {/* BOTTOM MONOCHROME BLACK BRAND MARQUEE RIBBON */}
        <div className="l7-footer-marquee pointer-events-none absolute inset-x-0 bottom-0 z-[12] flex h-[54px] items-center overflow-hidden border-t border-[var(--color-obsidian)]/10 bg-white/88 backdrop-blur-sm md:h-[58px]">
          <OpticalBrandMarquee tone="dark" scale={0.72} className="w-full" />
        </div>
      </footer>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}
