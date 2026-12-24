"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { buildF1CarWithDriver } from "@/lib/f1-model";

export function HorizonWorld3D() {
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
        const { RoomEnvironment } = await import(
          "three/examples/jsm/environments/RoomEnvironment.js"
        );
        if (cancelled || !host) return;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.setClearColor(0x06080d, 0);
        renderer.domElement.style.display = "block";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x06080d, 0.042);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRT = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        roomEnv.dispose();
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(
          48,
          window.innerWidth / window.innerHeight,
          0.1,
          120
        );
        camera.position.set(0, 2.2, 8);

        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const materials: InstanceType<typeof THREE.Material>[] = [];

        scene.add(new THREE.AmbientLight(0xdbeafe, 0.72));
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
        keyLight.position.set(6, 10, 6);
        scene.add(keyLight);

        const goldLight = new THREE.PointLight(0xf5b700, 18, 34);
        goldLight.position.set(-6, 4, -8);
        scene.add(goldLight);

        const crimsonLight = new THREE.PointLight(0xdc2626, 14, 28);
        crimsonLight.position.set(6, 3, -12);
        scene.add(crimsonLight);

        // Carbon Racing Track Grid aligned with Red Bull Navy / Gold / Crimson Palette
        const horizonGrid = new THREE.GridHelper(90, 60, 0xf5b700, 0x101c38);
        (horizonGrid.material as InstanceType<typeof THREE.Material>).transparent = true;
        (horizonGrid.material as InstanceType<typeof THREE.Material>).opacity = 0.2;
        horizonGrid.position.set(0, -1.8, -18);
        scene.add(horizonGrid);
        geometries.push(horizonGrid.geometry);
        materials.push(horizonGrid.material as InstanceType<typeof THREE.Material>);

        // Consistent Hyper-Realistic Navy / Yellow-Gold / Crimson F1 Car on Highway
        const f1Rig = buildF1CarWithDriver(THREE);
        f1Rig.carGroup.scale.setScalar(0.78);
        f1Rig.carGroup.position.set(1.8, -1.8, 1.5);
        f1Rig.carGroup.rotation.y = Math.PI;
        scene.add(f1Rig.carGroup);

        // Landmark 1 (z = -6): Telemetry Corner Kerb Portal
        const portalGroup = new THREE.Group();
        portalGroup.position.set(-3.4, 0.2, -6);
        scene.add(portalGroup);

        const archMat = new THREE.LineBasicMaterial({
          color: 0xf5b700,
          transparent: true,
          opacity: 0.4,
        });
        materials.push(archMat);
        [2.2, 2.8].forEach((size, idx) => {
          const g = new THREE.BoxGeometry(size, size * 1.15, 0.15);
          const eg = new THREE.EdgesGeometry(g);
          const line = new THREE.LineSegments(eg, archMat);
          line.rotation.y = 0.28 + idx * 0.14;
          portalGroup.add(line);
          geometries.push(g, eg);
        });

        // Landmark 2 (z = -14): Stepped Pit-Lane Architectural Skyline
        const cityGroup = new THREE.Group();
        cityGroup.position.set(3.2, -1.8, -14);
        scene.add(cityGroup);

        const towerMat = new THREE.MeshStandardMaterial({
          color: 0x09132a,
          metalness: 0.72,
          roughness: 0.28,
        });
        const towerEdgeMat = new THREE.LineBasicMaterial({
          color: 0xdc2626,
          transparent: true,
          opacity: 0.42,
        });
        materials.push(towerMat, towerEdgeMat);

        [
          { x: -1.1, z: -0.4, h: 2.2 },
          { x: -0.4, z: -0.9, h: 3.6 },
          { x: 0.3, z: -0.2, h: 4.3 },
          { x: 1.0, z: -0.6, h: 2.8 },
        ].forEach((b) => {
          const bg = new THREE.BoxGeometry(0.55, b.h, 0.55);
          const bm = new THREE.Mesh(bg, towerMat);
          bm.position.set(b.x, b.h / 2, b.z);
          cityGroup.add(bm);

          const eg = new THREE.EdgesGeometry(bg);
          const el = new THREE.LineSegments(eg, towerEdgeMat);
          el.position.copy(bm.position);
          cityGroup.add(el);
          geometries.push(bg, eg);
        });

        // Landmark 3 (z = -24): Finish Line Beacon Pylon
        const spireGeo = new THREE.ConeGeometry(0.95, 4.4, 6);
        const spireMat = new THREE.MeshStandardMaterial({
          color: 0x101c3a,
          emissive: 0xf5b700,
          emissiveIntensity: 0.25,
          roughness: 0.25,
          metalness: 0.8,
        });
        const spire = new THREE.Mesh(spireGeo, spireMat);
        spire.position.set(-1.8, 0.4, -24);
        scene.add(spire);
        geometries.push(spireGeo);
        materials.push(spireMat);

        let targetMouseX = 0;
        let targetMouseY = 0;
        let scrollRatio = 0;
        let smoothScroll = 0;
        let hidden = document.hidden;

        const onScroll = () => {
          const maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        };

        const onPointerMove = (e: PointerEvent) => {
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

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", onVisibility);

        const clock = new THREE.Clock();

        const renderFrame = () => {
          if (cancelled) return;
          if (!hidden) {
            const t = clock.getElapsedTime();
            const prevSmooth = smoothScroll;
            smoothScroll += (scrollRatio - smoothScroll) * 0.08;
            const scrollSpeed = smoothScroll - prevSmooth;

            const targetCamZ = 8 - smoothScroll * 26;
            const targetCamX =
              Math.sin(smoothScroll * Math.PI * 1.8) * 1.1 + targetMouseX * 0.55;
            const targetCamY = 2.0 - targetMouseY * 0.3;

            camera.position.z += (targetCamZ - camera.position.z) * 0.07;
            camera.position.x += (targetCamX - camera.position.x) * 0.06;
            camera.position.y += (targetCamY - camera.position.y) * 0.06;
            camera.lookAt(targetMouseX * 0.35, 0.1, camera.position.z - 10);

            // Consistent 3D Girl-Driven F1 Car cruising ahead of the camera
            const carZ = camera.position.z - 6.8;
            const carX = Math.sin(smoothScroll * Math.PI * 3.2) * 1.85;
            const steerAngle = Math.cos(smoothScroll * Math.PI * 3.2) * 0.24;

            f1Rig.carGroup.position.set(carX, -1.8, carZ);
            f1Rig.carGroup.rotation.set(0, Math.PI - steerAngle, steerAngle * 0.15);
            f1Rig.ponytail.rotation.y = Math.sin(t * 10) * 0.18;
            f1Rig.rainLight.visible = Math.floor(t * 5) % 2 === 0;
            f1Rig.exhaustFlame.scale.setScalar(
              0.7 + Math.min(1.6, Math.abs(scrollSpeed) * 90)
            );
            f1Rig.wheels.forEach((w) => {
              w.rotation.x += 0.04 + Math.abs(scrollSpeed) * 28;
            });

            portalGroup.rotation.y = t * 0.14;
            spire.rotation.y = t * 0.2;

            renderer.render(scene, camera);
          }

          if (!prefersReducedMotion) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };

        renderFrame();

        disposeFn = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("resize", onResize);
          document.removeEventListener("visibilitychange", onVisibility);
          f1Rig.dispose();
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          envRT.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Degrade smoothly if WebGL is unavailable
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
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-80 no-print"
    />
  );
}
