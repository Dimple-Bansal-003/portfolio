"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  Play,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { playPrismHarmonic, playSpatialChime } from "@/lib/sound";
import type { ProfileData, SiteConfig } from "@/lib/types";

interface SceneHeroProps {
  site: SiteConfig;
  profile: ProfileData;
  soundEnabled: boolean;
  onReplayOpening: () => void;
  onOpenCV: () => void;
  onPulseCore: () => void;
}

export function SceneHero({
  site,
  profile,
  soundEnabled,
  onReplayOpening,
  onOpenCV,
  onPulseCore,
}: SceneHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || site.hero.roles.length <= 1) return;
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % site.hero.roles.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, site.hero.roles.length]);

  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-between px-4 py-12 sm:px-6 sm:py-16"
    >
      {/* Top Status Telemetry Bar */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4"
      >
        <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest text-[#989DA8]">
          <span className="h-2 w-2 rounded-full bg-[#FF2E36]" />
          <span>{site.hero.eyebrow}</span>
        </div>

        <div className="min-h-[20px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.span
              key={site.hero.roles[roleIndex]}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.24 }}
              className="font-mono text-[11px] text-[#E5E7EB]"
            >
              {site.hero.roles[roleIndex]}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Editorial Display Statement (Left-weighted cleanly on desktop beside 3D Monolith) */}
      <div className="my-auto py-10 sm:py-14 space-y-6 lg:max-w-[590px]">
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-4xl sm:text-6xl lg:text-[66px] font-medium tracking-tight text-[#F5F5F0] leading-[1.03]"
        >
          {site.hero.headline}{" "}
          <span className="italic text-[#989DA8]">{site.hero.headlineAccent}</span>
        </motion.h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="max-w-lg text-base sm:text-lg leading-relaxed text-[#A3A8B3]"
        >
          I build scalable backend services in{" "}
          <span className="text-[#F5F5F0] font-medium">Java, Spring Boot, Python &amp; FastAPI</span>
          , relational schemas in PostgreSQL, and stateful AI workflows using{" "}
          <span className="text-[#F5F5F0] font-medium">LangGraph, RAG &amp; MCP</span>.
        </motion.p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22 }}
          className="flex flex-wrap items-center gap-3 pt-2"
        >
          <Button
            asChild
            size="lg"
            onClick={() => playSpatialChime(soundEnabled, "open")}
          >
            <a href="#works">
              <span>{site.hero.primaryButton}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => {
              playSpatialChime(soundEnabled, "open");
              onOpenCV();
            }}
          >
            <FileText className="h-4 w-4 text-[#FF2E36]" aria-hidden="true" />
            <span>{site.hero.secondaryButton}</span>
          </Button>

          <button
            type="button"
            onClick={() => {
              playPrismHarmonic(soundEnabled);
              onPulseCore();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#111319]/85 px-3.5 py-2.5 font-mono text-xs text-[#D4D6DC] hover:border-[#FF2E36]/60 hover:text-white transition-colors cursor-pointer backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF2E36]" aria-hidden="true" />
            <span>Pulse 3D Core</span>
          </button>

          <button
            type="button"
            onClick={onReplayOpening}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 font-mono text-xs text-[#989DA8] hover:text-[#F5F5F0] transition-colors cursor-pointer"
          >
            <Play className="h-3 w-3 text-[#FF2E36]" aria-hidden="true" />
            <span>Replay Aperture</span>
          </button>
        </motion.div>
      </div>

      {/* Crisp Architectural Bottom Specification Strip */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28 }}
        className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-3"
      >
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#686E7A]">
            Discipline
          </p>
          <p className="text-xs sm:text-sm text-[#E5E7EB]">
            Backend Engineering · Full-Stack Web · Applied AI
          </p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#686E7A]">
            Core Stack
          </p>
          <p className="font-mono text-xs text-[#E5E7EB]">
            Java · Spring Boot · Python · FastAPI · React · SQL
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#686E7A]">
            Direct Links
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#989DA8]">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F5F5F0] transition-colors"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F5F5F0] transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${profile.links.email}`}
              className="inline-flex items-center gap-1 font-mono text-[11px] hover:text-[#F5F5F0] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profile.links.email}</span>
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
