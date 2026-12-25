"use client";

import type { ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

interface DepthPrismCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

export function DepthPrismCard({
  children,
  className = "",
  innerClassName = "",
}: DepthPrismCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const sx = useSpring(px, { stiffness: 160, damping: 24 });
  const sy = useSpring(py, { stiffness: 160, damping: 24 });

  const rotateY = useTransform(sx, [0, 1], [-2.8, 2.8]);
  const rotateX = useTransform(sy, [0, 1], [2.8, -2.8]);
  const glowX = useTransform(sx, [0, 1], [0, 100]);
  const glowY = useTransform(sy, [0, 1], [0, 100]);

  const sheenBackground = useMotionTemplate`radial-gradient(480px circle at ${glowX}% ${glowY}%, rgba(244, 243, 238, 0.065), rgba(255, 46, 54, 0.035) 35%, transparent 70%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / Math.max(1, rect.width));
    py.set((e.clientY - rect.top) / Math.max(1, rect.height));
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
            }
      }
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBackground }}
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        />
      )}
      <div className={`relative z-20 ${innerClassName}`}>{children}</div>
    </motion.div>
  );
}
