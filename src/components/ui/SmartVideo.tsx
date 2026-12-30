"use client";

import React, { useEffect, useRef } from "react";

interface SmartVideoProps
  extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "autoPlay"> {
  active?: boolean;
  rootMargin?: string;
}

export function SmartVideo({
  active = true,
  rootMargin = "160px 0px",
  muted = true,
  loop = true,
  playsInline = true,
  preload = "metadata",
  ...rest
}: SmartVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const inViewRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncPlayback = () => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const shouldPlay =
        active &&
        inViewRef.current &&
        document.visibilityState === "visible" &&
        !reduced;

      if (shouldPlay) {
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        syncPlayback();
      },
      { rootMargin, threshold: 0.05 }
    );

    obs.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      if (!video.paused) video.pause();
    };
  }, [active, rootMargin]);

  return (
    <video
      ref={videoRef}
      muted={muted}
      loop={loop}
      playsInline={playsInline}
      disableRemotePlayback
      preload={preload}
      {...rest}
    />
  );
}
