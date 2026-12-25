"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FileText, Menu, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { playSpatialChime } from "@/lib/sound";
import type { SiteConfig } from "@/lib/types";

interface StudioNavProps {
  site: SiteConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  onOpenCV: () => void;
}

const NAV_ITEMS = [
  { id: "home", href: "#home", label: "Overview" },
  { id: "disciplines", href: "#disciplines", label: "Disciplines" },
  { id: "works", href: "#works", label: "Works" },
  { id: "capabilities", href: "#capabilities", label: "Stack" },
  { id: "background", href: "#background", label: "Record" },
  { id: "contact", href: "#contact", label: "Connect" },
];

export function StudioNav({
  site,
  soundEnabled,
  onToggleSound,
  onReplayIntro,
  onOpenCV,
}: StudioNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const updateActiveSection = () => {
      const threshold = window.innerHeight * 0.36;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (atBottom) {
        setActiveId("contact");
        return;
      }

      let current = "home";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#08090C]/90 backdrop-blur-md no-print">
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#FF2E36] via-[#E5E7EB] to-[#F4F3EE]"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={onOpenCV}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[#F4F3EE] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#08090C]"
      >
        Skip to Curriculum Vitae
      </button>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 pr-8 sm:px-6 sm:pr-11">
        <a
          href="#home"
          onClick={() => playSpatialChime(soundEnabled, "step")}
          className="flex items-center gap-3 min-w-0 group"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/20 bg-[#111319] font-mono text-[11px] font-bold tracking-tighter text-[#F4F3EE] group-hover:border-[#FF2E36] transition-colors">
            DB
          </span>
          <span className="font-sans text-sm font-semibold tracking-tight text-[#F5F5F0] truncate">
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
                onClick={() => {
                  setActiveId(item.id);
                  playSpatialChime(soundEnabled, "step");
                }}
                className={`relative px-2.5 lg:px-3 py-1.5 font-mono text-[11px] tracking-wide transition-colors ${
                  active
                    ? "text-[#F5F5F0]"
                    : "text-[#8E94A0] hover:text-[#F5F5F0]"
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="atelierNavIndicator"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute inset-x-2.5 -bottom-[1px] h-[2px] bg-[#FF2E36]"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReplayIntro}
            title="Replay 3D Spatial Opening"
            aria-label="Replay 3D spatial opening"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-[#111319] text-[#989DA8] hover:border-white/30 hover:text-[#F5F5F0] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            title={soundEnabled ? "Sound On" : "Sound Off"}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer ${
              soundEnabled
                ? "border-[#FF2E36]/50 bg-[#FF2E36]/12 text-[#F5F5F0]"
                : "border-white/12 bg-[#111319] text-[#989DA8] hover:border-white/30 hover:text-[#F5F5F0]"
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
            onClick={() => {
              playSpatialChime(soundEnabled, "open");
              onOpenCV();
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#F4F3EE] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#08090C] hover:bg-white transition-colors cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume / CV</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={onReplayIntro}
            aria-label="Replay 3D spatial opening"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-[#111319] text-[#989DA8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenCV}
            className="inline-flex items-center gap-1 rounded-md bg-[#F4F3EE] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#08090C]"
          >
            <span>CV</span>
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-[#111319] text-[#F5F5F0]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#08090C] px-4 py-3 pr-8 md:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-md px-3 py-2 font-mono text-xs transition-colors ${
                  activeId === item.id
                    ? "bg-white/10 text-[#F5F5F0] border-l-2 border-[#FF2E36]"
                    : "text-[#989DA8] hover:bg-white/5 hover:text-[#F5F5F0]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
