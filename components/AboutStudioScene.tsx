"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Compass } from "lucide-react";
import {
  StackedPartCard,
  StackedSectionDeck,
} from "@/components/StackedPartSection";
import { Badge } from "@/components/ui/badge";
import { playSpatialChime } from "@/lib/sound";
import type { ProfileData, SiteConfig } from "@/lib/types";

interface AboutStudioSceneProps {
  profile: ProfileData;
  site: SiteConfig;
  soundEnabled: boolean;
}

export function AboutStudioScene({
  profile,
  site,
  soundEnabled,
}: AboutStudioSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const gazeX = useMotionValue(0);
  const gazeY = useMotionValue(0);
  const smoothGazeX = useSpring(gazeX, { stiffness: 110, damping: 20 });
  const smoothGazeY = useSpring(gazeY, { stiffness: 110, damping: 20 });
  const tiltY = useTransform(smoothGazeX, [-0.5, 0.5], [-4.5, 4.5]);
  const tiltX = useTransform(smoothGazeY, [-0.5, 0.5], [4.5, -4.5]);

  const activePillar =
    profile.aboutPillars[activeIndex] ?? profile.aboutPillars[0];
  const isCrimson = activePillar?.accent === "teal";

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    gazeX.set((e.clientX - rect.left) / rect.width - 0.5);
    gazeY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      id="about"
      onPointerMove={handleMove}
      onPointerLeave={() => {
        gazeX.set(0);
        gazeY.set(0);
      }}
      className="mx-auto flex min-h-[78vh] max-w-6xl items-center px-4 py-16 sm:px-6 sm:py-24 border-t border-white/10"
    >
      <StackedSectionDeck className="grid w-full gap-12 lg:grid-cols-12 lg:items-center">
        <StackedPartCard index={0} className="lg:col-span-5 min-w-0">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }
            }
            className="relative mx-auto max-w-[350px] overflow-hidden rounded-3xl border border-[#F5B700]/25 bg-[#091224] shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                background: isCrimson
                  ? "radial-gradient(circle at 20% 20%, rgba(220,38,38,0.24), transparent 55%)"
                  : "radial-gradient(circle at 20% 20%, rgba(245,183,0,0.22), transparent 55%)",
              }}
            />

            <div className="relative animate-breath">
              <Image
                src={site.hero.portraitImage}
                alt="Portrait of Dimple Bansal"
                width={440}
                height={440}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[34%] h-[9%] bg-[#06080D]/70 blur-[2px] animate-eye-blink"
              />
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-white/10 bg-[#06080D]/90 px-4 py-3 font-mono text-[11px] backdrop-blur-md">
              <span className={isCrimson ? "text-[#FCA5A5]" : "text-[#F5B700]"}>
                {activePillar?.title}
              </span>
              <span className="text-[#94A3B8]">DAU · M.Sc. IT</span>
            </div>
          </motion.div>
        </StackedPartCard>

        <div className="lg:col-span-7 min-w-0 space-y-8">
          <StackedPartCard index={1} className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[#F5B700]">
              02 · Engineering Mindset
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
              Clarity under the{" "}
              <span className="italic text-[#DC2626]">abstractions</span>
            </h2>
            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              {profile.intro}
            </p>
          </StackedPartCard>

          <StackedPartCard index={2} className="space-y-5">
            <div className="flex flex-wrap gap-2">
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
                    className={`relative rounded-full px-4 py-2 font-mono text-xs transition-colors cursor-pointer ${
                      selected
                        ? "text-[#06080D] font-semibold"
                        : "border border-white/15 bg-[#091224]/65 text-[#CBD5E1] hover:border-[#F5B700]/55"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="aboutPillarTab"
                        transition={{
                          type: "spring",
                          stiffness: 320,
                          damping: 28,
                        }}
                        className="absolute inset-0 rounded-full bg-[#F5B700]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{pillar.title}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="rounded-2xl border border-white/12 bg-[#091224]/75 p-6 backdrop-blur-md space-y-4"
              >
                <p className="text-sm leading-relaxed text-[#E2E8F0]">
                  {activePillar.summary}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activePillar.stack.map((tech) => (
                    <Badge key={tech} variant={isCrimson ? "accent" : "gold"}>
                      {tech}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </StackedPartCard>
        </div>
      </StackedSectionDeck>
    </section>
  );
}
