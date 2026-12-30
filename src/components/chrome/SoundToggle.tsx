"use client";

import React, { useEffect, useState } from "react";
import { foley } from "@/lib/foleyAudio";

const DELAYS = ["0s", "0.13s", "0.26s", "0.39s"];

export function SoundToggle() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    return foley.subscribe(setActive);
  }, []);

  return (
    <button
      type="button"
      data-sound-toggle="true"
      aria-pressed={active}
      aria-label={
        active ? "Mute sound & foley" : "Enable ambient sound & foley"
      }
      title={active ? "Sound & Foley: ON" : "Sound & Foley: OFF"}
      onClick={() => foley.toggle()}
      className="fixed bottom-6 right-[calc(var(--page-x)+1.5rem)] z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/25 text-[var(--color-cotton)] backdrop-blur-md transition-colors duration-300 hover:bg-black/45"
    >
      <span className="flex h-3.5 items-center gap-[2.5px]" aria-hidden="true">
        {DELAYS.map((delay) => (
          <span
            key={delay}
            className="l7-eq-bar"
            style={{ animationDelay: delay }}
          />
        ))}
      </span>
    </button>
  );
}
