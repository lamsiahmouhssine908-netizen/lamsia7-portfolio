"use client";

import React from "react";

interface IconProps {
  className?: string;
}

export function L7Monogram({ className = "h-10 w-auto" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M17.2 7.5L29.6 2L22.1 39.2L31.4 36.6L29.5 46.8L6.2 53.5L11.4 27.6L19.4 20.4L12.6 24.4L15.1 12.1L17.2 7.5Z"
        fill="currentColor"
      />
      <path
        d="M32.4 7.8L57.8 2L51.3 33.4L44.2 39.4L50.3 36.2L47.9 47.4L34.6 53.5L41.8 18.2L30.2 21.1L32.4 7.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Lamsia7Wordmark({ className = "" }: IconProps) {
  return (
    <span
      className={`display select-none text-[15px] leading-none tracking-[0.22em] md:text-[18px] ${className}`}
    >
      LAMSIA<span className="text-[var(--color-red-pantone)]">7</span>
    </span>
  );
}

export function SlantedHamburger({
  className = "h-3 md:h-3.5 w-auto",
}: IconProps) {
  return (
    <svg
      viewBox="0 0 30 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        className="hamburger-bar hamburger-bar--top"
        d="M8.541 0.000 L29.896 0.000 L27.010 4.040 L5.655 4.040 Z"
        fill="currentColor"
      />
      <path
        className="hamburger-bar hamburger-bar--bot"
        d="M2.886 8.888 L24.241 8.888 L21.355 12.928 L0.000 12.928 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SlantedClose({
  className = "h-3 md:h-3.5 w-auto",
}: IconProps) {
  return (
    <svg
      viewBox="0 0 30 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5.000 -0.458 L18.646 13.027 L24.023 12.985 L10.377 -0.500 Z"
        fill="currentColor"
      />
      <path
        d="M10.377 13.026 L24.023 -0.458 L18.646 -0.500 L5.000 12.985 Z"
        fill="currentColor"
      />
    </svg>
  );
}
