"use client";

import { useEffect } from "react";

interface ScrollVelocityOptions {
  maxSkew?: number;
  sensitivity?: number;
  lerp?: number;
}

export function useScrollVelocity({
  maxSkew = 4.2,
  sensitivity = 0.085,
  lerp = 0.12,
}: ScrollVelocityOptions = {}) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.style.setProperty("--scroll-skew", "0deg");
      return;
    }

    let rafId = 0;
    let lastY = window.scrollY;
    let smoothedSkew = 0;

    const tick = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastY;
      lastY = currentY;

      const rawSkew = Math.max(
        -maxSkew,
        Math.min(maxSkew, deltaY * sensitivity)
      );

      smoothedSkew += (rawSkew - smoothedSkew) * lerp;
      if (Math.abs(smoothedSkew) < 0.015) smoothedSkew = 0;

      document.documentElement.style.setProperty(
        "--scroll-skew",
        `${smoothedSkew.toFixed(3)}deg`
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.style.setProperty("--scroll-skew", "0deg");
    };
  }, [maxSkew, sensitivity, lerp]);
}
