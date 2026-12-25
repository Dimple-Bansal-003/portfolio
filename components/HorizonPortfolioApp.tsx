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
import { HeroWindTunnel3D } from "@/components/HeroWindTunnel3D";
import { F1DriftIntro } from "@/components/F1DriftIntro";
import { F1Scrollbar } from "@/components/F1Scrollbar";
import { StudioNav } from "@/components/StudioNav";
import { SceneHero } from "@/components/SceneHero";
import { AboutEditorial } from "@/components/AboutEditorial";
import { ExhibitionShell } from "@/components/ExhibitionShell";
import { RecordAndCV } from "@/components/RecordAndCV";
import { ContactAtelier } from "@/components/ContactAtelier";
import { CurriculumVitaeModal } from "@/components/CurriculumVitaeModal";

export function HorizonPortfolioApp() {
  const [replayKey, setReplayKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);

  return (
    <div className="relative min-h-screen flex flex-col">
      <HeroWindTunnel3D />
      <F1DriftIntro replayKey={replayKey} soundEnabled={soundEnabled} />
      <F1Scrollbar />
      <StudioNav
        site={site}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onReplayIntro={() => setReplayKey((k) => k + 1)}
        onOpenCV={() => setCvOpen(true)}
      />
      <main id="main-content" className="flex-1 pr-6 sm:pr-10">
        <SceneHero
          site={site}
          profile={profile}
          soundEnabled={soundEnabled}
          onReplayOpening={() => setReplayKey((k) => k + 1)}
          onOpenCV={() => setCvOpen(true)}
        />
        <AboutEditorial profile={profile} soundEnabled={soundEnabled} />
        <ExhibitionShell
          projects={projects}
          skills={profile.skills}
          credentials={credentials}
          githubUsername={site.githubAutoSync.username}
          initialSyncData={githubSync}
          soundEnabled={soundEnabled}
        />
        <RecordAndCV
          timeline={timeline}
          credentials={credentials}
          onOpenCV={() => setCvOpen(true)}
        />
      </main>
      <ContactAtelier
        profile={profile}
        site={site}
        initialSyncData={githubSync}
        onOpenCV={() => setCvOpen(true)}
      />
      <CurriculumVitaeModal
        open={cvOpen}
        onClose={() => setCvOpen(false)}
        profile={profile}
        projects={projects}
        timeline={timeline}
        credentials={credentials}
      />
    </div>
  );
}
