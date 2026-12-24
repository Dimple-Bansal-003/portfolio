"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  ExternalLink,
  FileText,
  GraduationCap,
  Printer,
} from "lucide-react";
import {
  StackedPartCard,
  StackedSectionDeck,
} from "@/components/StackedPartSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  CredentialItem,
  ProfileData,
  SiteConfig,
  TimelineItem,
} from "@/lib/types";

interface EducationTimelineProps {
  timeline: TimelineItem[];
  credentials: CredentialItem[];
  profile: ProfileData;
  site: SiteConfig;
}

export function EducationTimeline({
  timeline,
  credentials,
  profile,
  site,
}: EducationTimelineProps) {
  const prefersReducedMotion = useReducedMotion();

  const hasResumePdf =
    Boolean(site.topBar.resumeUrl) &&
    !site.topBar.resumeUrl.toLowerCase().includes("todo");

  return (
    <section
      id="education"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 border-t border-white/10"
    >
      <StackedSectionDeck className="space-y-12">
        <StackedPartCard index={0} className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[#F5B700]">
            05 · Background &amp; Credentials
          </p>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
            Education &amp;{" "}
            <span className="italic text-[#DC2626]">Recognition</span>
          </h2>
        </StackedPartCard>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Part 01: Academic Record Stack */}
          <StackedPartCard index={1} className="lg:col-span-6 space-y-4 min-w-0">
            <p className="flex items-center gap-2 font-mono text-xs text-[#F5B700]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>ACADEMIC RECORD</span>
            </p>

            <div className="divide-y divide-white/10 rounded-3xl border border-white/12 bg-[#091224]/75 backdrop-blur-md">
              {timeline.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0.85, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="p-5 flex flex-col gap-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#F5B700]">
                      {item.period}
                    </span>
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      {item.subtitle}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#F8FAFC]">
                    {item.title}
                  </h3>
                </motion.div>
              ))}
            </div>
          </StackedPartCard>

          {/* Part 02: Credentials & Experience Stack */}
          <StackedPartCard index={2} className="lg:col-span-6 space-y-4 min-w-0">
            <p className="flex items-center gap-2 font-mono text-xs text-[#FCA5A5]">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>PROGRAMS &amp; CERTIFICATIONS</span>
            </p>

            <div className="divide-y divide-white/10 rounded-3xl border border-white/12 bg-[#091224]/75 backdrop-blur-md">
              {credentials.map((cred, idx) => (
                <motion.div
                  key={cred.id}
                  initial={prefersReducedMotion ? false : { opacity: 0.85, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="p-5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={cred.kind === "Experience" ? "accent" : "gold"}>
                      {cred.kind}
                    </Badge>
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      {cred.period}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#F8FAFC]">
                    {cred.title}
                  </h3>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#F5B700]">
                      {cred.issuer}
                    </span>
                    {cred.link && (
                      <a
                        href={cred.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#FCA5A5] hover:underline"
                      >
                        <span>Repo</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </StackedPartCard>
        </div>

        {/* Part 03: Clean Resume Deck */}
        <StackedPartCard index={3}>
          <div
            id="resume"
            className="rounded-3xl border border-[#F5B700]/30 bg-[#091224]/80 p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between backdrop-blur-md"
          >
            <div>
              <p className="font-mono text-xs text-[#F5B700]">RESUME</p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#F8FAFC] mt-0.5">
                {profile.name} — Curriculum Vitae
              </h3>
            </div>

            <div className="flex flex-wrap gap-3 no-print">
              {hasResumePdf && (
                <Button asChild data-cursor="Download">
                  <a href={site.topBar.resumeUrl} download>
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </Button>
              )}
              <Button
                type="button"
                variant={hasResumePdf ? "outline" : "default"}
                onClick={() => window.print()}
                data-cursor="Print"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / Save Resume PDF</span>
              </Button>
            </div>
          </div>
        </StackedPartCard>
      </StackedSectionDeck>
    </section>
  );
}
