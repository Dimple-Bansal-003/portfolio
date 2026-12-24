"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

export function F1Scrollbar() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const [headingDown, setHeadingDown] = useState(true);
  const [scrollable, setScrollable] = useState(true);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 210,
    damping: 28,
    mass: 0.4,
  });

  const carTopPercent = useTransform(smoothProgress, [0, 1], ["4%", "92%"]);

  useEffect(() => {
    const checkHeight = () => {
      setScrollable(
        document.documentElement.scrollHeight > window.innerHeight + 40
      );
    };
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollYRef.current;
      if (Math.abs(delta) > 4) {
        setHeadingDown(delta > 0);
        lastScrollYRef.current = y;
      }
    };
    checkHeight();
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
      aria-label="F1 car vertical page scrollbar"
      aria-controls="main-content"
      aria-valuenow={0}
      aria-valuemin={0}
      aria-valuemax={100}
      className="fixed right-1 sm:right-2.5 top-[74px] bottom-20 z-40 flex w-7 sm:w-9 flex-col items-center select-none no-print"
    >
      {/* Interactive Vertical Pit-Lane Racing Track */}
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
        title="Drag or click F1 track to scroll"
        className="relative h-full w-full cursor-pointer"
      >
        {/* Checkered Start Gate at Top */}
        <div
          aria-hidden="true"
          className="mx-auto h-2 w-4 rounded-xs border border-white/25 opacity-75"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #f8fafc 25%, #090d16 25%, #090d16 75%, #f8fafc 75%)",
            backgroundSize: "6px 6px",
          }}
        />

        {/* Vertical Carbon Pit-Lane Track Groove & Racing Gold Progress Gauge */}
        <div className="pointer-events-none absolute left-1/2 top-3 bottom-3 w-[3px] -translate-x-1/2 rounded-full bg-white/12 overflow-hidden">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scaleY: smoothProgress, transformOrigin: "top" }
            }
            className="h-full w-full bg-gradient-to-b from-[#DC2626] via-[#F5B700] to-[#F8FAFC]"
          />
        </div>

        {/* Checkered Finish Line at Bottom */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-2 w-4 -translate-x-1/2 rounded-xs border border-white/25 opacity-75"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #f8fafc 25%, #090d16 25%, #090d16 75%, #f8fafc 75%)",
            backgroundSize: "6px 6px",
          }}
        />

        {/* Top-View (Bird's-Eye View) F1 Car + Female Driver Thumb */}
        <motion.div
          style={
            prefersReducedMotion
              ? { top: "4%" }
              : { top: carTopPercent }
          }
          animate={{ rotate: headingDown ? 180 : 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_4px_14px_rgba(245,183,0,0.45)]"
        >
          {/* SVG Drawn Nose-UP by default (0deg = scrolling up, 180deg = scrolling down) */}
          <svg
            width="28"
            height="56"
            viewBox="0 0 36 72"
            fill="none"
            className="h-12 w-6 sm:h-14 sm:w-7"
          >
            {/* Front Wing (Top = Nose Direction) */}
            <rect
              x="5"
              y="3"
              width="26"
              height="6"
              rx="1.5"
              fill="#0B1530"
              stroke="#DC2626"
              strokeWidth="1.2"
            />
            <rect x="6" y="4.5" width="24" height="2" fill="#F5B700" />

            {/* Front Wheels (P-Zero slicks) */}
            <rect
              x="3.5"
              y="14"
              width="5.5"
              height="10.5"
              rx="2"
              fill="#0B0D12"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
            <rect
              x="27"
              y="14"
              width="5.5"
              height="10.5"
              rx="2"
              fill="#0B0D12"
              stroke="#E2E8F0"
              strokeWidth="1"
            />

            {/* Suspension Wishbones */}
            <line x1="9" y1="19" x2="15" y2="20" stroke="#94A3B8" strokeWidth="1.3" />
            <line x1="27" y1="19" x2="21" y2="20" stroke="#94A3B8" strokeWidth="1.3" />
            <line x1="9" y1="53" x2="15" y2="52" stroke="#94A3B8" strokeWidth="1.3" />
            <line x1="27" y1="53" x2="21" y2="52" stroke="#94A3B8" strokeWidth="1.3" />

            {/* Floor Carbon Undertray */}
            <path d="M11 24H25L27 56H9Z" fill="#0D111A" />

            {/* Navy Monocoque & Sculpted Nosecone with Yellow Tip */}
            <path
              d="M15.5 6L20.5 6L21.5 22L24.5 34L22.5 57H13.5L11.5 34L14.5 22Z"
              fill="#0A1636"
              stroke="#DC2626"
              strokeWidth="0.9"
            />
            <path d="M15.8 6H20.2L20.8 18H15.2Z" fill="#F5B700" />
            <path d="M17 18H19V25H17Z" fill="#DC2626" />

            {/* Sculpted Sidepods with Crimson & Gold Flank Trim */}
            <rect x="10.5" y="27" width="4" height="20" rx="2" fill="#09132E" />
            <rect x="21.5" y="27" width="4" height="20" rx="2" fill="#09132E" />
            <rect x="10.5" y="30" width="1.2" height="14" fill="#DC2626" />
            <rect x="24.3" y="30" width="1.2" height="14" fill="#DC2626" />

            {/* Airbox Intake behind cockpit */}
            <rect x="16" y="37" width="4" height="11" rx="1.5" fill="#F5B700" />

            {/* Halo Safety Arch */}
            <path
              d="M14.5 34C14.5 28.5 21.5 28.5 21.5 34"
              stroke="#E2E8F0"
              strokeWidth="1.4"
              fill="none"
            />

            {/* Female Driver Helmet & Flowing Hair inside Cockpit */}
            <circle cx="18" cy="33.5" r="2.6" fill="#F8FAFC" />
            <path d="M16.2 32.5H19.8V33.6H16.2Z" fill="#0F172A" />
            <path
              d="M18 36C18 37.5 18.6 39 18 40.5"
              stroke="#171210"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Rear Wheels (wider Pirelli slicks) */}
            <rect
              x="3"
              y="47"
              width="6.5"
              height="12"
              rx="2.2"
              fill="#0B0D12"
              stroke="#F5B700"
              strokeWidth="1"
            />
            <rect
              x="26.5"
              y="47"
              width="6.5"
              height="12"
              rx="2.2"
              fill="#0B0D12"
              stroke="#F5B700"
              strokeWidth="1"
            />

            {/* Rear Wing + FIA Rain LED */}
            <rect
              x="7.5"
              y="61"
              width="21"
              height="5.5"
              rx="1.2"
              fill="#0A1636"
              stroke="#DC2626"
              strokeWidth="1.2"
            />
            <rect x="17.2" y="66.2" width="1.6" height="2.4" fill="#EF4444" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
