"use client";

import React from "react";
import { HomeStage } from "@/components/sections/HomeStage";
import { QuotePolaroids } from "@/components/sections/QuotePolaroids";
import { CampaignsStage } from "@/components/sections/CampaignsStage";
import { SystemsAccordion } from "@/components/sections/SystemsAccordion";
import { CultureLookbookRail } from "@/components/sections/CultureLookbookRail";
import { DossierSection } from "@/components/sections/DossierSection";
import { SteppedGlassFooter } from "@/components/sections/SteppedGlassFooter";

export default function HomePage() {
  return (
    <main>
      <HomeStage />
      <QuotePolaroids />
      <CampaignsStage />
      <SystemsAccordion />
      <CultureLookbookRail />
      <DossierSection />
      <SteppedGlassFooter />
    </main>
  );
}
