"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, ExternalLink, Github } from "lucide-react";
import { DepthPrismCard } from "@/components/DepthPrismCard";
import { ProjectSimulator } from "@/components/ProjectSimulator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playSpatialChime } from "@/lib/sound";
import { projectMatchesSkill } from "@/lib/utils";
import type { ProjectItem } from "@/lib/types";

interface WorksExhibitionProps {
  projects: ProjectItem[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  highlightedSkill: string | null;
  soundEnabled: boolean;
}

export function WorksExhibition({
  projects,
  activeProjectId,
  onSelectProject,
  highlightedSkill,
  soundEnabled,
}: WorksExhibitionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [dossierTab, setDossierTab] = useState<
    "overview" | "pipeline" | "features"
  >("overview");

  const activeIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === activeProjectId)
  );
  const project = projects[activeIndex] ?? projects[0];
  if (!project) return null;

  return (
    <section
      id="works"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 border-t border-white/[0.08]"
    >
      <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#FF2E36]">
            03 · Selected Works
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F0]">
            Shipped systems &amp;{" "}
            <span className="italic text-[#989DA8]">engineering builds.</span>
          </h2>
        </div>

        <span className="font-mono text-xs text-[#686E7A]">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(projects.length).padStart(2, "0")} Verified Public Builds
        </span>
      </div>

      {/* Responsive 12-column Exhibition: Mobile Wrap Chips + Desktop Vertical Index */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Project Selector Index */}
        <div
          role="tablist"
          aria-label="Project list"
          className="lg:col-span-4 flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:divide-y lg:divide-white/[0.08] lg:border-y lg:border-white/[0.08]"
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
                onClick={() => {
                  onSelectProject(item.id);
                  playSpatialChime(soundEnabled, "select");
                }}
                className={`group rounded-lg lg:rounded-none px-3.5 py-2.5 lg:py-4 text-left transition-colors cursor-pointer border lg:border-0 lg:border-l-2 ${
                  selected
                    ? "border-[#FF2E36] bg-[#111319] text-[#F5F5F0]"
                    : skillMatch
                    ? "border-[#D4B475]/60 bg-[#D4B475]/10 text-[#F4F3EE]"
                    : "border-white/10 lg:border-transparent bg-transparent text-[#989DA8] hover:bg-white/[0.03] hover:text-[#F5F5F0]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-[#686E7A]">
                    {String(idx + 1).padStart(2, "0")} · {item.category}
                  </span>
                  {item.status === "live" && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#FF2E36]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF2E36]" />
                      LIVE
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-medium">{item.name}</p>
              </button>
            );
          })}
        </div>

        {/* Right Spotlight Workbench & Full Architectural Dossier */}
        <div className="lg:col-span-8 min-w-0">
          <AnimatePresence mode="wait">
            <motion.article
              key={project.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <DepthPrismCard
                className="rounded-xl border border-white/10 bg-[#111319]/90 p-5 sm:p-7"
                innerClassName="space-y-6"
              >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="muted">{project.category}</Badge>
                    {project.status === "live" && (
                      <Badge variant="accent">Deployed Live</Badge>
                    )}
                  </div>
                  <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#F5F5F0]">
                    {project.name}
                  </h3>
                  <p className="font-mono text-xs text-[#989DA8]">
                    {project.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {project.status === "live" && project.liveUrl && (
                    <Button asChild size="sm">
                      <a href={project.liveUrl} target="_blank" rel="noreferrer">
                        <span>Live App</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                  <Button asChild variant="outline" size="sm">
                    <a href={project.repoUrl} target="_blank" rel="noreferrer">
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Repository</span>
                      <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              </div>

              {/* Real Interactive Workbench */}
              <ProjectSimulator project={project} />

              {/* Inline Deep-Dive Dossier Switcher (Zero Hidden Content) */}
              <div className="space-y-4 border-t border-white/[0.08] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-lg border border-white/10 bg-[#08090C] p-1 gap-1">
                    {(
                      [
                        { id: "overview", label: "Problem & Solution" },
                        { id: "pipeline", label: "Architecture Steps" },
                        { id: "features", label: "Key Highlights" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDossierTab(tab.id)}
                        className={`rounded-md px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                          dossierTab === tab.id
                            ? "bg-[#F4F3EE] text-[#08090C] font-semibold"
                            : "text-[#989DA8] hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="default">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {dossierTab === "overview" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/[0.07] bg-[#0B0D12] p-4 space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#FF2E36]">
                        Challenge
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#D4D6DC]">
                        {project.problemStatement}
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/[0.07] bg-[#0B0D12] p-4 space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3EE]">
                        Engineering Solution
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#D4D6DC]">
                        {project.solution}
                      </p>
                    </div>
                  </div>
                )}

                {dossierTab === "pipeline" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {project.architectureSteps.map((step) => (
                      <div
                        key={step.step}
                        className="rounded-lg border border-white/[0.07] bg-[#0B0D12] p-3.5 space-y-1"
                      >
                        <p className="font-mono text-[10px] text-[#FF2E36]">
                          {step.step}
                        </p>
                        <p className="text-xs font-semibold text-[#F5F5F0]">
                          {step.node}
                        </p>
                        <p className="text-xs leading-relaxed text-[#989DA8]">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {dossierTab === "features" && (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {project.keyFeatures.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 rounded-lg border border-white/[0.07] bg-[#0B0D12] p-3 text-xs leading-relaxed text-[#D4D6DC]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF2E36]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              </DepthPrismCard>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
