"use client";

import React, { useState } from "react";
import { CV_BRAND_LOGOS, type BrandLogoItem } from "@/data/campaigns";

function OpticalLogoItem({
  brand,
  scale = 1,
  tone = "light",
}: {
  brand: BrandLogoItem;
  scale?: number;
  tone?: "light" | "dark";
}) {
  const [missing, setMissing] = useState(false);
  const computedH = Math.round(brand.opticalHeight * scale);
  const resolvedSrc =
    tone === "dark"
      ? brand.logoSrc.replace("/logos/", "/logos-black/")
      : brand.logoSrc;

  return (
    <div
      className={`mr-[clamp(44px,5.5vw,108px)] flex shrink-0 items-center justify-center transition-all duration-300 hover:opacity-100 ${
        tone === "dark" ? "opacity-75" : "opacity-60"
      }`}
      style={{
        transform: brand.opticalOffsetY
          ? `translateY(${brand.opticalOffsetY}px)`
          : undefined,
      }}
    >
      {!missing ? (
        <img
          src={resolvedSrc}
          alt={brand.name}
          loading="lazy"
          onError={() => setMissing(true)}
          style={{ height: `${computedH}px` }}
          className="w-auto max-w-[165px] object-contain"
        />
      ) : (
        <span
          className={`display whitespace-nowrap tracking-[0.07em] ${
            tone === "dark"
              ? "text-[var(--color-obsidian)]"
              : "text-[var(--color-cotton)]"
          }`}
          style={{ fontSize: `${Math.round(21 * scale)}px` }}
        >
          {brand.name}
        </span>
      )}
    </div>
  );
}

export function OpticalBrandMarquee({
  scale = 1,
  tone = "light",
  className = "",
}: {
  scale?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  const items = [...CV_BRAND_LOGOS, ...CV_BRAND_LOGOS];

  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="l7-brand-marquee-track">
        {items.map((brand, idx) => (
          <OpticalLogoItem
            key={`${brand.id}-${idx}`}
            brand={brand}
            scale={scale}
            tone={tone}
          />
        ))}
      </div>
    </div>
  );
}
