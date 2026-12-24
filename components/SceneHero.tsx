"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  FileText,
  Github,
  Linkedin,
  Mail,
  Play,
} from "lucide-react";
import { MagneticWrap } from "@/components/MagneticWrap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playSpatialChime } from "@/lib/sound";
import type { ProfileData, SiteConfig } from "@/lib/types";

interface SceneHeroProps {
  site: SiteConfig;
  profile: ProfileData;
  soundEnabled: boolean;
  breakoutEpoch: number;
  onReplayOpening: () => void;
}

export function SceneHero({
  site,
  profile,
  soundEnabled,
  breakoutEpoch,
  onReplayOpening,
}: SceneHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  useEffect(() => {
    if (prefersReducedMotion || site.hero.roles.length <= 1) return;
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % site.hero.roles.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, site.hero.roles.length]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const hasResumePdf =
    Boolean(site.topBar.resumeUrl) &&
    !site.topBar.resumeUrl.toLowerCase().includes("todo");

  return (
    <section
      id="home"
      key={breakoutEpoch}
      style={{ perspective: 1300 }}
      className="relative mx-auto flex min-h-[84vh] max-w-6xl items-center px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="grid w-full gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 min-w-0 space-y-6">
          {/* Part 01: Telemetry Identity Badges */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0.4, y: 24, rotateX: 16 }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.48, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-2"
          >
            <Badge variant="gold">M.Sc. IT · Dhirubhai Ambani University</Badge>
            <Badge variant="accent">{profile.education.current.period}</Badge>
          </motion.div>

          {/* Part 02: Core Headline Stack */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0.4, y: 28, rotateX: 14 }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3"
          >
            <h1 className="font-serif text-4xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-[62px] lg:leading-[1.03]">
              <span className="block overflow-hidden">
                <span className="block">{site.hero.headline}</span>
              </span>
              <span className="block overflow-hidden">
                <span className="block italic text-[#F5B700]">
                  {site.hero.headlineAccent}
                </span>
              </span>
            </h1>

            <div className="min-h-[26px] flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={site.hero.roles[roleIndex]}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="font-mono text-xs sm:text-sm text-[#FCA5A5]"
                >
                  {site.hero.roles[roleIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Part 03: Positioning Summary + Primary CTAs */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0.4, y: 28, rotateX: 12 }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              Software engineer focused on backend architectures, full-stack web products, and practical AI agents.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <MagneticWrap>
                <Button
                  asChild
                  size="lg"
                  data-cursor="Explore"
                  onClick={() => playSpatialChime(soundEnabled, "open")}
                >
                  <a href="#projects">
                    <span>{site.hero.primaryButton}</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              </MagneticWrap>
              <MagneticWrap>
                <Button asChild variant="outline" size="lg" data-cursor="Resume">
                  <a
                    href={hasResumePdf ? site.topBar.resumeUrl : "#resume"}
                    {...(hasResumePdf ? { download: true } : {})}
                  >
                    <FileText
                      className="h-4 w-4 text-[#F5B700]"
                      aria-hidden="true"
                    />
                    <span>{site.hero.secondaryButton}</span>
                  </a>
                </Button>
              </MagneticWrap>
              <button
                type="button"
                onClick={onReplayOpening}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 font-mono text-xs text-[#94A3B8] hover:text-[#F5B700] transition-colors cursor-pointer"
              >
                <Play className="h-3 w-3 text-[#DC2626]" aria-hidden="true" />
                <span>Replay F1 Intro</span>
              </button>
            </div>
          </motion.div>

          {/* Part 04: Direct Social & Email Contacts */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0.4, y: 20, rotateX: 10 }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.52, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#94A3B8]"
          >
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              data-cursor="GitHub"
              className="inline-flex items-center gap-1.5 hover:text-[#F5B700] transition-colors"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer"
              data-cursor="LinkedIn"
              className="inline-flex items-center gap-1.5 hover:text-[#F5B700] transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href={`mailto:${profile.links.email}`}
              data-cursor="Email"
              className="inline-flex items-center gap-1.5 font-mono hover:text-[#F5B700] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profile.links.email}</span>
            </a>
          </motion.div>
        </div>

        {/* Part 05: 3D Perspective Studio Frame */}
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : {
                  opacity: 0.45,
                  y: 36,
                  rotateX: 12,
                  scale: 0.94,
                  clipPath: "inset(0 0 8% 0)",
                }
          }
          animate={{
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            clipPath: "inset(0 0 0% 0)",
          }}
          transition={{ duration: 0.72, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 min-w-0"
        >
          <div
            onPointerMove={handlePointerMove}
            onPointerLeave={() => {
              mouseX.set(0);
              mouseY.set(0);
            }}
            data-cursor="Studio"
            className="relative"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#F5B700]/16 via-[#DC2626]/12 to-transparent blur-2xl"
            />

            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { rotateX, rotateY, transformPerspective: 1100 }
              }
              className="relative overflow-hidden rounded-3xl border border-[#F5B700]/30 bg-[#091224] shadow-2xl shadow-black/70"
            >
              <Image
                src={site.hero.studioImage}
                alt="Dimple Bansal inside an architectural software engineering studio"
                width={1280}
                height={720}
                priority
                className="aspect-video w-full object-cover"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080D]/88 via-transparent to-transparent"
              />

              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#06080D]/82 px-4 py-2.5 backdrop-blur-md">
                <p className="font-mono text-[11px] text-[#E2E8F0] truncate">
                  Java · Spring Boot · Python · FastAPI · LangGraph
                </p>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#F5B700]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                  Gandhinagar
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
