"use client";

import React from "react";
import {
  L7Monogram,
  Lamsia7Wordmark,
  SlantedHamburger,
} from "@/components/brand/BrandMarks";
import { TransitionLink } from "./TransitionProvider";

interface DualClippedHeaderProps {
  onOpenMenu: () => void;
  menuOpen: boolean;
}

export function DualClippedHeader({
  onOpenMenu,
  menuOpen,
}: DualClippedHeaderProps) {
  return (
    <>
      <header
        data-nav="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex h-[80px] items-center justify-between px-6 py-5 md:h-[104px] md:px-[calc(var(--page-x)+3rem)] md:py-7"
        style={{
          color: "var(--logo-color)",
          transition: "color 1s var(--ease-editorial)",
        }}
      >
        <TransitionLink
          href="/"
          data-nav-logo
          aria-label="LAMSIA7 Home"
          className="pointer-events-auto inline-flex items-center transition-all duration-500"
        >
          <L7Monogram className="h-9 w-auto md:h-11" />
        </TransitionLink>

        <div
          data-nav-wordmark
          className="pointer-events-none fixed left-1/2 top-0 z-50 -translate-x-1/2 py-7 transition-all duration-500 md:py-9"
          style={{
            transform: "translateX(-50%) scale(calc(1 - var(--wipe, 0) * 0.18))",
          }}
        >
          <Lamsia7Wordmark />
        </div>

        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          className="group/burger pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-end"
          style={{ filter: "var(--hamburger-halo)" }}
        >
          <SlantedHamburger />
        </button>
      </header>

      <div
        aria-hidden="true"
        data-home-wipe-nav
        className="l7-wipe-nav pointer-events-none fixed inset-x-0 top-0 z-[91] flex h-[80px] items-center justify-between px-6 py-5 md:h-[104px] md:px-[calc(var(--page-x)+3rem)] md:py-7"
        style={{
          color: "var(--wipe-duplicate-nav-color, var(--color-cotton))",
        }}
      >
        <div data-nav-logo className="inline-flex items-center">
          <L7Monogram className="h-9 w-auto md:h-11" />
        </div>

        <div
          data-nav-wordmark
          className="fixed left-1/2 top-0 -translate-x-1/2 py-7 transition-all duration-500 md:py-9"
          style={{
            transform: "translateX(-50%) scale(calc(1 - var(--wipe, 0) * 0.18))",
          }}
        >
          <Lamsia7Wordmark />
        </div>

        <div className="flex h-11 w-11 items-center justify-end">
          <SlantedHamburger />
        </div>
      </div>
    </>
  );
}
