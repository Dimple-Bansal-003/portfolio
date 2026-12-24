"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

interface StackedSectionDeckProps {
  children: ReactNode;
  className?: string;
  id?: string;
}

export function StackedSectionDeck({
  children,
  className = "",
  id,
}: StackedSectionDeckProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.25"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [8, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [28, 0]);

  return (
    <div id={id} ref={ref} style={{ perspective: 1400 }}>
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, scale, y, transformStyle: "preserve-3d" }
        }
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface StackedPartCardProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

export function StackedPartCard({
  children,
  index = 0,
  className = "",
}: StackedPartCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        initial={
          prefersReducedMotion
            ? false
            : { opacity: 0.65, y: 24, rotateX: 14, scale: 0.965 }
        }
        whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{
          duration: 0.52,
          delay: Math.min(0.32, index * 0.09),
          ease: [0.22, 1, 0.36, 1],
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}
