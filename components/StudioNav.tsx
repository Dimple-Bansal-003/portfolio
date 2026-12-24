"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring } from "framer-motion";
import { Command, FileText, Menu, Volume2, VolumeX, X } from "lucide-react";
import { CommandPalette } from "@/components/CommandPalette";
import { playSpatialChime } from "@/lib/sound";
import type { ProfileData, ProjectItem, SiteConfig } from "@/lib/types";

interface StudioNavProps {
  site: SiteConfig;
  profile: ProfileData;
  projects: ProjectItem[];
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const NAV_ITEMS = [
  { id: "home", href: "#home", label: "Home" },
  { id: "about", href: "#about", label: "About" },
  { id: "projects", href: "#projects", label: "Projects" },
  { id: "skills", href: "#skills", label: "Skills" },
  { id: "education", href: "#education", label: "Education" },
  { id: "resume", href: "#resume", label: "Resume" },
  { id: "contact", href: "#contact", label: "Contact" },
];

export function StudioNav({
  site,
  profile,
  projects,
  soundEnabled,
  onToggleSound,
}: StudioNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const hasResumePdf =
    Boolean(site.topBar.resumeUrl) &&
    !site.topBar.resumeUrl.toLowerCase().includes("todo");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06080D]/85 backdrop-blur-md no-print">
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-[#DC2626] via-[#F5B700] to-[#F8FAFC]"
          aria-hidden="true"
        />

        <a
          href={hasResumePdf ? site.topBar.resumeUrl : "#resume"}
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[#F5B700] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#06080D]"
        >
          Skip to resume
        </a>

        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 pr-8 sm:px-6 sm:pr-12">
          <a
            href="#home"
            onClick={() => playSpatialChime(soundEnabled, "step")}
            className="flex items-center gap-2.5 text-sm font-medium text-[#F8FAFC] hover:text-[#F5B700] transition-colors min-w-0"
          >
            <Image
              src={site.hero.portraitImage}
              alt={profile.name}
              width={32}
              height={32}
              className="h-8 w-8 rounded-full border border-[#F5B700]/60 object-cover shrink-0"
            />
            <span className="font-serif text-lg font-medium tracking-tight truncate">
              {site.topBar.brandLabel}
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => playSpatialChime(soundEnabled, "step")}
                  className={`relative px-2 lg:px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "text-[#F8FAFC]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="horizonNavUnderline"
                      transition={{
                        type: "spring",
                        stiffness: 340,
                        damping: 30,
                      }}
                      className="absolute inset-x-3 bottom-0 h-[1.5px] bg-[#F5B700]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
              title={soundEnabled ? "Sound On" : "Sound Off"}
              className={`ml-2 inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                soundEnabled
                  ? "border-[#F5B700]/60 bg-[#F5B700]/15 text-[#F5B700]"
                  : "border-white/12 bg-white/[0.03] text-[#94A3B8] hover:border-white/30"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick navigation palette"
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-[#94A3B8] hover:border-[#F5B700]/55 hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              <Command className="h-3 w-3" aria-hidden="true" />
              <span>K</span>
            </button>

            <a
              href={hasResumePdf ? site.topBar.resumeUrl : "#resume"}
              {...(hasResumePdf ? { download: true } : {})}
              className="ml-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/50 bg-[#DC2626]/14 px-3 py-1.5 font-mono text-xs text-[#FCA5A5] hover:bg-[#DC2626]/26 transition-colors"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{site.topBar.skipToResumeLabel}</span>
            </a>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
              className="inline-flex items-center justify-center rounded-full border border-white/12 p-2 text-[#F8FAFC] hover:bg-white/5"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#F5B700]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick navigation palette"
              className="inline-flex items-center justify-center rounded-full border border-white/12 p-2 text-[#F8FAFC] hover:bg-white/5"
            >
              <Command className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-full border border-white/12 p-2 text-[#F8FAFC] hover:bg-white/5"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-white/10 bg-[#06080D] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                    activeId === item.id
                      ? "bg-[#F5B700]/14 text-[#F5B700] font-medium"
                      : "text-[#CBD5E1] hover:bg-white/5 hover:text-[#F8FAFC]"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        profile={profile}
        projects={projects}
        site={site}
      />
    </>
  );
}
