"use client";

import React, { useEffect, useRef, useState } from "react";
import { stepSpring, type SpringState } from "@/lib/spring";

const CURSOR_SPRING = { stiffness: 360, damping: 28, mass: 1 };
const SCALE_SPRING = { stiffness: 420, damping: 24, mass: 1 };

interface ClickRing {
  id: number;
  x: number;
  y: number;
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [interactive, setInteractive] = useState(false);
  const [active, setActive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [rings, setRings] = useState<ClickRing[]>([]);

  const labelRef = useRef("");
  const interactiveRef = useRef(false);
  const pressedRef = useRef(false);
  const activeRef = useRef(false);
  const ringSeqRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const target = { x: -120, y: -120 };
    let springX: SpringState = { value: -120, velocity: 0 };
    let springY: SpringState = { value: -120, velocity: 0 };
    let springScale: SpringState = { value: 1, velocity: 0 };
    let springOffset: SpringState = { value: 0, velocity: 0 };
    let hasMoved = false;
    let rafId = 0;
    let lastNow = performance.now();
    const ringTimers = new Set<number>();

    const updateTargetMeta = (elTarget: EventTarget | null) => {
      const bodyCursor = document.body.getAttribute("data-cursor");
      if (bodyCursor) {
        if (labelRef.current !== bodyCursor) {
          labelRef.current = bodyCursor;
          setLabel(bodyCursor);
        }
        if (interactiveRef.current) {
          interactiveRef.current = false;
          setInteractive(false);
        }
        return;
      }

      const node = elTarget instanceof Element ? elTarget : null;
      const customEl = node?.closest("[data-cursor]");
      const nextLabel = customEl?.getAttribute("data-cursor") || "";

      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
      }

      const isInteractive =
        !nextLabel &&
        Boolean(
          node?.closest(
            'a[href], button:not(:disabled), [role="button"], [role="tab"], input, select, textarea'
          )
        );
      if (isInteractive !== interactiveRef.current) {
        interactiveRef.current = isInteractive;
        setInteractive(isInteractive);
      }
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        springX = { value: e.clientX, velocity: 0 };
        springY = { value: e.clientY, velocity: 0 };
        activeRef.current = true;
        setActive(true);
      }

      updateTargetMeta(e.target);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pressedRef.current = true;
      setPressed(true);

      if (!reducedMotion) {
        const id = ++ringSeqRef.current;
        setRings((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
        const t = window.setTimeout(() => {
          setRings((prev) => prev.filter((r) => r.id !== id));
          ringTimers.delete(t);
        }, 360);
        ringTimers.add(t);
      }
    };

    const onUp = () => {
      pressedRef.current = false;
      setPressed(false);
      if (hasMoved) {
        requestAnimationFrame(() => {
          if (!activeRef.current) return;
          updateTargetMeta(document.elementFromPoint(target.x, target.y));
        });
      }
    };

    const onLeaveWindow = () => {
      activeRef.current = false;
      setActive(false);
      pressedRef.current = false;
      setPressed(false);
    };

    let scrollCheckQueued = false;
    const onScroll = () => {
      if (!hasMoved || scrollCheckQueued) return;
      scrollCheckQueued = true;
      requestAnimationFrame(() => {
        scrollCheckQueued = false;
        if (!activeRef.current) return;
        const under = document.elementFromPoint(target.x, target.y);
        updateTargetMeta(under);
      });
    };

    const animate = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const hasPill = labelRef.current.length > 0;
      const targetScale = pressedRef.current
        ? 0.84
        : hasPill
          ? 1
          : interactiveRef.current
            ? 1.55
            : 1;
      const targetOffset = hasPill ? 16 : 0;

      if (reducedMotion) {
        springX = { value: target.x, velocity: 0 };
        springY = { value: target.y, velocity: 0 };
        springScale = { value: targetScale, velocity: 0 };
        springOffset = { value: targetOffset, velocity: 0 };
      } else {
        springX = stepSpring(springX, target.x, dt, CURSOR_SPRING);
        springY = stepSpring(springY, target.y, dt, CURSOR_SPRING);
        springScale = stepSpring(springScale, targetScale, dt, SCALE_SPRING);
        springOffset = stepSpring(springOffset, targetOffset, dt, CURSOR_SPRING);
      }

      const el = cursorRef.current;
      if (el) {
        const tilt =
          hasPill && !reducedMotion
            ? Math.max(-7.5, Math.min(7.5, springX.velocity * 0.006))
            : 0;
        const tx = springX.value + springOffset.value;
        const ty = springY.value + springOffset.value;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(
          2
        )}px, 0) translate3d(${hasPill ? "0%" : "-50%"}, ${
          hasPill ? "0%" : "-50%"
        }, 0) rotate(${tilt.toFixed(2)}deg) scale(${springScale.value.toFixed(
          3
        )})`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeaveWindow);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeaveWindow);
      cancelAnimationFrame(rafId);
      ringTimers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const isPill = label.length > 0;

  return (
    <>
      <div
        ref={cursorRef}
        data-interaction-cursor
        data-mode={isPill ? "pill" : interactive ? "interactive" : "dot"}
        data-visible={active}
        data-pressed={pressed}
        aria-hidden="true"
        className={
          isPill
            ? "flex h-9 min-w-16 items-center justify-center rounded-full border border-[#111216]/12 bg-[var(--color-cotton)] px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-obsidian)] shadow-[0_10px_28px_rgba(0,0,0,0.34)] transition-[opacity,background-color,color,padding] duration-150"
            : interactive
              ? "h-3.5 w-3.5 rounded-full border border-white bg-transparent mix-blend-difference transition-[opacity,width,height,border-color] duration-150"
              : "h-2 w-2 rounded-full bg-white mix-blend-difference transition-[opacity,width,height] duration-150"
        }
        style={{
          opacity: active ? 1 : 0,
          visibility: active ? "visible" : "hidden",
        }}
      >
        {isPill ? label : null}
      </div>

      {rings.map((ring) => (
        <span
          key={ring.id}
          aria-hidden="true"
          className="l7-cursor-ring"
          style={{
            left: `${ring.x}px`,
            top: `${ring.y}px`,
          }}
        />
      ))}
    </>
  );
}

