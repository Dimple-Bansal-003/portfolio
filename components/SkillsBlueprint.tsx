"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Cpu } from "lucide-react";
import {
  StackedPartCard,
  StackedSectionDeck,
} from "@/components/StackedPartSection";
import { playSpatialChime } from "@/lib/sound";
import { projectMatchesSkill } from "@/lib/utils";
import type { CredentialItem, ProjectItem, SkillTier } from "@/lib/types";

interface SkillsBlueprintProps {
  skills: SkillTier[];
  projects: ProjectItem[];
  credentials: CredentialItem[];
  selectedSkill: string;
  onSelectSkill: (skill: string) => void;
  onInspectProject: (projectId: string) => void;
  soundEnabled: boolean;
}

export function SkillsBlueprint({
  skills,
  projects,
  credentials,
  selectedSkill,
  onSelectSkill,
  onInspectProject,
  soundEnabled,
}: SkillsBlueprintProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTierIndex, setActiveTierIndex] = useState(0);

  const currentTier = skills[activeTierIndex] ?? skills[0];

  const matchingProjects = projects.filter((p) =>
    projectMatchesSkill(p, selectedSkill)
  );

  const matchingCredential = credentials.find((c) => {
    const needle = selectedSkill
      .toLowerCase()
      .replace(/\s*\(.*?\)/g, "")
      .trim();
    return [c.title, c.issuer, ...c.highlights]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });

  return (
    <section
      id="skills"
      className="mx-auto flex min-h-[72vh] max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 sm:py-24 border-t border-white/10"
    >
      <StackedSectionDeck className="w-full space-y-6">
        <StackedPartCard index={0} className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[#F5B700]">
            04 · Engineering Telemetry Matrix
          </p>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
            Tools backed by{" "}
            <span className="italic text-[#DC2626]">evidence</span>
          </h2>
        </StackedPartCard>

        {/* Category Filter Tabs */}
        <StackedPartCard index={1} className="flex flex-wrap gap-2">
          {skills.map((group, idx) => {
            const active = idx === activeTierIndex;
            return (
              <button
                key={group.tier}
                type="button"
                onClick={() => {
                  setActiveTierIndex(idx);
                  playSpatialChime(soundEnabled, "step");
                }}
                className={`relative rounded-full px-4 py-2 font-mono text-xs transition-colors cursor-pointer ${
                  active
                    ? "text-[#06080D] font-semibold"
                    : "border border-white/12 bg-[#091224]/70 text-[#CBD5E1] hover:border-[#F5B700]/50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="horizonSkillTierTab"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#F5B700]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{group.tier}</span>
              </button>
            );
          })}
        </StackedPartCard>

        {/* Spacious Single Telemetry Panel */}
        <StackedPartCard index={2}>
          <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#091224]/75 p-5 sm:p-8 backdrop-blur-md space-y-6">
            <p className="text-sm text-[#94A3B8] max-w-2xl">
              {currentTier.description}
            </p>

            <div className="flex flex-wrap gap-2.5">
              {currentTier.items.map((item) => {
                const selected = selectedSkill === item;
                return (
                  <button
                    key={item}
                    type="button"
                    data-cursor="Trace"
                    onClick={() => {
                      onSelectSkill(item);
                      playSpatialChime(soundEnabled, "select");
                    }}
                    className={`rounded-full border px-4 py-2 font-mono text-xs transition-all cursor-pointer ${
                      selected
                        ? "border-[#F5B700] bg-[#F5B700] text-[#06080D] font-semibold shadow-[0_0_20px_rgba(245,183,0,0.38)]"
                        : "border-white/15 bg-[#06080D]/80 text-[#E2E8F0] hover:border-[#F5B700]/55 hover:text-[#F5B700]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedSkill}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#F5B700]/25 bg-[#06080D]/88 p-4 sm:p-5"
              >
                <div className="space-y-1.5 min-w-0 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-mono text-xs text-[#F5B700]">
                      <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        Evidence for <strong>{selectedSkill}</strong>
                      </span>
                    </p>
                    {matchingProjects.length > 0 && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                        {matchingProjects.length}{" "}
                        {matchingProjects.length === 1 ? "project" : "projects"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#CBD5E1] break-words">
                    {matchingProjects.length > 0
                      ? `Applied across ${matchingProjects.map((p) => p.name).join(" · ")}.`
                      : matchingCredential
                      ? `Applied in ${matchingCredential.title}.`
                      : "Applied across engineering coursework and hands-on development."}
                  </p>
                </div>

                {matchingProjects.length > 0 && (
                  <div className="flex flex-wrap gap-2 w-full">
                    {matchingProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => onInspectProject(proj.id)}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#DC2626]/55 bg-[#DC2626]/15 px-3 py-1.5 font-mono text-[11px] text-[#FCA5A5] hover:border-[#F5B700] hover:bg-[#DC2626]/28 hover:text-[#F8FAFC] transition-colors cursor-pointer text-left"
                      >
                        <span className="truncate">Open {proj.name}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </StackedPartCard>
      </StackedSectionDeck>
    </section>
  );
}
