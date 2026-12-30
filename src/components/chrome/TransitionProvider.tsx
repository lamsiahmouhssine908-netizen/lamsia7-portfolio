"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { foley } from "@/lib/foleyAudio";
import { setDocumentTheme, setRootCssVar } from "@/hooks/useScrollCssVars";

type CurtainPhase = "idle" | "covering" | "revealing";

interface TransitionContextValue {
  navigateTo: (href: string) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateTo: () => {},
  isTransitioning: false,
});

export function TransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<CurtainPhase>("idle");
  const pendingHrefRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scrollToHash = useCallback(
    (hash: string, behavior: ScrollBehavior) => {
      if (hash === "#track-record") {
        const isDesktop =
          window.innerWidth > 767 &&
          !(
            window.innerWidth <= 900 &&
            window.matchMedia("(pointer: coarse)").matches
          );
        const homeStage = document.querySelector<HTMLElement>(
          '[data-section="home-stage"]'
        );
        if (isDesktop && homeStage) {
          const top = homeStage.getBoundingClientRect().top + window.scrollY;
          const scrollable = Math.max(
            1,
            homeStage.offsetHeight - window.innerHeight
          );
          window.scrollTo({
            top: Math.round(top + scrollable * 0.49),
            behavior,
          });
          return;
        }
      }
      document.querySelector(hash)?.scrollIntoView({ behavior });
    },
    []
  );

  useEffect(() => {
    if (pathname.startsWith("/work/")) {
      setRootCssVar("--wipe", 0);
      setRootCssVar("--p-wipe", 0);
      setRootCssVar("--p-scale", 1);
      setRootCssVar("--fdp", 0);
      document.documentElement.removeAttribute("data-footer-active");
      setDocumentTheme("tone-dark");
    }

    if (pendingHrefRef.current) {
      const targetHref = pendingHrefRef.current;
      pendingHrefRef.current = null;

      const hashIdx = targetHref.indexOf("#");
      if (hashIdx >= 0) {
        const hash = targetHref.slice(hashIdx);
        window.setTimeout(() => {
          scrollToHash(hash, "instant" as ScrollBehavior);
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }

      const revealId = window.setTimeout(() => {
        foley.playCurtainWhoosh("out");
        setPhase("revealing");

        const idleId = window.setTimeout(() => {
          setPhase("idle");
        }, 620);
        timersRef.current.push(idleId);
      }, 90);
      timersRef.current.push(revealId);
    }
  }, [pathname, scrollToHash]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const navigateTo = useCallback(
    (href: string) => {
      if (!href) return;

      // Same-page hash anchors scroll directly when already on home
      if (href.startsWith("#")) {
        if (pathname === "/") {
          scrollToHash(href, "smooth");
          return;
        }
        href = `/${href}`;
      } else if (href.startsWith("/#") && pathname === "/") {
        scrollToHash(href.slice(1), "smooth");
        return;
      }

      if (href === pathname) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduced) {
        router.push(href);
        return;
      }

      clearTimers();
      pendingHrefRef.current = href;
      foley.playCurtainWhoosh("in");
      setPhase("covering");

      const pushId = window.setTimeout(() => {
        router.push(href);
      }, 480);
      timersRef.current.push(pushId);
    },
    [pathname, router, scrollToHash]
  );

  return (
    <TransitionContext.Provider
      value={{ navigateTo, isTransitioning: phase !== "idle" }}
    >
      {children}
      <div aria-hidden="true" data-phase={phase} className="l7-route-curtain" />
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(TransitionContext);
}

interface TransitionLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export function TransitionLink({
  href,
  onClick,
  children,
  ...rest
}: TransitionLinkProps) {
  const { navigateTo } = usePageTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    navigateTo(href);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
