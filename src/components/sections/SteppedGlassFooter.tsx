"use client";

import React, { useEffect, useRef, useState } from "react";
import { L7Monogram } from "@/components/brand/BrandMarks";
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
  const [portraitErr, setPortraitErr] = useState(false);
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
          setDocumentTheme("tone-dark");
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
        <svg
          width="0"
          height="0"
          className="pointer-events-none absolute"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="l7-footer-notch-clip" clipPathUnits="objectBoundingBox">
              <path d="M 0.0571 0 L 0.7484 0 C 0.78 0 0.8056 0.0105 0.8056 0.0235 L 0.8056 0.4473 C 0.8056 0.4575 0.8215 0.4665 0.845 0.4697 L 0.9606 0.4853 C 0.9841 0.4884 1 0.4975 1 0.5076 L 1 0.9765 C 1 0.9895 0.9744 1 0.9429 1 L 0.0571 1 C 0.0256 1 0 0.9895 0 0.9765 L 0 0.0235 C 0 0.0105 0.0256 0 0.0571 0 Z" />
            </clipPath>
          </defs>
        </svg>

        <div aria-hidden="true" className="l7-footer-backdrop" />

        <aside
          data-footer-panel
          className="l7-footer-panel-wrap absolute inset-y-4 left-[calc(var(--page-x)+16px)] z-[10] hidden md:block"
          style={{ width: "clamp(280px, calc(var(--page-w) * 0.215), 390px)" }}
        >
          <div
            data-footer-panel-surface
            className="l7-footer-panel-surface relative flex h-full w-full flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between pr-12">
              <TransitionLink href="/" aria-label="Back to top">
                <L7Monogram className="h-9 w-auto text-[var(--color-cotton)]" />
              </TransitionLink>
              <span className="eyebrow text-[10px] text-[var(--color-red-pantone)]">
                ED. 26
              </span>
            </div>

            <nav
              aria-label="Footer navigation"
              className="my-auto flex flex-col gap-1.5 py-4"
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
                    fontSize: "clamp(22px, 2vw, 30px)",
                    lineHeight: 0.96,
                  }}
                >
                  <span className="menu-link-lift text-[var(--color-paper-warm)]">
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

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              data-cursor="EXPLORE"
              aria-label="Open LAMSIA7 contact card"
              className="l7-footer-float-badge absolute right-3 top-[43%] flex h-[68px] w-[68px] cursor-pointer items-center justify-center"
            >
              {!mascotErr ? (
                <img
                  src="/brand/mascot-sticker.png"
                  alt="LAMSIA7 Sticker"
                  onError={() => setMascotErr(true)}
                  className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]"
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--color-cotton)] bg-[var(--color-red-pantone)] font-display text-xl font-bold text-[var(--color-cotton)] shadow-lg">
                  L7
                </span>
              )}
            </button>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
                <a
                  href="https://www.instagram.com/3141918_/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-red-pantone)]"
                >
                  IG
                </a>
                <a
                  href="https://www.linkedin.com/in/mouhssine-lamsiah-479b543a9"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-red-pantone)]"
                >
                  IN
                </a>
                <a
                  href="https://github.com/lamsiahmouhssine908-netizen"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-red-pantone)]"
                >
                  GH
                </a>
              </div>
              <p className="font-mono text-[10px] leading-relaxed text-white/45">
                © 2026 Mouhssine Lamsiah (LA32)
                <br />
                Casablanca ·{" "}
                <a
                  href="tel:+212780024018"
                  className="numeric hover:text-[var(--color-red-pantone)]"
                >
                  +212 780 024 018
                </a>
              </p>
            </div>
          </div>
        </aside>

        <div
          data-footer-center
          className="relative z-[8] flex h-full w-full flex-col items-start justify-end px-6 pb-[88px] pt-20 text-left md:items-center md:justify-center md:px-12 md:pb-14 md:text-center"
        >
          <div className="mb-5">
            {!lockupErr ? (
              <img
                src="/brand/lamsia7-lockup-dark.png"
                alt="LAMSIA7"
                onError={() => setLockupErr(true)}
                className="h-16 w-auto object-contain md:h-24"
              />
            ) : (
              <span className="display text-3xl tracking-[0.16em] text-[var(--color-cotton)] md:text-4xl">
                LAMSIA<span className="text-[var(--color-red-pantone)]">7</span>
              </span>
            )}
          </div>

          <h2 className="display display-lg text-[var(--color-cotton)]">
            <span className="block">READY FOR THE</span>
            <span className="block">
              NEXT <span className="text-[var(--color-red-pantone)]">FRAME</span>
            </span>
          </h2>

          <div className="mt-9 md:mt-11">
            <RisingDomePill
              variant="red-hero"
              cursorLabel="EXPLORE"
              onClick={() => setContactOpen(true)}
            >
              START A PROJECT
            </RisingDomePill>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="l7-footer-portrait pointer-events-none absolute bottom-0 right-[calc(var(--page-x)+1vw)] z-[6] h-[86%] md:h-[92%]"
        >
          {!portraitErr ? (
            <img
              src="/images/footer-portrait.png"
              alt=""
              onError={() => setPortraitErr(true)}
              className="h-full w-auto object-contain object-bottom drop-shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
            />
          ) : (
            <div className="flex h-full w-[260px] items-end justify-end pb-20 pr-6 opacity-15">
              <L7Monogram className="h-64 w-auto text-[var(--color-cotton)]" />
            </div>
          )}
        </div>

        <div className="l7-footer-marquee pointer-events-none absolute inset-x-0 bottom-3 z-[4] flex h-[56px] items-center overflow-hidden md:h-[68px]">
          <OpticalBrandMarquee scale={0.78} className="w-full opacity-55" />
        </div>
      </footer>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}
