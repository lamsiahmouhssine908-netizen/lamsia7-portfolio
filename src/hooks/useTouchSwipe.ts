"use client";

import type React from "react";
import { useRef } from "react";

interface UseTouchSwipeOptions {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  thresholdPx?: number;
}

export function useTouchSwipe({
  onSwipeLeft,
  onSwipeRight,
  thresholdPx = 44,
}: UseTouchSwipeOptions) {
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    startRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!startRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;

    const dx = t.clientX - startRef.current.x;
    const dy = t.clientY - startRef.current.y;
    startRef.current = null;

    if (Math.abs(dx) >= thresholdPx && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) onSwipeLeft();
      else onSwipeRight();
    }
  };

  return { onTouchStart, onTouchEnd };
}
