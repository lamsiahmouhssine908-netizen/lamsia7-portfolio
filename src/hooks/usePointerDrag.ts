"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";

interface UsePointerDragOptions {
  autoSpeed?: number;
  friction?: number;
}

export function usePointerDrag({
  autoSpeed = 0.45,
  friction = 0.93,
}: UsePointerDragOptions = {}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const movedDistanceRef = useRef(0);
  const lastXRef = useRef(0);
  const pausedRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const track = trackRef.current;
      if (track) {
        const halfWidth = track.scrollWidth / 2;

        if (!draggingRef.current) {
          if (Math.abs(velocityRef.current) > 0.08) {
            offsetRef.current += velocityRef.current;
            velocityRef.current *= friction;
          } else if (!pausedRef.current) {
            offsetRef.current -= autoSpeed;
          }
        }

        if (halfWidth > 0) {
          if (offsetRef.current <= -halfWidth) {
            offsetRef.current += halfWidth;
          } else if (offsetRef.current > 0) {
            offsetRef.current -= halfWidth;
          }
        }

        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpeed, friction]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    lastXRef.current = e.clientX;
    movedDistanceRef.current = 0;
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    movedDistanceRef.current += Math.abs(dx);
    offsetRef.current += dx;
    velocityRef.current = dx * 0.85;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const setPaused = (val: boolean) => {
    pausedRef.current = val;
  };

  const wasClick = () => movedDistanceRef.current < 8;

  return {
    trackRef,
    isDragging,
    setPaused,
    wasClick,
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
