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
    stiffness: 220,
    damping: 28,
    mass: 0.4,
  });

  const carTopPercent = useTransform(smoothProgress, [0, 1], ["4%", "93%"]);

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
      className="fixed right-1 sm:right-2 top-[72px] bottom-5 z-40 flex w-7 sm:w-8 flex-col items-center select-none no-print"
    >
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
        <div
          aria-hidden="true"
          className="mx-auto h-1.5 w-3.5 rounded-[2px] border border-white/25 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #f4f3ee 25%, #08090c 25%, #08090c 75%, #f4f3ee 75%)",
            backgroundSize: "5px 5px",
          }}
        />

        <div className="pointer-events-none absolute left-1/2 top-2.5 bottom-2.5 w-[2px] -translate-x-1/2 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scaleY: smoothProgress, transformOrigin: "top" }
            }
            className="h-full w-full bg-gradient-to-b from-[#FF2E36] via-[#E5E7EB] to-[#F4F3EE]"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-1.5 w-3.5 -translate-x-1/2 rounded-[2px] border border-white/25 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #f4f3ee 25%, #08090c 25%, #08090c 75%, #f4f3ee 75%)",
            backgroundSize: "5px 5px",
          }}
        />

        {/* Top-View (Bird's-Eye View) Carbon / Corsa Scarlet / Ivory F1 Car */}
        <motion.div
          style={
            prefersReducedMotion
              ? { top: "4%" }
              : { top: carTopPercent }
          }
          animate={{ rotate: headingDown ? 180 : 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_4px_12px_rgba(255,46,54,0.35)]"
        >
          <svg
            width="24"
            height="50"
            viewBox="0 0 36 72"
            fill="none"
            className="h-11 w-5 sm:h-12 sm:w-6"
          >
            {/* Front Wing */}
            <rect
              x="5"
              y="3"
              width="26"
              height="6"
              rx="1.5"
              fill="#10131C"
              stroke="#E11D48"
              strokeWidth="1.2"
            />
            <rect x="6" y="4.5" width="24" height="1.8" fill="#F4F3EE" />

            {/* Front Slicks */}
            <rect
              x="3.5"
              y="14"
              width="5.5"
              height="10.5"
              rx="2"
              fill="#0B0D12"
              stroke="#F4F3EE"
              strokeWidth="0.9"
            />
            <rect
              x="27"
              y="14"
              width="5.5"
              height="10.5"
              rx="2"
              fill="#0B0D12"
              stroke="#F4F3EE"
              strokeWidth="0.9"
            />

            {/* Suspension Wishbones */}
            <line x1="9" y1="19" x2="15" y2="20" stroke="#9CA3AF" strokeWidth="1.2" />
            <line x1="27" y1="19" x2="21" y2="20" stroke="#9CA3AF" strokeWidth="1.2" />
            <line x1="9" y1="53" x2="15" y2="52" stroke="#9CA3AF" strokeWidth="1.2" />
            <line x1="27" y1="53" x2="21" y2="52" stroke="#9CA3AF" strokeWidth="1.2" />

            {/* Carbon Floor */}
            <path d="M11 24H25L27 56H9Z" fill="#0B0D12" />

            {/* Monocoque & Scarlet Nose */}
            <path
              d="M15.5 6L20.5 6L21.5 22L24.5 34L22.5 57H13.5L11.5 34L14.5 22Z"
              fill="#11141D"
              stroke="#9CA3AF"
              strokeWidth="0.8"
            />
            <path d="M15.8 6H20.2L20.8 18H15.2Z" fill="#E11D48" />
            <path d="M17.2 18H18.8V26H17.2Z" fill="#F4F3EE" />

            {/* Sidepods */}
            <rect x="10.5" y="27" width="4" height="20" rx="2" fill="#11141D" />
            <rect x="21.5" y="27" width="4" height="20" rx="2" fill="#11141D" />
            <rect x="10.5" y="30" width="1.2" height="14" fill="#E11D48" />
            <rect x="24.3" y="30" width="1.2" height="14" fill="#E11D48" />

            {/* Airbox Intake */}
            <rect x="16" y="37" width="4" height="11" rx="1.5" fill="#E11D48" />

            {/* Halo */}
            <path
              d="M14.5 34C14.5 28.5 21.5 28.5 21.5 34"
              stroke="#F4F3EE"
              strokeWidth="1.3"
              fill="none"
            />

            {/* Helmet */}
            <circle cx="18" cy="33.5" r="2.5" fill="#F4F3EE" />
            <path d="M16.2 32.5H19.8V33.6H16.2Z" fill="#111319" />

            {/* Rear Slicks */}
            <rect
              x="3"
              y="47"
              width="6.5"
              height="12"
              rx="2.2"
              fill="#0B0D12"
              stroke="#E11D48"
              strokeWidth="0.9"
            />
            <rect
              x="26.5"
              y="47"
              width="6.5"
              height="12"
              rx="2.2"
              fill="#0B0D12"
              stroke="#E11D48"
              strokeWidth="0.9"
            />

            {/* Rear Wing & Rain LED */}
            <rect
              x="7.5"
              y="61"
              width="21"
              height="5.5"
              rx="1.2"
              fill="#11141D"
              stroke="#E11D48"
              strokeWidth="1.2"
            />
            <rect x="17.2" y="66.2" width="1.6" height="2.4" fill="#FF2E36" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
