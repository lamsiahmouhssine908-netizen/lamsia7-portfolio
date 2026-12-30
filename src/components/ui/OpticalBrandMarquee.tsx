"use client";

import React, { useState } from "react";
import { CV_BRAND_LOGOS, type BrandLogoItem } from "@/data/campaigns";

function OpticalLogoItem({
  brand,
  scale = 1,
}: {
  brand: BrandLogoItem;
  scale?: number;
}) {
  const [missing, setMissing] = useState(false);
  const computedH = Math.round(brand.opticalHeight * scale);

  return (
    <div
      className="mr-[clamp(44px,5.5vw,108px)] flex shrink-0 items-center justify-center opacity-60 transition-all duration-300 hover:opacity-100"
      style={{
        transform: brand.opticalOffsetY
          ? `translateY(${brand.opticalOffsetY}px)`
          : undefined,
      }}
    >
      {!missing ? (
        <img
          src={brand.logoSrc}
          alt={brand.name}
          loading="lazy"
          onError={() => setMissing(true)}
          style={{ height: `${computedH}px` }}
          className="w-auto max-w-[165px] object-contain"
        />
      ) : (
        <span
          className="display whitespace-nowrap tracking-[0.07em] text-[var(--color-cotton)]"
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
  className = "",
}: {
  scale?: number;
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
          />
        ))}
      </div>
    </div>
  );
}
