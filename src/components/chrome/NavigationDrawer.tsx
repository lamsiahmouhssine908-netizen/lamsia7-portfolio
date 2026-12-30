"use client";

import React, { useEffect, useRef } from "react";
import { L7Monogram, SlantedClose } from "@/components/brand/BrandMarks";
import { TransitionLink } from "./TransitionProvider";
import { foley } from "@/lib/foleyAudio";

interface NavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

const ROW_ONE = [
  { label: "HOME", href: "/" },
  { label: "BRANDS", href: "/#brands" },
  { label: "TRACK RECORD", href: "/#track-record" },
  { label: "MANIFESTO", href: "/#manifesto" },
];

const ROW_TWO = [
  { label: "CAMPAIGNS", href: "/#campaigns" },
  { label: "SYSTEMS", href: "/#systems" },
  { label: "CULTURE", href: "/#culture" },
  { label: "DOSSIER", href: "/#dossier" },
  { label: "CONTACT", href: "/#contact" },
];

const ALL_LINKS = [...ROW_ONE, ...ROW_TWO];

export function NavigationDrawer({ open, onClose }: NavigationDrawerProps) {
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    foley.playCurtainWhoosh(open ? "in" : "out");
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const renderLink = (item: { label: string; href: string }, index: number) => (
    <TransitionLink
      key={item.label}
      href={item.href}
      onClick={onClose}
      onMouseEnter={() => foley.playHoverTick()}
      className="menu-link display text-[clamp(34px,13vw,64px)] leading-[1.02] md:text-[clamp(44px,6vw,84px)]"
      style={{
        opacity: open ? 1 : 0,
        transform: open ? "translate3d(0,0,0)" : "translate3d(0,26px,0)",
        transition: `opacity 520ms var(--ease-reveal) ${
          open ? 80 + index * 45 : 0
        }ms, transform 520ms var(--ease-reveal) ${
          open ? 80 + index * 45 : 0
        }ms`,
      }}
    >
      <span className="menu-link-lift text-[rgba(248,247,243,0.42)]">
        {item.label}
        <span
          aria-hidden="true"
          className="menu-link-fill text-[var(--color-cotton)]"
        >
          {item.label}
        </span>
      </span>
    </TransitionLink>
  );

  return (
    <nav
      id="site-navigation"
      aria-label="Primary Navigation"
      aria-hidden={!open}
      className={`fixed inset-0 z-[95] flex h-[100dvh] flex-col justify-between bg-[var(--color-ink)] px-6 py-5 text-[var(--color-cotton)] transition-all duration-500 md:px-[calc(var(--page-x)+3rem)] md:py-7 ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      <div className="relative z-10 flex h-[40px] items-center justify-between md:h-[48px]">
        <TransitionLink href="/" onClick={onClose} aria-label="LAMSIA7 Home">
          <L7Monogram className="h-9 w-auto text-[var(--color-cotton)] md:h-11" />
        </TransitionLink>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-11 w-11 cursor-pointer items-center justify-end text-[var(--color-cotton)] transition-transform duration-200 hover:scale-110"
        >
          <SlantedClose />
        </button>
      </div>

      <div className="relative z-10 my-auto flex flex-col items-start gap-3 md:items-center md:gap-5">
        <div className="flex flex-col items-start gap-2.5 md:hidden">
          {ALL_LINKS.map((item, i) => renderLink(item, i))}
        </div>

        <div className="hidden md:flex md:flex-wrap md:justify-center md:gap-x-12 md:gap-y-4">
          {ROW_ONE.map((item, i) => renderLink(item, i))}
        </div>
        <div className="hidden md:flex md:flex-wrap md:justify-center md:gap-x-12 md:gap-y-4">
          {ROW_TWO.map((item, i) => renderLink(item, i + ROW_ONE.length))}
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 md:flex-row md:items-center">
        <div className="label-sm flex flex-wrap gap-6 text-[rgba(248,247,243,0.65)]">
          <a
            href="https://www.instagram.com/3141918_/"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[var(--color-red-pantone)]"
          >
            INSTAGRAM
          </a>
          <a
            href="https://www.linkedin.com/in/mouhssine-lamsiah-479b543a9"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[var(--color-red-pantone)]"
          >
            LINKEDIN
          </a>
          <a
            href="https://github.com/lamsiahmouhssine908-netizen"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[var(--color-red-pantone)]"
          >
            GITHUB
          </a>
        </div>

        <p className="eyebrow text-[rgba(248,247,243,0.45)]">
          © 2026 MOUHSSINE LAMSIAH (LA32) · EDITION 2026 · CASABLANCA
        </p>
      </div>
    </nav>
  );
}
