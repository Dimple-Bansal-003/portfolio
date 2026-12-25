"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Printer, X } from "lucide-react";
import type {
  CredentialItem,
  ProfileData,
  ProjectItem,
  TimelineItem,
} from "@/lib/types";

interface CurriculumVitaeModalProps {
  open: boolean;
  onClose: () => void;
  profile: ProfileData;
  projects: ProjectItem[];
  timeline: TimelineItem[];
  credentials: CredentialItem[];
}

export function CurriculumVitaeModal({
  open,
  onClose,
  profile,
  projects,
  timeline,
  credentials,
}: CurriculumVitaeModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dimple Bansal Curriculum Vitae"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm no-print"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/15 bg-[#F4F3EE] text-[#090A0F] shadow-2xl print-only-sheet"
          >
            {/* Top Utility Bar (Hidden when printing PDF) */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-black/10 bg-[#ECEBE4]/95 px-5 py-3 backdrop-blur-md no-print">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#3F434D]">
                Curriculum Vitae · {profile.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#08090C] px-3.5 py-1.5 font-mono text-xs font-medium text-[#F4F3EE] hover:bg-[#1E212B] transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Curriculum Vitae"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-black/15 text-[#08090C] hover:bg-black/8 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* White-Paper Print-Ready Resume Content */}
            <div className="p-6 sm:p-10 space-y-8 text-sm">
              <header className="border-b-2 border-[#08090C] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#08090C]">
                    {profile.name}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#E11D48] font-medium">
                    Software Engineer · Backend &amp; Full-Stack · Applied AI Systems
                  </p>
                </div>
                <div className="font-mono text-[11px] text-[#3F434D] space-y-0.5 sm:text-right">
                  <p>{profile.links.email}</p>
                  <p>github.com/Dimple-Bansal-003</p>
                  <p>linkedin.com/in/dimple-369-bansal</p>
                  <p>Gandhinagar, Gujarat</p>
                </div>
              </header>

              <section className="space-y-1.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#08090C]">
                  Profile Summary
                </h3>
                <p className="text-[13px] leading-relaxed text-[#262932]">
                  {profile.intro}
                </p>
              </section>

              <section className="space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#08090C] border-b border-black/10 pb-1">
                  Education
                </h3>
                <div className="space-y-2.5">
                  {timeline
                    .slice()
                    .reverse()
                    .filter((t) => t.id !== "programs-2025")
                    .map((edu) => (
                      <div
                        key={edu.id}
                        className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                      >
                        <div>
                          <p className="font-semibold text-[#08090C]">
                            {edu.title}
                          </p>
                          <p className="text-xs text-[#3F434D]">{edu.subtitle}</p>
                        </div>
                        <span className="font-mono text-xs text-[#5A606D] shrink-0">
                          {edu.period}
                        </span>
                      </div>
                    ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#08090C] border-b border-black/10 pb-1">
                  Technical Skills
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {profile.skills.map((tier) => (
                    <div key={tier.tier} className="space-y-0.5">
                      <p className="font-mono text-[11px] font-semibold text-[#08090C]">
                        {tier.tier}
                      </p>
                      <p className="text-xs leading-relaxed text-[#262932]">
                        {tier.items.join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#08090C] border-b border-black/10 pb-1">
                  Selected Engineering Projects
                </h3>
                <div className="space-y-3">
                  {projects.slice(0, 5).map((proj) => (
                    <div key={proj.id} className="space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-semibold text-[#08090C]">
                          {proj.name}{" "}
                          <span className="font-normal text-xs text-[#3F434D]">
                            — {proj.subtitle}
                          </span>
                        </p>
                        <a
                          href={proj.liveUrl || proj.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#E11D48] hover:underline no-print"
                        >
                          <span>{proj.liveUrl ? "Live App" : "GitHub"}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                      <p className="text-xs leading-relaxed text-[#262932]">
                        {proj.solution}
                      </p>
                      <p className="font-mono text-[10px] text-[#5A606D]">
                        {proj.tags.join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#08090C] border-b border-black/10 pb-1">
                  Simulations &amp; Certifications
                </h3>
                <div className="space-y-2">
                  {credentials.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                    >
                      <div>
                        <p className="font-semibold text-[#08090C] text-xs sm:text-sm">
                          {c.title}
                        </p>
                        <p className="text-xs text-[#3F434D]">{c.issuer}</p>
                      </div>
                      <span className="font-mono text-[11px] text-[#5A606D] shrink-0">
                        {c.period}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
