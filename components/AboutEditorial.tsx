"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DepthPrismCard } from "@/components/DepthPrismCard";
import { Badge } from "@/components/ui/badge";
import { playSpatialChime } from "@/lib/sound";
import type { ProfileData } from "@/lib/types";

interface AboutEditorialProps {
  profile: ProfileData;
  soundEnabled: boolean;
}

export function AboutEditorial({
  profile,
  soundEnabled,
}: AboutEditorialProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const activePillar =
    profile.aboutPillars[activeIndex] ?? profile.aboutPillars[0];

  return (
    <section
      id="disciplines"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 border-t border-white/[0.08]"
    >
      <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#FF2E36]">
            02 · Engineering Disciplines
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F0]">
            Architecture first,{" "}
            <span className="italic text-[#989DA8]">abstractions second.</span>
          </h2>
        </div>

        <p className="font-mono text-xs text-[#686E7A]">
          {profile.education.current.institution}
        </p>
      </div>

      {/* Flat 12-column CSS Grid (zero wrapper interference) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
        <div className="lg:col-span-5 flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {profile.aboutPillars.map((pillar, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  playSpatialChime(soundEnabled, "select");
                }}
                className={`group flex items-start justify-between gap-4 py-5 px-3 text-left transition-colors cursor-pointer border-l-2 ${
                  selected
                    ? "border-[#FF2E36] bg-[#111319]/90"
                    : "border-transparent hover:bg-white/[0.02]"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <span className="font-mono text-[10px] tracking-widest text-[#686E7A]">
                    0{idx + 1}
                  </span>
                  <h3
                    className={`text-sm sm:text-base font-medium transition-colors ${
                      selected
                        ? "text-[#F5F5F0]"
                        : "text-[#989DA8] group-hover:text-[#F5F5F0]"
                    }`}
                  >
                    {pillar.title}
                  </h3>
                </div>
                <span
                  className={`mt-1 h-2 w-2 rounded-full shrink-0 transition-colors ${
                    selected ? "bg-[#FF2E36]" : "bg-white/15"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <DepthPrismCard
            className="rounded-xl border border-white/10 bg-[#111319]/85 p-6 sm:p-8"
            innerClassName="space-y-6"
          >
            <p className="text-sm sm:text-base leading-relaxed text-[#D4D6DC]">
              {profile.intro}
            </p>

            <div className="border-t border-white/[0.08] pt-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePillar.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#F5F5F0]">
                      {activePillar.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#FF2E36]">
                      ACTIVE FOCUS
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#989DA8]">
                    {activePillar.summary}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activePillar.stack.map((tech) => (
                      <Badge key={tech} variant="default">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </DepthPrismCard>
        </div>
      </div>
    </section>
  );
}
