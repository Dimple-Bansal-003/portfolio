"use client";

import { Award, ExternalLink, FileText, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CredentialItem, TimelineItem } from "@/lib/types";

interface RecordAndCVProps {
  timeline: TimelineItem[];
  credentials: CredentialItem[];
  onOpenCV: () => void;
}

export function RecordAndCV({
  timeline,
  credentials,
  onOpenCV,
}: RecordAndCVProps) {
  const academicRows = timeline
    .filter((item) => item.id !== "programs-2025")
    .slice()
    .reverse();

  return (
    <section
      id="background"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 border-t border-white/[0.08] space-y-12"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#FF2E36]">
            05 · Academic Record &amp; Credentials
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F0]">
            Education &amp;{" "}
            <span className="italic text-[#989DA8]">verified milestones.</span>
          </h2>
        </div>

        <Button type="button" variant="outline" onClick={onOpenCV}>
          <FileText className="h-4 w-4 text-[#FF2E36]" aria-hidden="true" />
          <span>Inspect Interactive CV</span>
        </Button>
      </div>

      {/* Flat Responsive 12-Col Grid (zero wrapper grid bugs) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Academic Timeline */}
        <div className="lg:col-span-6 space-y-4 min-w-0">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#989DA8]">
            <GraduationCap className="h-4 w-4 text-[#FF2E36]" aria-hidden="true" />
            <span>Academic Chronology</span>
          </p>

          <div className="divide-y divide-white/[0.08] rounded-xl border border-white/10 bg-[#111319]/85">
            {academicRows.map((item) => (
              <div key={item.id} className="p-5 sm:p-6 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#FF2E36]">
                    {item.period}
                  </span>
                  <span className="font-mono text-[11px] text-[#989DA8]">
                    {item.subtitle}
                  </span>
                </div>
                <h3 className="text-base font-medium text-[#F5F5F0]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#989DA8]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Programs & Certifications */}
        <div className="lg:col-span-6 space-y-4 min-w-0">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#989DA8]">
            <Award className="h-4 w-4 text-[#D4B475]" aria-hidden="true" />
            <span>Simulations &amp; Certifications</span>
          </p>

          <div className="divide-y divide-white/[0.08] rounded-xl border border-white/10 bg-[#111319]/85">
            {credentials.map((cred) => (
              <div key={cred.id} className="p-5 sm:p-6 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant={cred.kind === "Experience" ? "accent" : "gold"}
                  >
                    {cred.kind}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#686E7A]">
                    {cred.period}
                  </span>
                </div>

                <h3 className="text-base font-medium text-[#F5F5F0]">
                  {cred.title}
                </h3>

                <p className="text-xs leading-relaxed text-[#989DA8]">
                  {cred.highlights[0]}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-[11px] text-[#D4D6DC]">
                    {cred.issuer}
                  </span>
                  {cred.link && (
                    <a
                      href={cred.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#FF2E36] hover:underline"
                    >
                      <span>View Repo</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
