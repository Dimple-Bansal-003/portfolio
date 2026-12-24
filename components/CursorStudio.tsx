"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export function CursorStudio() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);

  const dotX = useSpring(mx, { stiffness: 700, damping: 40 });
  const dotY = useSpring(my, { stiffness: 700, damping: 40 });
  const ringX = useSpring(mx, { stiffness: 240, damping: 28 });
  const ringY = useSpring(my, { stiffness: 240, damping: 28 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set(e.clientX);
      my.set(e.clientY);
      setVisible(true);

      const target = (e.target as HTMLElement | null)?.closest(
        "[data-cursor]"
      ) as HTMLElement | null;
      setLabel(target?.dataset.cursor ?? null);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mx, my, prefersReducedMotion]);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden lg:block overflow-hidden no-print"
    >
      <motion.div
        style={{ x: ringX, y: ringY }}
        className="-translate-x-1/2 -translate-y-1/2 fixed left-0 top-0"
      >
        <div
          className={`flex items-center justify-center rounded-full border transition-all duration-200 ${
            label
              ? "h-8 px-3 border-[#F5B700] bg-[#06080D]/92 shadow-[0_0_24px_rgba(245,183,0,0.38)] backdrop-blur-md"
              : "h-7 w-7 border-[#F5B700]/45 bg-[#F5B700]/[0.05]"
          }`}
        >
          <AnimatePresence mode="wait">
            {label && (
              <motion.span
                key={label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.14 }}
                className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F5B700] whitespace-nowrap"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {!label && (
        <motion.div
          style={{ x: dotX, y: dotY }}
          className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DC2626]"
        />
      )}
    </div>
  );
}
