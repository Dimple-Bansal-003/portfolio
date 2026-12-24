"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  Check,
  ExternalLink,
  Github,
  Monitor,
  X,
} from "lucide-react";
import { ProjectArchitecture3D } from "@/components/ProjectArchitecture3D";
import { ProjectMockupStage } from "@/components/ProjectMockupStage";
import {
  StackedPartCard,
  StackedSectionDeck,
} from "@/components/StackedPartSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playSpatialChime } from "@/lib/sound";
import { projectMatchesSkill } from "@/lib/utils";
import type { ProjectItem } from "@/lib/types";

interface ProjectExhibitionProps {
  projects: ProjectItem[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  highlightedSkill: string | null;
  soundEnabled: boolean;
}

export function ProjectExhibition({
  projects,
  activeProjectId,
  onSelectProject,
  highlightedSkill,
  soundEnabled,
}: ProjectExhibitionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stageMode, setStageMode] = useState<"3d" | "preview">("3d");
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === activeProjectId)
  );
  const project = projects[activeIndex] ?? projects[0];

  useEffect(() => {
    if (!caseStudyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCaseStudyOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [caseStudyOpen]);

  if (!project) return null;

  const selectByIndex = (nextIdx: number) => {
    playSpatialChime(soundEnabled, "select");
    onSelectProject(projects[nextIdx].id);
  };

  return (
    <section
      id="projects"
      className="mx-auto flex min-h-[84vh] max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 sm:py-24 border-t border-white/10"
    >
      <StackedSectionDeck className="w-full">
        <StackedPartCard index={0} className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[#F5B700]">
              03 · Featured Systems Gallery
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
              Selected{" "}
              <span className="italic text-[#DC2626]">Engineering Work</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                selectByIndex((activeIndex - 1 + projects.length) % projects.length)
              }
              aria-label="Previous project"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#091224]/80 text-[#F8FAFC] hover:border-[#F5B700] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs text-[#94A3B8] px-2">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(projects.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => selectByIndex((activeIndex + 1) % projects.length)}
              aria-label="Next project"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#091224]/80 text-[#F8FAFC] hover:border-[#F5B700] transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </StackedPartCard>

        {/* Wrap-safe Exhibit Selector Rail (zero clipped horizontal scroll) */}
        <StackedPartCard index={1}>
          <div
            role="tablist"
            aria-label="Project exhibits"
            className="mb-8 flex flex-wrap gap-2"
          >
            {projects.map((item, idx) => {
              const selected = item.id === project.id;
              const skillMatch = Boolean(
                highlightedSkill && projectMatchesSkill(item, highlightedSkill)
              );

              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => selectByIndex(idx)}
                  className={`relative max-w-full rounded-full border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? "border-[#F5B700] text-[#06080D] font-semibold"
                      : skillMatch
                      ? "border-[#DC2626]/65 bg-[#DC2626]/14 text-[#FCA5A5]"
                      : "border-white/12 bg-[#091224]/65 text-[#CBD5E1] hover:border-white/30"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="horizonExhibitTab"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#F5B700]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2 font-mono text-xs">
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    <span className="font-sans">{item.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </StackedPartCard>

        {/* De-Congested 3D Stacked Exhibit Stage */}
        <StackedPartCard index={2}>
          <AnimatePresence mode="wait">
            <motion.article
              key={project.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-10 rounded-3xl border border-white/12 bg-[#091224]/75 p-5 sm:p-8 lg:grid-cols-12 lg:items-center backdrop-blur-md"
            >
              {/* Left: 3D Architectural Sculpture / Interactive App Preview */}
              <div className="lg:col-span-6 min-w-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="gold">{project.category}</Badge>
                    {project.status === "live" && (
                      <Badge variant="accent">Live</Badge>
                    )}
                  </div>

                  <div className="inline-flex rounded-full border border-white/15 bg-[#06080D] p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setStageMode("3d");
                        playSpatialChime(soundEnabled, "step");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                        stageMode === "3d"
                          ? "bg-[#F5B700] text-[#06080D] font-semibold"
                          : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      <Box className="h-3 w-3" aria-hidden="true" />
                      <span>3D Model</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStageMode("preview");
                        playSpatialChime(soundEnabled, "step");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                        stageMode === "preview"
                          ? "bg-[#F5B700] text-[#06080D] font-semibold"
                          : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      <Monitor className="h-3 w-3" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                {stageMode === "3d" ? (
                  <ProjectArchitecture3D
                    visualType={project.visualType}
                    projectName={project.name}
                  />
                ) : (
                  <ProjectMockupStage project={project} />
                )}
              </div>

              {/* Right: Clean, Breathable Launch Summary */}
              <div className="lg:col-span-6 min-w-0 space-y-6">
                <div className="space-y-2">
                  <h3 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F8FAFC]">
                    {project.name}
                  </h3>
                  <p className="font-mono text-xs text-[#F5B700]">
                    {project.subtitle}
                  </p>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                  {project.solution}
                </p>

                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="default">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button
                    type="button"
                    variant="default"
                    data-cursor="Case Study"
                    onClick={() => {
                      setCaseStudyOpen(true);
                      playSpatialChime(soundEnabled, "open");
                    }}
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Read Case Study</span>
                  </Button>

                  {project.status === "live" && project.liveUrl && (
                    <Button asChild variant="gold" data-cursor="Live">
                      <a href={project.liveUrl} target="_blank" rel="noreferrer">
                        <span>Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}

                  <Button asChild variant="outline" data-cursor="GitHub">
                    <a href={project.repoUrl} target="_blank" rel="noreferrer">
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  </Button>
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </StackedPartCard>
      </StackedSectionDeck>

      {/* Slide-Over Architectural Case Study Drawer */}
      <AnimatePresence>
        {caseStudyOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${project.name} Case Study`}
            className="fixed inset-0 z-50 flex justify-end no-print"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCaseStudyOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              initial={prefersReducedMotion ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: "100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-full max-w-xl overflow-y-auto border-l border-white/15 bg-[#091224] p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#F5B700]">
                    Architectural Case Study
                  </p>
                  <h3 className="font-serif text-3xl font-medium text-[#F8FAFC] mt-1">
                    {project.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCaseStudyOpen(false)}
                  aria-label="Close case study"
                  className="rounded-full border border-white/15 p-2 text-[#CBD5E1] hover:border-[#F5B700] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-[#CBD5E1]">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#F5B700]">
                    Problem Statement
                  </h4>
                  <p className="mt-1">{project.problemStatement}</p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#F5B700]">
                    Solution
                  </h4>
                  <p className="mt-1">{project.solution}</p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#F5B700]">
                    My Contribution
                  </h4>
                  <p className="mt-1">{project.contribution}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#FCA5A5]">
                  Technical Architecture
                </h4>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {project.architectureSteps.map((step) => (
                    <div
                      key={step.step}
                      className="rounded-xl border border-white/10 bg-[#06080D]/80 p-3"
                    >
                      <p className="font-mono text-[10px] text-[#F5B700]">
                        {step.step}
                      </p>
                      <p className="text-xs font-semibold text-[#F8FAFC] mt-0.5">
                        {step.node}
                      </p>
                      <p className="text-[11px] text-[#94A3B8] mt-1 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#FCA5A5]">
                  Key Features
                </h4>
                <ul className="space-y-1.5">
                  {project.keyFeatures.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#E2E8F0]"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5B700]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5">
                {project.status === "live" && project.liveUrl && (
                  <Button asChild variant="gold">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Open Live Demo</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </Button>
                )}
                <Button asChild variant="outline">
                  <a href={project.repoUrl} target="_blank" rel="noreferrer">
                    <Github className="h-4 w-4" aria-hidden="true" />
                    <span>View GitHub Repo</span>
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
