"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { foley } from "@/lib/foleyAudio";
import { usePageTransition } from "./TransitionProvider";
import { useExperience } from "@/components/providers/ExperienceProvider";
import { SELECTED_CAMPAIGNS } from "@/data/campaigns";

interface StudioCommandAction {
  label: string;
  href?: string;
  action?: "contact" | "copy-email";
  primary?: boolean;
}

interface StudioChipTopic {
  id: string;
  chip: string;
  analyzingText: string;
  readyText: string;
  headline: string;
  brief: string;
  keywords: readonly string[];
  actions: readonly StudioCommandAction[];
}

const CONTACT_EMAIL = "Lamsiahmouhssine908@gmail.com";

const STUDIO_TOPICS: readonly StudioChipTopic[] = [
  {
    id: "agency",
    chip: "@Agency Work",
    analyzingText: "Pulling 8 Saga accounts…",
    readyText: "Ready · 20 Brands",
    headline: "Agency Accounts & Commercial Campaigns",
    brief:
      "Multi-brand art direction, reels, and key visuals across 8 Saga Communication accounts (Aïn Saïss, Afriquia, Sidi Harazem, Texaco, Sela Plaza) plus Valencia PFE & inwi 5G.",
    keywords: [
      "agency",
      "brands",
      "saga",
      "afriquia",
      "ain saiss",
      "inwi",
      "valencia",
      "clients",
    ],
    actions: [
      { label: "Open Brand Switchboard", href: "#brands", primary: true },
      { label: "Aïn Saïss Case Study", href: "/work/ain-saiss" },
      { label: "Saga Agency Reel", href: "/work/saga-agency-mix" },
    ],
  },
  {
    id: "awards",
    chip: "@Awards",
    analyzingText: "Indexing 2024–2026 palmarès…",
    readyText: "Ready · 3× 1er Prix",
    headline: "Palmarès, Hackathons & Distinctions",
    brief:
      "1st Place SparkX 2026 (HomeInspector / DarSense Casa), Regional 1st Prize SYAHA (Khotwa & Athar), 1st Prize DigiArt 2026, 3× UH2C Distinguished Student & UM6P Explorer incubation.",
    keywords: [
      "awards",
      "prix",
      "sparkx",
      "syaha",
      "digiart",
      "uh2c",
      "um6p",
      "hackathons",
      "palmares",
    ],
    actions: [
      { label: "Open Opal Awards Vault", href: "#awards", primary: true },
      { label: "Education & R&D Lab", href: "#dossier" },
    ],
  },
  {
    id: "reels",
    chip: "@Video Reels",
    analyzingText: "Cueing 35mm & 60fps reels…",
    readyText: "Ready · 5 Reels",
    headline: "35mm Cinema, Commercial Films & Motion",
    brief:
      "Interactive 3D collectible reels & commercial campaigns: SparkX 3D pitch film, Saga Agency Mix, CCA Valencia PFE commercial, Red Bull 35mm treatment, and Aïn Saïss 12s.",
    keywords: [
      "video",
      "reels",
      "film",
      "cinema",
      "motion",
      "red bull",
      "valencia",
      "editing",
    ],
    actions: [
      { label: "Jump to Selected Reels", href: "#track-record", primary: true },
      { label: "Valencia PFE Film", href: "/work/valencia-pfe" },
      { label: "Red Bull Treatment", href: "/work/red-bull-treatment" },
    ],
  },
  {
    id: "systems",
    chip: "@Digital Systems",
    analyzingText: "Connecting live prototypes…",
    readyText: "Ready · 5 Systems",
    headline: "Interactive Web, 3D & AI Engineering",
    brief:
      "Next.js, React, Three.js & AI prototypes: StaffMetrics GPS ops, BioCheck Master BDQ, FSBM 3D Digital Twin, HAVEN rider safety PWA, and HomeInspector Vision AI.",
    keywords: [
      "systems",
      "code",
      "dev",
      "nextjs",
      "react",
      "threejs",
      "3d",
      "ai",
      "biocheck",
      "fsbm",
      "staffmetrics",
      "haven",
    ],
    actions: [
      { label: "Open Systems Accordion", href: "#systems", primary: true },
      { label: "Full Tech Stack", href: "#dossier" },
    ],
  },
  {
    id: "hire",
    chip: "@Hire Mouhssine",
    analyzingText: "Checking Casablanca availability…",
    readyText: "Available · Remote OK",
    headline: "Start a Project with Mouhssine (LA32)",
    brief:
      "Creative Strategist, Graphic & Motion Designer, and Creative Developer based in Casablanca (Remote OK). Available for art direction, commercial motion, brand systems & web engineering.",
    keywords: [
      "hire",
      "contact",
      "email",
      "project",
      "freelance",
      "work",
      "call",
      "casablanca",
    ],
    actions: [
      { label: "Start a Project", action: "contact", primary: true },
      { label: "Copy Email", action: "copy-email" },
      { label: "Experience Ledger", href: "#experience" },
    ],
  },
];

