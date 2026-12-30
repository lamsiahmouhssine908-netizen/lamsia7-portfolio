"use client";

import React, { useState } from "react";
import { ExperienceProvider } from "@/components/providers/ExperienceProvider";
import { TransitionProvider } from "./TransitionProvider";
import { Preloader } from "./Preloader";
import { DualClippedHeader } from "./DualClippedHeader";
import { NavigationDrawer } from "./NavigationDrawer";
import { SoundToggle } from "./SoundToggle";
import { CustomCursor } from "./CustomCursor";

export function SiteChrome({
  children,
  availableHeroVideos = [],
}: {
  children: React.ReactNode;
  availableHeroVideos?: string[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <ExperienceProvider availableHeroVideos={availableHeroVideos}>
      <TransitionProvider>
        <Preloader />
        <DualClippedHeader
          menuOpen={menuOpen}
          onOpenMenu={() => setMenuOpen(true)}
        />
        <NavigationDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
        <SoundToggle />
        <CustomCursor />
        {children}
      </TransitionProvider>
    </ExperienceProvider>
  );
}
