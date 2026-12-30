"use client";

import React, { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const pillRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;

      const bodyCursor = document.body.getAttribute("data-cursor");
      if (bodyCursor) {
        setLabel(bodyCursor);
        setVisible(true);
        return;
      }

      const el = (e.target as HTMLElement | null)?.closest("[data-cursor]");
      const nextLabel = el?.getAttribute("data-cursor") || "";
      if (nextLabel) {
        setLabel(nextLabel);
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    const onLeaveWindow = () => setVisible(false);

    const animate = () => {
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;

      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${current.x + 14}px, ${
          current.y + 14
        }px, 0) scale(${pillRef.current.dataset.visible === "true" ? 1 : 0.85})`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeaveWindow);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeaveWindow);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={pillRef}
      data-interaction-cursor
      data-visible={visible}
      aria-hidden="true"
      className="flex h-9 min-w-16 items-center justify-center rounded-full bg-[var(--color-cotton)] px-4 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--color-obsidian)] shadow-lg transition-opacity duration-200"
      style={{
        opacity: visible ? 1 : 0,
        visibility: visible ? "visible" : "hidden",
      }}
    >
      {label}
    </div>
  );
}
