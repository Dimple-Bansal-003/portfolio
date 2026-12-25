"use client";

import { useEffect, useState } from "react";
import { WorksExhibition } from "@/components/WorksExhibition";
import { CapabilitiesMatrix } from "@/components/CapabilitiesMatrix";
import {
  fetchLiveGithubRepos,
  mergeLiveReposIntoProjects,
} from "@/lib/github-client";
import type {
  CredentialItem,
  GithubSyncData,
  ProjectItem,
  SkillTier,
} from "@/lib/types";

interface ExhibitionShellProps {
  projects: ProjectItem[];
  skills: SkillTier[];
  credentials: CredentialItem[];
  githubUsername: string;
  initialSyncData: GithubSyncData;
  soundEnabled: boolean;
}

export function ExhibitionShell({
  projects: staticProjects,
  skills,
  credentials,
  githubUsername,
  initialSyncData,
  soundEnabled,
}: ExhibitionShellProps) {
  const [mergedProjects, setMergedProjects] = useState<ProjectItem[]>(() =>
    mergeLiveReposIntoProjects(staticProjects, initialSyncData)
  );
  const [activeProjectId, setActiveProjectId] = useState<string>(
    staticProjects[0]?.id ?? "plannr"
  );
  const [selectedSkill, setSelectedSkill] = useState<string>("Python");

  useEffect(() => {
    let active = true;
    fetchLiveGithubRepos(githubUsername, initialSyncData).then((fresh) => {
      if (!active) return;
      setMergedProjects(mergeLiveReposIntoProjects(staticProjects, fresh));
    });
    return () => {
      active = false;
    };
  }, [githubUsername, initialSyncData, staticProjects]);

  const handleInspectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    document.getElementById("works")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <WorksExhibition
        projects={mergedProjects}
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        highlightedSkill={selectedSkill}
        soundEnabled={soundEnabled}
      />
      <CapabilitiesMatrix
        skills={skills}
        projects={mergedProjects}
        credentials={credentials}
        selectedSkill={selectedSkill}
        onSelectSkill={setSelectedSkill}
        onInspectProject={handleInspectProject}
        soundEnabled={soundEnabled}
      />
    </>
  );
}
