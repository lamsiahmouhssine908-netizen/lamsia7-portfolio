"use client";

import React from "react";
import { HomeStage } from "@/components/sections/HomeStage";
import {
  AwardsStage,
  CredentialsSection,
  ExperienceStage,
} from "@/components/sections/CareerStages";
import { TrackRecordSection } from "@/components/sections/TrackRecordSection";
import { QuotePolaroids } from "@/components/sections/QuotePolaroids";
import { CampaignsStage } from "@/components/sections/CampaignsStage";
import { SystemsAccordion } from "@/components/sections/SystemsAccordion";
import { CultureLookbookRail } from "@/components/sections/CultureLookbookRail";
import { SteppedGlassFooter } from "@/components/sections/SteppedGlassFooter";

export default function HomePage() {
  return (
    <main>
      <HomeStage />
      <ExperienceStage />
      <AwardsStage />
      <TrackRecordSection />
      <QuotePolaroids />
      <CampaignsStage />
      <SystemsAccordion />
      <CultureLookbookRail />
      <CredentialsSection />
      <SteppedGlassFooter />
    </main>
  );
}
