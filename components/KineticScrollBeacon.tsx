"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const WAYPOINTS = [
  { id: "home", label: "01" },
  { id: "disciplines", label: "02" },
  { id: "works", label: "03" },
  { id: "capabilities", label: "04" },
  { id: "background", label: "05" },
  { id: "contact", label: "06" },
];

export function KineticScrollBeacon() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [scrollable, setScrollable] = useState(true);
  const [percent, setPercent] = useState(0);

  const { scrollYProgress, scrollY } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.4,
  });
  const velocity = useVelocity(scrollY);
  const diamondSpin = useTransform(velocity, [-1500, 0, 1500], [-135, 45, 225]);
  const beaconTop = useTransform(smoothProgress, [0, 1], ["4%", "94%"]);

  useEffect(() => {
    const checkHeight = () => {
      setScrollable(
        document.documentElement.scrollHeight > window.innerHeight + 40
      );
    };
    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setPercent(Math.round((window.scrollY / max) * 100));
    };
    checkHeight();
    onScroll();
    window.addEventListener("resize", checkHeight);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", checkHeight);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const scrubToClientY = (clientY: number) => {
    const rail = trackRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (clientY - rect.top) / Math.max(1, rect.height))
    );
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({ top: ratio * maxScroll, behavior: "auto" });
  };

  if (!scrollable) return null;

  return (
    <div
      role="scrollbar"
      aria-label="Spatial kinetic diamond page scroll tracker"
      aria-controls="main-content"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="fixed right-1 sm:right-2.5 top-[72px] bottom-6 z-40 flex w-7 sm:w-8 flex-col items-center gap-2 select-none no-print"
    >
      <span className="font-mono text-[9px] text-[#686E7A] tabular-nums">
        {String(percent).padStart(2, "0")}%
      </span>

      <div
        ref={trackRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          scrubToClientY(e.clientY);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) scrubToClientY(e.clientY);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          try {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
          } catch {
            // Ignore capture release errors
          }
        }}
        title="Click or drag kinetic axis to scroll"
        className="relative flex-1 w-full cursor-pointer"
      >
        {/* Background Precision Hairline Axis */}
        <div className="pointer-events-none absolute left-1/2 top-0 bottom-0 w-[1.5px] -translate-x-1/2 bg-white/10 overflow-hidden rounded-full">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scaleY: smoothProgress, transformOrigin: "top" }
            }
            className="h-full w-full bg-gradient-to-b from-[#FF2E36] via-[#E5E7EB] to-[#F4F3EE]"
          />
        </div>

        {/* Waypoint Ticks */}
        {WAYPOINTS.map((wp, idx) => (
          <div
            key={wp.id}
            style={{ top: `${Math.round((idx / (WAYPOINTS.length - 1)) * 90 + 4)}%` }}
            className="pointer-events-none absolute left-1/2 h-[1px] w-2 -translate-x-1/2 bg-white/25"
            aria-hidden="true"
          />
        ))}

        {/* Orbiting 3D-Rotated Diamond Prism Beacon */}
        <motion.div
          style={
            prefersReducedMotion
              ? { top: "4%" }
              : { top: beaconTop }
          }
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { rotate: diamondSpin }}
            className="relative flex h-4 w-4 items-center justify-center rounded-[2px] border border-[#F4F3EE] bg-[#08090C] shadow-[0_0_16px_rgba(255,46,54,0.45)]"
          >
            <span className="h-1.5 w-1.5 bg-[#FF2E36]" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