interface StudioCommandPillProps {
  menuOpen: boolean;
  onOpenContact: () => void;
}

export function StudioCommandPill({
  menuOpen,
  onOpenContact,
}: StudioCommandPillProps) {
  const pathname = usePathname();
  const { navigateTo } = usePageTransition();
  const { loaderDone } = useExperience();

  const [pastHero, setPastHero] = useState(false);
  const [footerActive, setFooterActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("agency");
  const [statusPhase, setStatusPhase] = useState<"analyzing" | "ready">("ready");
  const [query, setQuery] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  const selectedTopic =
    STUDIO_TOPICS.find((t) => t.id === selectedId) ?? STUDIO_TOPICS[0];

  // Track scroll position so pill stays completely invisible during the Hero film & Footer
  useEffect(() => {
    const syncVisibility = () => {
      const isFooter =
        document.documentElement.getAttribute("data-footer-active") === "true";
      setFooterActive(isFooter);

      if (pathname !== "/") {
        setPastHero(window.scrollY > 120);
        return;
      }

      const isMobile =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 900 &&
          window.matchMedia("(pointer: coarse)").matches);

      if (isMobile) {
        const brandsEl = document.getElementById("brands");
        if (brandsEl) {
          setPastHero(brandsEl.getBoundingClientRect().top <= window.innerHeight * 0.55);
          return;
        }
        setPastHero(window.scrollY > window.innerHeight * 1.4);
        return;
      }

      const homeStage = document.querySelector<HTMLElement>(
        '[data-section="home-stage"]'
      );
      if (homeStage) {
        const scrollable = Math.max(1, homeStage.offsetHeight - window.innerHeight);
        // Appear cleanly right after the Hero diagonal wipe reveals #brands (0.44+)
        setPastHero(window.scrollY >= scrollable * 0.44);
      } else {
        setPastHero(window.scrollY > 600);
      }
    };

    syncVisibility();
    window.addEventListener("scroll", syncVisibility, { passive: true });
    window.addEventListener("resize", syncVisibility, { passive: true });

    const footerObserver = new MutationObserver(() => {
      const isFooter =
        document.documentElement.getAttribute("data-footer-active") === "true";
      setFooterActive(isFooter);
    });
    footerObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-footer-active"],
    });

    return () => {
      window.removeEventListener("scroll", syncVisibility);
      window.removeEventListener("resize", syncVisibility);
      footerObserver.disconnect();
    };
  }, [pathname]);

  const triggerTopic = useCallback((topicId: string) => {
    foley.playSpringPop(1.06);
    setSelectedId(topicId);
    setQuery("");
    setStatusPhase("analyzing");

    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusPhase("ready");
      foley.playMechanicalTick(1.12);
    }, 340);
  }, []);

  const openCommand = useCallback(() => {
    foley.playSpringPop(1.08);
    setOpen(true);
    setStatusPhase("ready");
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
  }, []);

  const closeCommand = useCallback(() => {
    foley.playMechanicalTick(0.92);
    setOpen(false);
    setQuery("");
  }, []);

  // Global Cmd+K / Ctrl+K shortcut & Escape close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) closeCommand();
        else openCommand();
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        closeCommand();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, openCommand, closeCommand]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  // Close gracefully if menu opens
  useEffect(() => {
    if (menuOpen && open) {
      setOpen(false);
    }
  }, [menuOpen, open]);

  // Live search across Studio Topics & Case Studies when user types
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: { id: string; badge: string; title: string; href?: string; topicId?: string }[] = [];

    for (const c of SELECTED_CAMPAIGNS) {
      const hay = `${c.brand} ${c.client} ${c.role} ${c.shortDesc}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `camp-${c.slug}`,
          badge: "CASE STUDY",
          title: `${c.brand} — ${c.role}`,
          href: `/work/${c.slug}`,
        });
      }
    }

    for (const t of STUDIO_TOPICS) {
      const hay = `${t.chip} ${t.headline} ${t.brief} ${t.keywords.join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `topic-${t.id}`,
          badge: t.chip.toUpperCase(),
          title: t.headline,
          topicId: t.id,
        });
      }
    }

    return matches.slice(0, 5);
  }, [query]);

  const executeAction = async (act: StudioCommandAction) => {
    if (act.action === "copy-email") {
      foley.playUnlockChime();
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      } catch {
        // Clipboard fallback
      }
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
      return;
    }

    if (act.action === "contact") {
      setOpen(false);
      onOpenContact();
      return;
    }

    if (act.href) {
      foley.playSpringPop(1.1);
      setOpen(false);
      window.setTimeout(() => {
        navigateTo(act.href!);
      }, 40);
    }
  };

  const showFloatingTrigger =
    loaderDone && pastHero && !footerActive && !menuOpen && !open;

  return (
    <>
      {/* Discreet Post-Hero Studio Command Pill (clear of tablists & SoundToggle) */}
      <div
        data-cmd-trigger-wrap
        data-visible={showFloatingTrigger}
        className={`l7-cmd-trigger-wrap fixed bottom-4 right-[4.75rem] z-[60] md:bottom-5 md:left-[64%] md:right-auto md:-translate-x-1/2 ${
          showFloatingTrigger
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          data-cmd-trigger
          data-cursor="COMMAND"
          aria-label="Open Ask LAMSIA7 Studio Command Bar (Cmd+K)"
          onClick={openCommand}
          className="l7-cmd-pill group/cmd flex cursor-pointer items-center gap-2 rounded-full border border-white/16 bg-[#111216]/94 px-3.5 py-2 text-[var(--color-cotton)] shadow-[0_14px_38px_-10px_rgba(0,0,0,0.52)] backdrop-blur-md transition-[transform,border-color,background-color] duration-200 hover:border-[var(--color-red-pantone)]/70 hover:bg-[#111216] md:gap-2.5 md:px-4 md:py-2.5"
        >
          <span
            aria-hidden="true"
            className="l7-live-dot h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]"
          />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-cotton)]">
            Ask LAMSIA7
          </span>
          <kbd className="hidden border border-white/16 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] leading-none text-white/55 sm:inline-block">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Expanded Spring-Morphed Studio Command Bar */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ask LAMSIA7 Studio Command"
          data-cmd-palette="open"
          className="fixed inset-0 z-[97] flex items-end justify-center p-4 pb-6 sm:items-center sm:pb-4"
        >
          {/* Subtle Obsidian Backdrop */}
          <div
            onClick={closeCommand}
            className="l7-cmd-backdrop absolute inset-0 bg-[#0A0A0D]/62 backdrop-blur-[6px]"
          />

          {/* Command Surface with Claude Vector Corners + Red Top Rule */}
          <div className="l7-cmd-panel relative z-10 w-full max-w-[590px] overflow-hidden rounded-[14px] border border-white/16 bg-[#121319] text-[var(--color-cotton)] shadow-[0_40px_110px_-24px_rgba(0,0,0,0.86)]">
            {/* Top Pantone Red Accent Line */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--color-red-pantone)]"
            />

            {/* Header Prompt Input + Inline Snapped @Chip */}
            <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3.5 md:px-5">
              {/* Inline @Mention Chip (Claude-style snapped badge) */}
              <span
                key={selectedTopic.id}
                data-cmd-active-chip={selectedTopic.id}
                className="l7-chip-snap inline-flex shrink-0 items-center gap-1.5 border border-[var(--color-red-pantone)]/55 bg-[var(--color-red-pantone)]/15 px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[var(--color-cotton)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-red-pantone)]" />
                {selectedTopic.chip}
              </span>

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults[0]) {
                    e.preventDefault();
                    const first = searchResults[0];
                    if (first.href) {
                      executeAction({ label: first.title, href: first.href });
                    } else if (first.topicId) {
                      triggerTopic(first.topicId);
                    }
                  }
                }}
                placeholder="Search projects, awards, or pick a @chip…"
                aria-label="Search LAMSIA7 portfolio"
                className="l7-cmd-input min-w-0 flex-1 bg-transparent font-sans text-[14px] text-[var(--color-cotton)] placeholder:text-white/35 focus:outline-none focus-visible:outline-none"
              />

              <button
                type="button"
                onClick={closeCommand}
                aria-label="Close Studio Command Bar"
                className="shrink-0 cursor-pointer border border-white/14 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55 transition-colors hover:border-white/35 hover:text-[var(--color-cotton)]"
              >
                ESC
              </button>
            </div>

            {/* 5 Clickable @Mention Studio Chips */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-white/[0.02] px-4 py-3 md:px-5">
              {STUDIO_TOPICS.map((topic) => {
                const isSelected = topic.id === selectedId && !query.trim();
                return (
                  <button
                    key={topic.id}
                    type="button"
                    data-cmd-chip={topic.id}
                    aria-pressed={isSelected}
                    onClick={() => triggerTopic(topic.id)}
                    className={`cursor-pointer border px-2.5 py-1.5 font-mono text-[10.5px] font-medium tracking-[0.05em] transition-all duration-200 ${
                      isSelected
                        ? "border-[var(--color-red-pantone)] bg-[var(--color-red-pantone)] text-[var(--color-cotton)]"
                        : "border-white/12 bg-white/[0.03] text-white/68 hover:border-white/35 hover:text-[var(--color-cotton)]"
                    }`}
                  >
                    {topic.chip}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Body: Either Live Search Results OR Morphing Status + Studio Brief */}
            <div className="px-4 py-4 md:px-5 md:py-5">
              {query.trim() ? (
                <div data-cmd-search-results className="space-y-1.5">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                    {searchResults.length > 0
                      ? `${searchResults.length} Direct Matches`
                      : "No exact match — try @Agency Work, inwi, valencia, or sparkx"}
                  </p>
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.href) {
                          executeAction({ label: item.title, href: item.href });
                        } else if (item.topicId) {
                          triggerTopic(item.topicId);
                        }
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 border border-white/10 bg-white/[0.025] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--color-red-pantone)]/65 hover:bg-white/[0.06]"
                    >
                      <span className="min-w-0 truncate text-[13.5px] font-medium text-[var(--color-cotton)]">
                        {item.title}
                      </span>
                      <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--color-red-bright)]">
                        {item.badge} →
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Morphing Status Pill (Claude + Vercel Analysing -> Ready) */}
                  <div className="flex items-center justify-between gap-3">
                    <div
                      data-cmd-status={statusPhase}
                      className="inline-flex items-center gap-2 border border-white/14 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80"
                    >
                      {statusPhase === "analyzing" ? (
                        <svg
                          viewBox="0 0 16 16"
                          className="l7-cmd-spinner h-3.5 w-3.5 text-[var(--color-red-pantone)]"
                          fill="none"
                        >
                          <circle
                            cx="8"
                            cy="8"
                            r="6"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1.8"
                          />
                          <path
                            d="M8 2a6 6 0 0 1 6 6"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      ) : (
                        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--color-red-pantone)] text-[9px] font-bold text-[var(--color-cotton)]">
                          ✓
                        </span>
                      )}
                      <span>
                        {statusPhase === "analyzing"
                          ? selectedTopic.analyzingText
                          : selectedTopic.readyText}
                      </span>
                    </div>

                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/38">
                      LAMSIA7 · STUDIO
                    </span>
                  </div>

                  {/* Studio Brief Card */}
                  <div
                    key={`${selectedTopic.id}-${statusPhase}`}
                    className={`space-y-3.5 transition-opacity duration-200 ${
                      statusPhase === "analyzing"
                        ? "opacity-45"
                        : "l7-cmd-brief-in opacity-100"
                    }`}
                  >
                    <div>
                      <h3 className="display text-[clamp(24px,3.2vw,32px)] leading-[1.02] tracking-[-0.015em] text-[var(--color-cotton)]">
                        {selectedTopic.headline}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-[1.58] text-white/68 md:text-[14px]">
                        {selectedTopic.brief}
                      </p>
                    </div>

                    {/* Direct Studio Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {selectedTopic.actions.map((act) => {
                        const isCopyDone =
                          act.action === "copy-email" && copiedEmail;
                        return (
                          <button
                            key={act.label}
                            type="button"
                            onClick={() => executeAction(act)}
                            className={`cursor-pointer px-3.5 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                              act.primary
                                ? "bg-[var(--color-cotton)] text-[var(--color-obsidian)] hover:bg-[var(--color-red-pantone)] hover:text-[var(--color-cotton)]"
                                : "border border-white/16 bg-white/[0.03] text-white/80 hover:border-white/45 hover:text-[var(--color-cotton)]"
                            }`}
                          >
                            {isCopyDone ? "Email Copied ✓" : `${act.label} →`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
