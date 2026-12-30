"use client";

import React, { useEffect, useState } from "react";
import { SlantedClose } from "@/components/brand/BrandMarks";
import { RisingDomePill } from "@/components/ui/RisingDomePill";
import { foley } from "@/lib/foleyAudio";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

const SCOPES = [
  "Art Direction",
  "Commercial / Motion",
  "Brand Strategy",
  "Web & 3D Dev",
];

const CONTACT_EMAIL = "Lamsiahmouhssine908@gmail.com";
const CONTACT_PHONE = "+212 780 024 018";

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [selectedScope, setSelectedScope] = useState<string>(SCOPES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    foley.playCurtainWhoosh("in");
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const copyEmail = async () => {
    foley.playMechanicalTick(1.1);
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[LAMSIA7 Inquiry] ${selectedScope} — ${name || "New Project"}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nScope: ${selectedScope}\n\nBrief:\n${brief}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start a project with Mouhssine Lamsiah"
      onClick={onClose}
      className="fixed inset-0 z-[99] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[var(--color-obsidian)] text-[var(--color-cotton)] shadow-[0_40px_100px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="eyebrow text-[var(--color-red-pantone)]">
              LA32 · CASABLANCA &amp; REMOTE WORLDWIDE
            </p>
            <h3 className="display mt-1 text-3xl">START A PROJECT</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 transition-colors hover:border-[var(--color-red-pantone)] hover:text-[var(--color-red-pantone)]"
          >
            <SlantedClose className="h-3 w-auto" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <p className="eyebrow mb-2.5 text-white/50">01 · PROJECT SCOPE</p>
            <div className="flex flex-wrap gap-2">
              {SCOPES.map((scope) => {
                const active = selectedScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => {
                      foley.playMechanicalTick(1.05);
                      setSelectedScope(scope);
                    }}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? "bg-[var(--color-red-pantone)] text-[var(--color-cotton)]"
                        : "border border-white/15 text-white/65 hover:border-white/40"
                    }`}
                  >
                    {scope}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="eyebrow mb-1.5 block text-white/50">
                YOUR NAME
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Agency / Brand / Name"
                className="w-full rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[var(--color-cotton)] outline-none focus:border-[var(--color-red-pantone)]"
              />
            </div>
            <div>
              <label className="eyebrow mb-1.5 block text-white/50">
                YOUR EMAIL
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@brand.com"
                className="w-full rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[var(--color-cotton)] outline-none focus:border-[var(--color-red-pantone)]"
              />
            </div>
          </div>

          <div>
            <label className="eyebrow mb-1.5 block text-white/50">
              PROJECT BRIEF &amp; TIMELINE
            </label>
            <textarea
              rows={3}
              required
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Tell me about the campaign, film, or digital experience you want to build..."
              className="w-full resize-none rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[var(--color-cotton)] outline-none focus:border-[var(--color-red-pantone)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={copyEmail}
                className="w-fit cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-white/70 transition-colors hover:text-[var(--color-red-pantone)]"
              >
                {copied ? "✓ COPIED TO CLIPBOARD" : `COPY ${CONTACT_EMAIL}`}
              </button>
              <a
                href="tel:+212780024018"
                className="numeric w-fit font-mono text-[11px] tracking-[0.12em] text-white/50 transition-colors hover:text-[var(--color-red-pantone)]"
              >
                CALL · {CONTACT_PHONE}
              </a>
            </div>

            <RisingDomePill
              type="submit"
              variant="cotton"
              className="px-7 py-3.5"
            >
              {submitted ? "BRIEF OPENED ✓" : "SEND BRIEF →"}
            </RisingDomePill>
          </div>
        </form>
      </div>
    </div>
  );
}
