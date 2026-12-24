"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { playSpatialChime } from "@/lib/sound";

interface SpatialFlightDockProps {
  soundEnabled: boolean;
  onReplayF1: () => void;
}

const STATIONS = [
  { id: "home", code: "01", label: "Grid" },
  { id: "about", code: "02", label: "Mindset" },
  { id: "projects", code: "03", label: "Systems" },
  { id: "skills", code: "04", label: "Telemetry" },
  { id: "education", code: "05", label: "Stints" },
  { id: "contact", code: "06", label: "Pit Radio" },
];

export function SpatialFlightDock({
  soundEnabled,
  onReplayF1,
}: SpatialFlightDockProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [autopilot, setAutopilot] = useState(false);
  const programmaticScrollRef = useRef(false);

  useEffect(() => {
    const targets = STATIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const idx = STATIONS.findIndex((s) => s.id === visible[0].target.id);
          if (idx !== -1) setActiveIndex(idx);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autopilot) return;

    const cancelOnInput = () => {
      if (!programmaticScrollRef.current) setAutopilot(false);
    };
    window.addEventListener("wheel", cancelOnInput, { passive: true });
    window.addEventListener("touchstart", cancelOnInput, { passive: true });
    return () => {
      window.removeEventListener("wheel", cancelOnInput);
      window.removeEventListener("touchstart", cancelOnInput);
    };
  }, [autopilot]);

  useEffect(() => {
    if (!autopilot) return;

    const id = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = prev + 1;
        if (next >= STATIONS.length) {
          setAutopilot(false);
          return prev;
        }
        const el = document.getElementById(STATIONS[next].id);
        if (el) {
          programmaticScrollRef.current = true;
          playSpatialChime(soundEnabled, "step");
          el.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
          window.setTimeout(() => {
            programmaticScrollRef.current = false;
          }, 900);
        }
        return next;
      });
    }, 3600);

    return () => window.clearInterval(id);
  }, [autopilot, prefersReducedMotion, soundEnabled]);

  const flyTo = (idx: number) => {
    setAutopilot(false);
    const bounded = Math.max(0, Math.min(STATIONS.length - 1, idx));
    playSpatialChime(soundEnabled, "select");
    document.getElementById(STATIONS[bounded].id)?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const toggleAutopilot = () => {
    if (autopilot) {
      setAutopilot(false);
      return;
    }
    playSpatialChime(soundEnabled, "open");
    if (activeIndex >= STATIONS.length - 1) {
      programmaticScrollRef.current = true;
      document.getElementById("home")?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 900);
      setActiveIndex(0);
    }
    setAutopilot(true);
  };

  const current = STATIONS[activeIndex] ?? STATIONS[0];

  return (
    <aside
      aria-label="F1 pit-wall section navigation dock"
      className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-36px)] max-w-lg -translate-x-1/2 no-print"
    >
      <div className="flex items-center justify-between gap-2 rounded-full border border-[#F5B700]/30 bg-[#080E1D]/92 px-3 py-1.5 shadow-2xl shadow-black/80 backdrop-blur-md">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626] shrink-0" />
          <span className="hidden sm:inline font-mono text-[11px] text-[#F5B700] truncate">
            {current.code} · {current.label}
          </span>
          <span className="sm:hidden font-mono text-[11px] text-[#F5B700]">
            {current.code}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => flyTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous station"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {STATIONS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => flyTo(idx)}
              aria-label={`Jump to ${s.label}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? "w-5 bg-[#F5B700]"
                  : "w-2 bg-white/20 hover:bg-[#DC2626]/70"
              }`}
            />
          ))}

          <button
            type="button"
            onClick={() => flyTo(activeIndex + 1)}
            disabled={activeIndex === STATIONS.length - 1}
            aria-label="Next station"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleAutopilot}
            data-cursor={autopilot ? "Pause" : "Tour"}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B700] px-3 py-1 font-mono text-[11px] font-semibold text-[#06080D] hover:bg-[#FACC15] transition-colors cursor-pointer"
          >
            {autopilot ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>Auto-Tour</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setAutopilot(false);
              onReplayF1();
            }}
            aria-label="Replay F1 intro"
            title="Replay F1 Turntable & Breakout"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#DC2626]/45 bg-[#DC2626]/12 text-[#F8FAFC] hover:border-[#F5B700] hover:text-[#F5B700] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
