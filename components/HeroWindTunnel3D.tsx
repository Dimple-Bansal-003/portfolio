"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export function HeroWindTunnel3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const host = hostRef.current;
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
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.style.display = "block";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          52,
          window.innerWidth / window.innerHeight,
          0.1,
          80
        );
        camera.position.set(0, 0.3, 9.5);

        // Aerodynamic streamline ribbons (subtle wind-tunnel curves)
        const linesGroup = new THREE.Group();
        scene.add(linesGroup);

        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const materials: InstanceType<typeof THREE.Material>[] = [];

        const streamCount = 18;
        const pointsPerLine = 48;

        for (let i = 0; i < streamCount; i++) {
          const yBase = (i / (streamCount - 1) - 0.5) * 6.5;
          const zBase = ((i % 5) - 2) * 1.1;
          const pts: InstanceType<typeof THREE.Vector3>[] = [];

          for (let j = 0; j < pointsPerLine; j++) {
            const x = (j / (pointsPerLine - 1) - 0.5) * 18;
            const bell = Math.exp(-(x * x) / 14);
            const y = yBase + Math.sign(yBase || 0.2) * bell * 0.95;
            const z = zBase + Math.sin(x * 0.4 + i) * 0.45;
            pts.push(new THREE.Vector3(x, y, z));
          }

          const curve = new THREE.CatmullRomCurve3(pts);
          const tubeGeo = new THREE.TubeGeometry(curve, 56, 0.009, 6, false);
          const isScarlet = i % 6 === 2;
          const tubeMat = new THREE.MeshBasicMaterial({
            color: isScarlet ? 0xe11d48 : 0x64748b,
            transparent: true,
            opacity: isScarlet ? 0.32 : 0.14,
          });
          const mesh = new THREE.Mesh(tubeGeo, tubeMat);
          linesGroup.add(mesh);
          geometries.push(tubeGeo);
          materials.push(tubeMat);
        }

        // Subtle drifting aerodynamic particle stream
        const particleCount = 180;
        const pPositions = new Float32Array(particleCount * 3);
        const pSpeeds = new Float32Array(particleCount);
        for (let i = 0; i < particleCount; i++) {
          pPositions[i * 3] = (Math.random() - 0.5) * 18;
          pPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
          pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
          pSpeeds[i] = 0.018 + Math.random() * 0.032;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
        const pMat = new THREE.PointsMaterial({
          color: 0xe5e7eb,
          size: 0.045,
          transparent: true,
          opacity: 0.4,
        });
        const points = new THREE.Points(pGeo, pMat);
        scene.add(points);
        geometries.push(pGeo);
        materials.push(pMat);

        let targetMouseX = 0;
        let targetMouseY = 0;
        let hidden = document.hidden;

        const onMove = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
          targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        };

        const onResize = () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        };

        const onVisibility = () => {
          hidden = document.hidden;
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", onVisibility);

        const clock = new THREE.Clock();

        const loop = () => {
          if (cancelled) return;
          if (!hidden) {
            const t = clock.getElapsedTime();
            const scrollFactor = Math.min(
              1,
              window.scrollY / Math.max(1, window.innerHeight)
            );

            linesGroup.rotation.y +=
              (targetMouseX * 0.14 - linesGroup.rotation.y) * 0.04;
            linesGroup.rotation.x +=
              (-targetMouseY * 0.08 - linesGroup.rotation.x) * 0.04;
            linesGroup.position.y =
              Math.sin(t * 0.4) * 0.12 - scrollFactor * 1.1;

            const attr = pGeo.getAttribute("position") as InstanceType<
              typeof THREE.BufferAttribute
            >;
            const arr = attr.array as Float32Array;
            for (let i = 0; i < particleCount; i++) {
              arr[i * 3] += pSpeeds[i];
              if (arr[i * 3] > 9) arr[i * 3] = -9;
            }
            attr.needsUpdate = true;

            renderer.render(scene, camera);
          }
          if (!prefersReducedMotion) {
            rafId = window.requestAnimationFrame(loop);
          }
        };

        loop();

        disposeFn = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("resize", onResize);
          document.removeEventListener("visibilitychange", onVisibility);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Ignore smoothly if WebGL unavailable
      }
    })();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      disposeFn?.();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-75 no-print"
    />
  );
}
