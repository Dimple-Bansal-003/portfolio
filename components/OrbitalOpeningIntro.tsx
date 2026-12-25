"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SkipForward } from "lucide-react";
import { playPrismHarmonic } from "@/lib/sound";

interface OrbitalOpeningIntroProps {
  replayKey: number;
  soundEnabled: boolean;
}

export function OrbitalOpeningIntro({
  replayKey,
  soundEnabled,
}: OrbitalOpeningIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [converged, setConverged] = useState(false);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const dismiss = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    if (replayKey === 0) {
      const seen =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem("dimple_spatial_aperture_v1") === "1";
      if (seen) return;
      window.sessionStorage.setItem("dimple_spatial_aperture_v1", "1");
    }

    setConverged(false);
    setOpen(true);
    playPrismHarmonic(soundEnabledRef.current);

    const tLock = window.setTimeout(() => setConverged(true), 1250);
    const tClose = window.setTimeout(() => setOpen(false), 2350);

    return () => {
      window.clearTimeout(tLock);
      window.clearTimeout(tClose);
    };
  }, [replayKey, prefersReducedMotion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    const onMove = (e: PointerEvent) => {
      pointerRef.current = {
        x: (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2,
        y: (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2,
      };
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
    };
  }, [open, dismiss]);

  useEffect(() => {
    if (!open) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let cancelled = false;
    let rafId = 0;
    let disposeFn: (() => void) | null = null;

    (async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !host) return;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setClearColor(0x000000, 0);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          45,
          window.innerWidth / window.innerHeight,
          0.1,
          60
        );
        camera.position.set(0, 0, 7.2);

        const root = new THREE.Group();
        scene.add(root);

        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const materials: InstanceType<typeof THREE.Material>[] = [];

        // Converging Crystal Lattice & Three Intersecting Precision Aperture Rings
        const polyGeo = new THREE.IcosahedronGeometry(1.15, 0);
        const edgeGeo = new THREE.EdgesGeometry(polyGeo);
        const edgeMat = new THREE.LineBasicMaterial({
          color: 0xf4f3ee,
          transparent: true,
          opacity: 0.72,
        });
        const polyEdges = new THREE.LineSegments(edgeGeo, edgeMat);
        root.add(polyEdges);

        const ringConfigs = [
          { r: 1.85, tube: 0.014, color: 0xf4f3ee, tiltX: 0.55, tiltY: 0.3 },
          { r: 2.3, tube: 0.012, color: 0xff2e36, tiltX: -0.7, tiltY: 0.6 },
          { r: 2.8, tube: 0.01, color: 0x64748b, tiltX: 1.1, tiltY: -0.45 },
        ];
        const rings: InstanceType<typeof THREE.Mesh>[] = [];

        ringConfigs.forEach((cfg) => {
          const g = new THREE.TorusGeometry(cfg.r, cfg.tube, 12, 96);
          const m = new THREE.MeshBasicMaterial({
            color: cfg.color,
            transparent: true,
            opacity: 0.75,
          });
          const mesh = new THREE.Mesh(g, m);
          mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
          root.add(mesh);
          rings.push(mesh);
          geometries.push(g);
          materials.push(m);
        });

        // Converging Orbital Particle Swarm
        const count = 200;
        const baseRadius = new Float32Array(count);
        const angles = new Float32Array(count);
        const yOffsets = new Float32Array(count);
        const posArr = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
          baseRadius[i] = 2.6 + Math.random() * 5.2;
          angles[i] = Math.random() * Math.PI * 2;
          yOffsets[i] = (Math.random() - 0.5) * 3.2;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
        const pMat = new THREE.PointsMaterial({
          color: 0xf4f3ee,
          size: 0.045,
          transparent: true,
          opacity: 0.85,
        });
        const swarm = new THREE.Points(pGeo, pMat);
        root.add(swarm);
        geometries.push(polyGeo, edgeGeo, pGeo);
        materials.push(edgeMat, pMat);

        const onResize = () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener("resize", onResize);

        const startMs = performance.now();

        const loop = (now: number) => {
          if (cancelled) return;
          const elapsed = (now - startMs) / 1000;
          const p = Math.min(1, elapsed / 2.2);

          // Phase 1 (0..1.25s): particles & rings spiral cleanly into alignment
          // Phase 2 (1.25..2.35s): aperture locks briefly then expands cleanly outward past camera
          const convergePhase = Math.min(1, elapsed / 1.25);
          const expandPhase = elapsed > 1.25 ? Math.min(1, (elapsed - 1.25) / 1.0) : 0;
          const easeOut = 1 - Math.pow(1 - convergePhase, 3);
          const expandScale = 1 + Math.pow(expandPhase, 2.2) * 3.4;

          root.scale.setScalar(expandScale);
          root.rotation.y += (pointerRef.current.x * 0.35 - root.rotation.y) * 0.06;
          root.rotation.x += (-pointerRef.current.y * 0.25 - root.rotation.x) * 0.06;

          polyEdges.rotation.y = elapsed * 0.9;
          polyEdges.rotation.x = elapsed * 0.6;

          rings[0].rotation.z = (1 - easeOut) * 1.4 + elapsed * 0.5;
          rings[1].rotation.z = -(1 - easeOut) * 1.8 - elapsed * 0.65;
          rings[2].rotation.x = 1.1 * (1 - easeOut) + elapsed * 0.35;

          const attr = pGeo.getAttribute("position") as InstanceType<
            typeof THREE.BufferAttribute
          >;
          const arr = attr.array as Float32Array;
          for (let i = 0; i < count; i++) {
            const curR =
              baseRadius[i] * (1 - easeOut * 0.62) + expandPhase * 3.8;
            const curA = angles[i] + elapsed * (0.9 + (i % 5) * 0.14);
            arr[i * 3] = Math.cos(curA) * curR;
            arr[i * 3 + 1] = yOffsets[i] * (1 - easeOut * 0.72);
            arr[i * 3 + 2] = Math.sin(curA) * curR * 0.65;
          }
          attr.needsUpdate = true;

          pMat.opacity = Math.max(0, 0.88 - expandPhase * 0.85);
          edgeMat.opacity = Math.max(0, 0.75 - p * 0.5);

          renderer.render(scene, camera);
          rafId = window.requestAnimationFrame(loop);
        };

        rafId = window.requestAnimationFrame(loop);

        disposeFn = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("resize", onResize);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        dismiss();
      }
    })();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      disposeFn?.();
    };
  }, [open, dismiss]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="3D spatial aperture opening"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#08090C] no-print cursor-pointer"
        >
          <div ref={canvasHostRef} className="pointer-events-none absolute inset-0" />

          <div
            className="absolute right-4 top-5 sm:right-8 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#111319]/85 px-3.5 py-1.5 font-mono text-xs text-[#F5F5F0] hover:border-[#FF2E36] transition-colors backdrop-blur-md cursor-pointer"
            >
              <span>Skip [ESC]</span>
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none relative z-10 text-center space-y-2 px-4"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#FF2E36]">
              {converged ? "01 // SYSTEM CONVERGED" : "00 // INITIALIZING ARCHITECTURE"}
            </p>
            <p className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F0]">
              Dimple <span className="italic text-[#989DA8]">Bansal</span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
