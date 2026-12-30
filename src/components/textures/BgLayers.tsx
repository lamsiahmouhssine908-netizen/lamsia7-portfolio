"use client";

import React from "react";

const PEBBLE_SVG = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
    <filter id='p'>
      <feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/>
      <feColorMatrix type='saturate' values='0'/>
      <feComponentTransfer>
        <feFuncA type='linear' slope='0.09'/>
      </feComponentTransfer>
    </filter>
    <rect width='100%' height='100%' filter='url(#p)'/>
  </svg>`
);

const LEATHER_SVG = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280'>
    <filter id='l'>
      <feTurbulence type='turbulence' baseFrequency='0.14' numOctaves='4' stitchTiles='stitch'/>
      <feColorMatrix type='saturate' values='0'/>
      <feComponentTransfer>
        <feFuncA type='linear' slope='0.16'/>
      </feComponentTransfer>
    </filter>
    <rect width='100%' height='100%' filter='url(#l)'/>
  </svg>`
);

export function BgLayers() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--color-obsidian) calc(var(--fdp, 0) * 100%), var(--theme-bg))",
          transition: "background-color 1s var(--ease-editorial)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${PEBBLE_SVG}")`,
          backgroundRepeat: "repeat",
          backgroundSize: "var(--pebble-tile)",
          mixBlendMode: "screen",
          opacity: "calc(var(--pebble-screen-opacity, 0) * (1 - var(--fdp, 0)))",
          transition: "opacity 1s var(--ease-editorial)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${PEBBLE_SVG}")`,
          backgroundRepeat: "repeat",
          backgroundSize: "var(--pebble-tile)",
          mixBlendMode: "multiply",
          opacity:
            "calc(var(--pebble-multiply-opacity, 1) * (1 - var(--fdp, 0)))",
          transition: "opacity 1s var(--ease-editorial)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${LEATHER_SVG}")`,
          backgroundRepeat: "repeat",
          backgroundSize: "var(--leather-tile)",
          mixBlendMode: "overlay",
          opacity: "var(--fdp, 0)",
          transition: "opacity var(--footer-fade) var(--ease-editorial)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 85% 65% at 78% 12%, rgba(255, 252, 245, 0.75) 0%, rgba(255, 252, 245, 0) 68%), radial-gradient(ellipse 70% 60% at 15% 88%, rgba(217, 38, 38, 0.08) 0%, transparent 70%)",
          mixBlendMode: "soft-light",
          opacity: "var(--light-wash-opacity, 0)",
          transition: "opacity 1s var(--ease-editorial)",
        }}
      />
    </div>
  );
}
