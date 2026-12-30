"use client";

import React from "react";

interface CharRevealProps {
  text: string;
  revealed: boolean;
  baseDelayMs?: number;
  staggerMs?: number;
  className?: string;
}

export function CharReveal({
  text,
  revealed,
  baseDelayMs = 140,
  staggerMs = 14,
  className = "",
}: CharRevealProps) {
  const words = text.split(" ");
  let runningCharIdx = 0;

  return (
    <p
      aria-label={text}
      data-revealed={revealed}
      className={`l7-char-reveal ${className}`}
    >
      {words.map((word, wordIdx) => {
        const chars = Array.from(word);
        return (
          <React.Fragment key={`${word}-${wordIdx}`}>
            <span
              aria-hidden="true"
              className="inline-block whitespace-nowrap"
            >
              {chars.map((char, i) => {
                const delay = baseDelayMs + runningCharIdx * staggerMs;
                runningCharIdx += 1;
                return (
                  <span
                    key={`${wordIdx}-${i}`}
                    className="l7-char"
                    style={{ transitionDelay: `${delay}ms` }}
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {wordIdx < words.length - 1 && <span aria-hidden="true">{" "}</span>}
          </React.Fragment>
        );
      })}
    </p>
  );
}
