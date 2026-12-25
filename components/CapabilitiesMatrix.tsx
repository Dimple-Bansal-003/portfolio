"use client";

import { ArrowUpRight, Cpu } from "lucide-react";
import { playSpatialChime } from "@/lib/sound";
import { projectMatchesSkill } from "@/lib/utils";
import type { CredentialItem, ProjectItem, SkillTier } from "@/lib/types";

interface CapabilitiesMatrixProps {
  skills: SkillTier[];
  projects: ProjectItem[];
  credentials: CredentialItem[];
  selectedSkill: string;
  onSelectSkill: (skill: string) => void;
  onInspectProject: (projectId: string) => void;
  soundEnabled: boolean;
}

export function CapabilitiesMatrix({
  skills,
  projects,
  credentials,
  selectedSkill,
  onSelectSkill,
  onInspectProject,
  soundEnabled,
}: CapabilitiesMatrixProps) {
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
      id="capabilities"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 border-t border-white/[0.08]"
    >
      <div className="mb-10 space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#FF2E36]">
          04 · Technical Capabilities
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F0]">
          Verified tools &amp;{" "}
          <span className="italic text-[#989DA8]">practical evidence.</span>
        </h2>
      </div>

      {/* Balanced Responsive Grid of Skill Tiers */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {skills.map((group) => (
          <div
            key={group.tier}
            className="rounded-xl border border-white/10 bg-[#111319]/85 p-5 sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#F5F5F0]">
                  {group.tier}
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E7A]">
                  {group.items.length} skills
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#989DA8]">
                {group.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => {
                const selected = selectedSkill === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      onSelectSkill(item);
                      playSpatialChime(soundEnabled, "select");
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      selected
                        ? "border-[#FF2E36] bg-[#F4F3EE] text-[#08090C] font-semibold"
                        : "border-white/12 bg-[#08090C] text-[#D4D6DC] hover:border-white/35 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Full-Width Safe Wrapping Evidence Trace Banner */}
      <div className="mt-6 rounded-xl border border-white/12 bg-[#111319] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs text-[#F5F5F0]">
            <Cpu className="h-3.5 w-3.5 text-[#FF2E36] shrink-0" aria-hidden="true" />
            <span>
              Practical evidence for <strong>{selectedSkill}</strong>
            </span>
          </p>
          {matchingProjects.length > 0 && (
            <span className="font-mono text-[11px] text-[#989DA8]">
              {matchingProjects.length}{" "}
              {matchingProjects.length === 1 ? "project" : "projects"}
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-[#989DA8] break-words">
          {matchingProjects.length > 0
            ? `Applied directly in ${matchingProjects.map((p) => p.name).join(" · ")}.`
            : matchingCredential
            ? `Validated through ${matchingCredential.title} (${matchingCredential.issuer}).`
            : "Practiced through academic engineering coursework and hands-on development."}
        </p>

        {matchingProjects.length > 0 && (
          <div className="flex flex-wrap gap-2 w-full">
            {matchingProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => onInspectProject(proj.id)}
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#FF2E36]/40 bg-[#FF2E36]/10 px-3 py-1.5 font-mono text-[11px] text-[#FDA4AF] hover:bg-[#FF2E36]/22 hover:text-white transition-colors cursor-pointer text-left"
              >
                <span className="truncate">Inspect {proj.name}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
