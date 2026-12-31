"use client";

import React from "react";
import { foley } from "@/lib/foleyAudio";

type PillVariant = "cotton" | "obsidian" | "red-hero" | "obsidian-hero";

interface RisingDomePillProps {
  children: React.ReactNode;
  variant?: PillVariant;
  type?: "button" | "submit" | "reset";
  href?: string;
  onClick?: () => void;
  className?: string;
  cursorLabel?: string;
}

const VARIANT_STYLES: Record<
  PillVariant,
  { container: string; dome: string; label: string }
> = {
  cotton: {
    container:
      "px-8 py-4 text-[14px] bg-[var(--color-cotton)] text-[var(--color-obsidian)] hover:shadow-[0_12px_34px_-12px_rgba(217,38,38,0.55)]",
    dome: "bg-[var(--color-red-pantone)]",
    label: "group-hover/btn:text-[var(--color-cotton)]",
  },
  obsidian: {
    container:
      "px-8 py-4 text-[14px] bg-[var(--color-obsidian)] text-[var(--color-cotton)] hover:shadow-[0_12px_34px_-12px_rgba(217,38,38,0.5)]",
    dome: "bg-[var(--color-red-pantone)]",
    label: "group-hover/btn:text-[var(--color-cotton)]",
  },
  "obsidian-hero": {
    container:
      "px-10 py-[18px] md:px-14 md:py-6 text-[16px] md:text-[19px] bg-[var(--color-obsidian)] text-[var(--color-cotton)] hover:shadow-[0_16px_42px_-12px_rgba(217,38,38,0.55)]",
    dome: "bg-[var(--color-red-pantone)]",
    label: "group-hover/btn:text-[var(--color-cotton)]",
  },
  "red-hero": {
    container:
      "px-14 py-[22px] md:px-20 md:py-8 text-[20px] md:text-[24px] bg-[var(--color-red-pantone)] text-[var(--color-cotton)] hover:shadow-[0_16px_42px_-12px_rgba(248,247,243,0.4)]",
    dome: "bg-[var(--color-cotton)]",
    label: "group-hover/btn:text-[var(--color-obsidian)]",
  },
};

export function RisingDomePill({
  children,
  variant = "cotton",
  type = "button",
  href,
  onClick,
  className = "",
  cursorLabel,
}: RisingDomePillProps) {
  const styles = VARIANT_STYLES[variant];
  const combinedClass = `group/btn l7-pill ${styles.container} ${className}`;

  const handleMouseEnter = () => foley.playHoverTick();

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    el.style.setProperty("--mag-x", `${(nx * 7).toFixed(2)}px`);
    el.style.setProperty("--mag-y", `${(ny * 5).toFixed(2)}px`);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--mag-x", "0px");
    el.style.setProperty("--mag-y", "0px");
  };

  const handleClick = () => {
    foley.playSpringPop(1.06);
    onClick?.();
  };

  const content = (
    <>
      <span aria-hidden="true" className={`l7-pill__dome ${styles.dome}`} />
      <span className={`l7-pill__label ${styles.label}`}>{children}</span>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        onMouseEnter={handleMouseEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        className={combinedClass}
        data-cursor={cursorLabel}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onMouseEnter={handleMouseEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className={combinedClass}
      data-cursor={cursorLabel}
    >
      {content}
    </button>
  );
}

