"use client";

import { useState } from "react";
import {
  site,
  profile,
  timeline,
  projects,
  credentials,
  githubSync,
} from "@/lib/data";
import { HorizonWorld3D } from "@/components/HorizonWorld3D";
import { F1DriftIntro } from "@/components/F1DriftIntro";
import { F1Scrollbar } from "@/components/F1Scrollbar";
import { CursorStudio } from "@/components/CursorStudio";
import { StudioNav } from "@/components/StudioNav";
import { SceneHero } from "@/components/SceneHero";
import { AboutStudioScene } from "@/components/AboutStudioScene";
import { ExhibitionShell } from "@/components/ExhibitionShell";
import { EducationTimeline } from "@/components/EducationTimeline";
import { ContactScene } from "@/components/ContactScene";
import { SpatialFlightDock } from "@/components/SpatialFlightDock";

export function HorizonPortfolioApp() {
  const [replayKey, setReplayKey] = useState(0);
  const [breakoutEpoch, setBreakoutEpoch] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  return (
    <div className="relative min-h-screen flex flex-col">
      <HorizonWorld3D />
      <F1DriftIntro
        replayKey={replayKey}
        soundEnabled={soundEnabled}
        onBreakoutComplete={() => setBreakoutEpoch((k) => k + 1)}
      />
      <F1Scrollbar />
      <CursorStudio />
      <StudioNav
        site={site}
        profile={profile}
        projects={projects}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />
      <main id="main-content" className="flex-1 pr-6 sm:pr-10">
        <SceneHero
          site={site}
          profile={profile}
          soundEnabled={soundEnabled}
          breakoutEpoch={breakoutEpoch}
          onReplayOpening={() => setReplayKey((k) => k + 1)}
        />
        <AboutStudioScene
          profile={profile}
          site={site}
          soundEnabled={soundEnabled}
        />
        <ExhibitionShell
          projects={projects}
          skills={profile.skills}
          credentials={credentials}
          githubUsername={site.githubAutoSync.username}
          initialSyncData={githubSync}
          soundEnabled={soundEnabled}
        />
        <EducationTimeline
          timeline={timeline}
          credentials={credentials}
          profile={profile}
          site={site}
        />
      </main>
      <ContactScene
        profile={profile}
        site={site}
        initialSyncData={githubSync}
      />
      <SpatialFlightDock
        soundEnabled={soundEnabled}
        onReplayF1={() => setReplayKey((k) => k + 1)}
      />
    </div>
  );
}
