"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import type { ProjectItem } from "@/lib/types";

interface ProjectArchitecture3DProps {
  visualType: ProjectItem["visualType"];
  projectName: string;
}

export function ProjectArchitecture3D({
  visualType,
  projectName,
}: ProjectArchitecture3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let cancelled = false;
    let rafId = 0;
    let disposeFn: (() => void) | null = null;

    (async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !host) return;

        const width = host.clientWidth || 440;
        const height = host.clientHeight || 310;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
        camera.position.set(0, 1.8, 6.1);
        camera.lookAt(0, 0.1, 0);

        scene.add(new THREE.AmbientLight(0xdbeafe, 0.85));
        const goldLight = new THREE.DirectionalLight(0xf5b700, 2.2);
        goldLight.position.set(4, 6, 4);
        scene.add(goldLight);

        const redLight = new THREE.PointLight(0xdc2626, 14, 18);
        redLight.position.set(-3.5, 2.5, 3);
        scene.add(redLight);

        const group = new THREE.Group();
        scene.add(group);

        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const materials: InstanceType<typeof THREE.Material>[] = [];

        const plinthGeo = new THREE.CylinderGeometry(2.3, 2.45, 0.08, 48);
        const plinthMat = new THREE.MeshStandardMaterial({
          color: 0x091328,
          roughness: 0.4,
          metalness: 0.72,
        });
        const plinth = new THREE.Mesh(plinthGeo, plinthMat);
        plinth.position.y = -1.05;
        group.add(plinth);
        geometries.push(plinthGeo);
        materials.push(plinthMat);

        const grid = new THREE.GridHelper(4.4, 12, 0xf5b700, 0x16223e);
        (grid.material as InstanceType<typeof THREE.Material>).transparent = true;
        (grid.material as InstanceType<typeof THREE.Material>).opacity = 0.28;
        grid.position.y = -1.0;
        group.add(grid);
        geometries.push(grid.geometry);
        materials.push(grid.material as InstanceType<typeof THREE.Material>);

        const pulseBeads: {
          curve: InstanceType<typeof THREE.CatmullRomCurve3>;
          mesh: InstanceType<typeof THREE.Mesh>;
          offset: number;
        }[] = [];

        if (visualType === "plannr") {
          const spineGeo = new THREE.BoxGeometry(3.4, 0.08, 0.24);
          const spineMat = new THREE.MeshStandardMaterial({
            color: 0xf5b700,
            metalness: 0.75,
            roughness: 0.25,
          });
          const spine = new THREE.Mesh(spineGeo, spineMat);
          spine.position.set(0, -0.78, 0);
          group.add(spine);
          geometries.push(spineGeo);
          materials.push(spineMat);

          const blockMat = new THREE.MeshStandardMaterial({
            color: 0xdc2626,
            transparent: true,
            opacity: 0.72,
            roughness: 0.2,
            metalness: 0.55,
          });
          const edgeMat = new THREE.LineBasicMaterial({ color: 0xf8fafc });
          materials.push(blockMat, edgeMat);

          const slabs = [
            { x: -1.15, y: -0.3, w: 0.9, h: 0.16, d: 1.1 },
            { x: -0.35, y: 0.1, w: 1.1, h: 0.18, d: 1.25 },
            { x: 0.45, y: 0.5, w: 0.95, h: 0.16, d: 1.05 },
            { x: 1.15, y: 0.85, w: 0.75, h: 0.15, d: 0.9 },
          ];
          slabs.forEach((s) => {
            const g = new THREE.BoxGeometry(s.w, s.h, s.d);
            const m = new THREE.Mesh(g, blockMat);
            m.position.set(s.x, s.y, 0);
            group.add(m);
            const eg = new THREE.EdgesGeometry(g);
            const el = new THREE.LineSegments(eg, edgeMat);
            el.position.copy(m.position);
            group.add(el);
            geometries.push(g, eg);
          });
        } else if (visualType === "agents") {
          const hubMat = new THREE.MeshStandardMaterial({
            color: 0xf5b700,
            metalness: 0.8,
            roughness: 0.2,
          });
          const towerMat = new THREE.MeshStandardMaterial({
            color: 0x0b1633,
            metalness: 0.7,
            roughness: 0.3,
          });
          const bridgeMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
          const beadGeo = new THREE.SphereGeometry(0.07, 12, 12);
          const beadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
          materials.push(hubMat, towerMat, bridgeMat, beadMat);
          geometries.push(beadGeo);

          const hubGeo = new THREE.CylinderGeometry(0.45, 0.58, 1.4, 8);
          const hub = new THREE.Mesh(hubGeo, hubMat);
          hub.position.set(0, -0.25, 0);
          group.add(hub);
          geometries.push(hubGeo);

          const targets = [
            new THREE.Vector3(-1.45, 0.3, 0.75),
            new THREE.Vector3(1.45, 0.45, 0.65),
            new THREE.Vector3(0, 0.55, -1.45),
          ];

          targets.forEach((pos, idx) => {
            const h = 1.1 + idx * 0.15;
            const tGeo = new THREE.BoxGeometry(0.55, h, 0.55);
            const tMesh = new THREE.Mesh(tGeo, towerMat);
            tMesh.position.set(pos.x, -0.95 + h / 2, pos.z);
            group.add(tMesh);

            const capGeo = new THREE.BoxGeometry(0.58, 0.06, 0.58);
            const cap = new THREE.Mesh(capGeo, bridgeMat);
            cap.position.set(pos.x, -0.95 + h, pos.z);
            group.add(cap);

            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(0, 0.3, 0),
              new THREE.Vector3(pos.x * 0.5, 0.85, pos.z * 0.5),
              pos,
            ]);
            const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.02, 8, false);
            const tube = new THREE.Mesh(tubeGeo, bridgeMat);
            group.add(tube);

            const bead = new THREE.Mesh(beadGeo, beadMat);
            group.add(bead);
            pulseBeads.push({ curve, mesh: bead, offset: idx * 0.33 });

            geometries.push(tGeo, capGeo, tubeGeo);
          });
        } else if (visualType === "parser") {
          const sheetMat = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            transparent: true,
            opacity: 0.78,
            roughness: 0.35,
          });
          const frameMat = new THREE.MeshBasicMaterial({
            color: 0xf5c469,
            wireframe: true,
          });
          const jsonMat = new THREE.MeshStandardMaterial({
            color: 0xdc2626,
            metalness: 0.65,
            roughness: 0.25,
          });
          materials.push(sheetMat, frameMat, jsonMat);

          for (let i = 0; i < 3; i++) {
            const sg = new THREE.BoxGeometry(0.9, 1.15, 0.05);
            const sm = new THREE.Mesh(sg, sheetMat);
            sm.position.set(-1.3 + i * 0.15, -0.15 + i * 0.08, -0.25 + i * 0.25);
            sm.rotation.y = 0.25;
            group.add(sm);
            geometries.push(sg);
          }

          const prismGeo = new THREE.CylinderGeometry(0.72, 0.72, 1.5, 6);
          const prism = new THREE.Mesh(prismGeo, frameMat);
          prism.rotation.z = Math.PI / 2;
          prism.position.set(0, 0.05, 0);
          group.add(prism);
          geometries.push(prismGeo);

          for (let r = 0; r < 4; r++) {
            const jg = new THREE.BoxGeometry(0.85 - r * 0.08, 0.18, 0.65);
            const jm = new THREE.Mesh(jg, jsonMat);
            jm.position.set(1.25, -0.65 + r * 0.35, 0);
            group.add(jm);
            geometries.push(jg);
          }
        } else if (visualType === "diet") {
          const ringMat = new THREE.MeshStandardMaterial({
            color: 0xf5b700,
            metalness: 0.75,
            roughness: 0.25,
          });
          const coreMat = new THREE.MeshStandardMaterial({
            color: 0xdc2626,
            emissive: 0x7f1d1d,
            emissiveIntensity: 0.35,
            roughness: 0.2,
          });
          materials.push(ringMat, coreMat);

          [1.45, 1.1, 0.75].forEach((rad, i) => {
            const rg = new THREE.TorusGeometry(rad, 0.045, 14, 60);
            const rm = new THREE.Mesh(rg, ringMat);
            rm.rotation.x = Math.PI / 2;
            rm.position.y = 0.55 - i * 0.42;
            group.add(rm);
            geometries.push(rg);
          });

          const pillarGeo = new THREE.CylinderGeometry(0.32, 0.5, 1.25, 24);
          const pillar = new THREE.Mesh(pillarGeo, coreMat);
          pillar.position.y = -0.25;
          group.add(pillar);
          geometries.push(pillarGeo);
        } else {
          const colMat = new THREE.MeshStandardMaterial({
            color: 0x162642,
            metalness: 0.65,
            roughness: 0.35,
          });
          const forecastMat = new THREE.MeshStandardMaterial({
            color: 0xf5b700,
            emissive: 0xd97706,
            emissiveIntensity: 0.3,
          });
          const lineMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
          materials.push(colMat, forecastMat, lineMat);

          const bars = [0.55, 0.9, 0.72, 1.15, 1.0, 1.4, 1.72];
          const splinePoints: InstanceType<typeof THREE.Vector3>[] = [];

          bars.forEach((h, idx) => {
            const x = (idx - 3) * 0.48;
            const isPredicted = idx >= 5;
            const bg = new THREE.BoxGeometry(0.3, h, 0.3);
            const bm = new THREE.Mesh(bg, isPredicted ? forecastMat : colMat);
            bm.position.set(x, -0.98 + h / 2, 0);
            group.add(bm);
            geometries.push(bg);
            splinePoints.push(new THREE.Vector3(x, -0.98 + h + 0.14, 0));
          });

          const spline = new THREE.CatmullRomCurve3(splinePoints);
          const sg = new THREE.TubeGeometry(spline, 48, 0.032, 8, false);
          const sm = new THREE.Mesh(sg, lineMat);
          group.add(sm);
          geometries.push(sg);
        }

        let isDragging = false;
        let lastX = 0;
        let rotOffsetY = 0;
        let hoverTiltX = 0;

        const onPointerDown = (e: PointerEvent) => {
          isDragging = true;
          lastX = e.clientX;
        };
        const onPointerUp = () => {
          isDragging = false;
        };
        const onPointerMove = (e: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          hoverTiltX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.25;
          if (isDragging) {
            rotOffsetY += (e.clientX - lastX) * 0.012;
            lastX = e.clientX;
          }
        };
        const onResize = () => {
          const nw = host.clientWidth || 440;
          const nh = host.clientHeight || 310;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };

        host.addEventListener("pointerdown", onPointerDown);
        host.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("resize", onResize);

        const clock = new THREE.Clock();

        const animate = () => {
          if (cancelled) return;
          const t = clock.getElapsedTime();
          group.rotation.y = t * 0.25 + rotOffsetY;
          group.rotation.x = 0.06 + hoverTiltX;

          for (const item of pulseBeads) {
            const u = (t * 0.45 + item.offset) % 1;
            item.mesh.position.copy(item.curve.getPointAt(u));
          }

          renderer.render(scene, camera);
          if (!prefersReducedMotion) {
            rafId = window.requestAnimationFrame(animate);
          }
        };

        animate();

        disposeFn = () => {
          window.cancelAnimationFrame(rafId);
          host.removeEventListener("pointerdown", onPointerDown);
          host.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("resize", onResize);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Fallback silently when WebGL is unavailable
      }
    })();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      disposeFn?.();
    };
  }, [visualType, prefersReducedMotion]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#F5B700]/28 bg-[#091224]/90 shadow-xl">
      <div
        ref={mountRef}
        data-cursor="Orbit 3D"
        aria-label={`Interactive 3D architectural model for ${projectName}`}
        className="h-64 sm:h-72 w-full cursor-grab active:cursor-grabbing"
      />
      <div className="pointer-events-none flex items-center justify-between border-t border-white/10 bg-[#06080D]/88 px-4 py-2 font-mono text-[10px] text-[#94A3B8]">
        <span>3D SYSTEM ARCHITECTURE</span>
        <span className="text-[#F5B700]">Drag to orbit</span>
      </div>
    </div>
  );
}
