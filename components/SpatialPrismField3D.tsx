"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface SpatialPrismField3DProps {
  pulseKey?: number;
}

export function SpatialPrismField3D({ pulseKey = 0 }: SpatialPrismField3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const pulseImpulseRef = useRef(0);

  useEffect(() => {
    if (pulseKey > 0) {
      pulseImpulseRef.current = 1;
    }
  }, [pulseKey]);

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
        renderer.toneMappingExposure = 1.3;
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.style.display = "block";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRT = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        roomEnv.dispose();
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(
          42,
          window.innerWidth / window.innerHeight,
          0.1,
          80
        );
        camera.position.set(0, 0, 8.6);

        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const materials: InstanceType<typeof THREE.Material>[] = [];

        scene.add(new THREE.AmbientLight(0xf4f3ee, 1.15));
        const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
        keyLight.position.set(4, 6, 6);
        scene.add(keyLight);

        const scarletPoint = new THREE.PointLight(0xff2e36, 42, 22);
        scarletPoint.position.set(-2.2, -1.2, 3.5);
        scene.add(scarletPoint);

        const coolRim = new THREE.PointLight(0xf4f3ee, 28, 24);
        coolRim.position.set(5, 2.5, 4);
        scene.add(coolRim);

        const monolithGroup = new THREE.Group();
        scene.add(monolithGroup);

        // 1. Inner Faceted Crimson-Lit Core
        const coreGeo = new THREE.OctahedronGeometry(0.62, 0);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0xe11d48,
          emissive: 0x9f1239,
          emissiveIntensity: 0.65,
          metalness: 0.48,
          roughness: 0.18,
          flatShading: true,
        });
        const innerCore = new THREE.Mesh(coreGeo, coreMat);
        monolithGroup.add(innerCore);
        geometries.push(coreGeo);
        materials.push(coreMat);

        // Luminous Wireframe Nucleus Cage
        const sparkGeo = new THREE.OctahedronGeometry(0.92, 0);
        const sparkEdgeGeo = new THREE.EdgesGeometry(sparkGeo);
        const sparkMat = new THREE.LineBasicMaterial({
          color: 0xf4f3ee,
          transparent: true,
          opacity: 0.85,
        });
        const spark = new THREE.LineSegments(sparkEdgeGeo, sparkMat);
        monolithGroup.add(spark);
        geometries.push(sparkGeo, sparkEdgeGeo);
        materials.push(sparkMat);

        // 2. Faceted Titanium Crystal Icosahedron Shell + Bright Wireframe Cage
        const shellGeo = new THREE.IcosahedronGeometry(1.25, 1);
        const shellMat = new THREE.MeshPhysicalMaterial({
          color: 0x94a3b8,
          emissive: 0x1e293b,
          emissiveIntensity: 0.45,
          roughness: 0.16,
          metalness: 0.72,
          flatShading: true,
          transparent: true,
          opacity: 0.48,
          clearcoat: 1.0,
        });
        const crystalShell = new THREE.Mesh(shellGeo, shellMat);
        monolithGroup.add(crystalShell);
        geometries.push(shellGeo);
        materials.push(shellMat);

        const edgesGeo = new THREE.EdgesGeometry(shellGeo);
        const edgesMat = new THREE.LineBasicMaterial({
          color: 0xf4f3ee,
          transparent: true,
          opacity: 0.78,
        });
        const facetCage = new THREE.LineSegments(edgesGeo, edgesMat);
        facetCage.scale.setScalar(1.015);
        monolithGroup.add(facetCage);
        geometries.push(edgesGeo);
        materials.push(edgesMat);

        // 3. Three Precision Concentric Gimbal Rings (clean compact clearance)
        const ring1Geo = new THREE.TorusGeometry(1.56, 0.026, 16, 96);
        const ring1Mat = new THREE.MeshStandardMaterial({
          color: 0xf4f3ee,
          emissive: 0x3f3f46,
          emissiveIntensity: 0.3,
          metalness: 0.85,
          roughness: 0.18,
        });
        const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
        ring1.rotation.x = 0.65;
        monolithGroup.add(ring1);

        const ring2Geo = new THREE.TorusGeometry(1.88, 0.022, 16, 96);
        const ring2Mat = new THREE.MeshStandardMaterial({
          color: 0xe11d48,
          emissive: 0x9f1239,
          emissiveIntensity: 0.38,
          metalness: 0.55,
          roughness: 0.2,
        });
        const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
        ring2.rotation.y = 0.9;
        ring2.rotation.x = -0.35;
        monolithGroup.add(ring2);

        const ring3Geo = new THREE.TorusGeometry(2.2, 0.014, 12, 110);
        const ring3Mat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          emissive: 0x1e293b,
          emissiveIntensity: 0.35,
          metalness: 0.8,
          roughness: 0.24,
        });
        const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
        ring3.rotation.x = 1.15;
        ring3.rotation.y = -0.45;
        monolithGroup.add(ring3);

        geometries.push(ring1Geo, ring2Geo, ring3Geo);
        materials.push(ring1Mat, ring2Mat, ring3Mat);

        // 4. Orbiting Agent/Service Nodes & Animated Curved Data Packets
        const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
        const nodeMat = new THREE.MeshBasicMaterial({ color: 0xf4f3ee });
        const packetGeo = new THREE.SphereGeometry(0.052, 12, 12);
        const packetMat = new THREE.MeshBasicMaterial({ color: 0xff2e36 });
        geometries.push(nodeGeo, packetGeo);
        materials.push(nodeMat, packetMat);

        const orbitals: {
          node: InstanceType<typeof THREE.Mesh>;
          packet: InstanceType<typeof THREE.Mesh>;
          curve: InstanceType<typeof THREE.CatmullRomCurve3>;
          speed: number;
          phase: number;
        }[] = [];

        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const r = 1.72 + (i % 2) * 0.28;
          const nx = Math.cos(ang) * r;
          const ny = Math.sin(ang * 2) * 0.62;
          const nz = Math.sin(ang) * r * 0.55;

          const node = new THREE.Mesh(nodeGeo, nodeMat);
          node.position.set(nx, ny, nz);
          monolithGroup.add(node);

          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(nx * 0.45, ny + 0.55, nz * 0.45 + 0.45),
            new THREE.Vector3(nx, ny, nz),
          ]);
          const arcGeo = new THREE.TubeGeometry(curve, 24, 0.011, 6, false);
          const arcMat = new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xff2e36 : 0x94a3b8,
            transparent: true,
            opacity: 0.52,
          });
          monolithGroup.add(new THREE.Mesh(arcGeo, arcMat));
          geometries.push(arcGeo);
          materials.push(arcMat);

          const packet = new THREE.Mesh(packetGeo, packetMat);
          monolithGroup.add(packet);

          orbitals.push({
            node,
            packet,
            curve,
            speed: 0.36 + i * 0.07,
            phase: i * 0.16,
          });
        }

        // 5. Starfield Dust
        const dustCount = 240;
        const dustPositions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
          dustPositions[i * 3] = (Math.random() - 0.5) * 18;
          dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 11;
          dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(dustPositions, 3)
        );
        const dustMat = new THREE.PointsMaterial({
          color: 0xf4f3ee,
          size: 0.042,
          transparent: true,
          opacity: 0.55,
        });
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        scene.add(dustPoints);
        geometries.push(dustGeo);
        materials.push(dustMat);

        let targetMouseX = 0;
        let targetMouseY = 0;
        let smoothScroll = 0;
        let scrollRatio = 0;
        let hidden = document.hidden;

        const onScroll = () => {
          const max = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          scrollRatio = Math.min(1, Math.max(0, window.scrollY / max));
        };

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

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", onVisibility);

        const clock = new THREE.Clock();

        const loop = () => {
          if (cancelled) return;
          if (!hidden) {
            const t = clock.getElapsedTime();
            smoothScroll += (scrollRatio - smoothScroll) * 0.07;

            pulseImpulseRef.current *= 0.94;
            const boost = 1 + pulseImpulseRef.current * 0.18;

            const isWide = window.innerWidth >= 1024;
            const heroBiasX = isWide
              ? 2.85 * (1 - Math.min(1, smoothScroll * 2.6))
              : 0;
            const targetX = heroBiasX + targetMouseX * 0.2;
            const targetY =
              (isWide ? 0.05 : 0.42) -
              Math.sin(smoothScroll * Math.PI) * 0.45 -
              targetMouseY * 0.18;
            const targetZ = isWide
              ? -smoothScroll * 6.5
              : -2.6 - smoothScroll * 4.2;

            monolithGroup.position.x += (targetX - monolithGroup.position.x) * 0.05;
            monolithGroup.position.y += (targetY - monolithGroup.position.y) * 0.05;
            monolithGroup.position.z += (targetZ - monolithGroup.position.z) * 0.05;
            monolithGroup.scale.setScalar((isWide ? 0.85 : 0.6) * boost);

            monolithGroup.rotation.y +=
              (targetMouseX * 0.55 +
                smoothScroll * Math.PI * 1.6 -
                monolithGroup.rotation.y) *
              0.04;
            monolithGroup.rotation.x +=
              (-targetMouseY * 0.35 - monolithGroup.rotation.x) * 0.04;

            innerCore.rotation.y = t * 0.65;
            innerCore.rotation.x = t * 0.4;
            spark.rotation.y = -t * 0.85;
            crystalShell.rotation.y = -t * 0.2;
            facetCage.rotation.y = -t * 0.2;

            ring1.rotation.y = t * 0.45 + smoothScroll * 2.4;
            ring1.rotation.z = t * 0.22;

            ring2.rotation.x = -0.35 + t * 0.38;
            ring2.rotation.z = -t * 0.52 - smoothScroll * 1.8;

            ring3.rotation.y = -0.45 + Math.sin(t * 0.4) * 0.35;
            ring3.rotation.x = 1.15 + Math.cos(t * 0.35) * 0.25;

            const ringSpread =
              1 + smoothScroll * 0.26 + pulseImpulseRef.current * 0.26;
            ring1.scale.setScalar(ringSpread);
            ring2.scale.setScalar(
              1 + smoothScroll * 0.36 + pulseImpulseRef.current * 0.35
            );
            ring3.scale.setScalar(1 + smoothScroll * 0.42);

            for (const o of orbitals) {
              const u = (t * o.speed + o.phase) % 1;
              o.packet.position.copy(o.curve.getPointAt(u));
              o.node.scale.setScalar(
                1 +
                  Math.sin(t * 4 + o.phase * 10) * 0.25 +
                  pulseImpulseRef.current * 0.55
              );
            }

            dustPoints.rotation.y = t * 0.035 + targetMouseX * 0.05;

            // Dim gracefully into subtle background depth once below Hero
            const scrollAlpha = Math.max(0.11, 1 - smoothScroll * 3.6);
            renderer.domElement.style.opacity = String(scrollAlpha);

            renderer.render(scene, camera);
          }

          if (!prefersReducedMotion) {
            rafId = window.requestAnimationFrame(loop);
          }
        };

        loop();

        disposeFn = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("resize", onResize);
          document.removeEventListener("visibilitychange", onVisibility);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          envRT.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Fallback smoothly when WebGL unavailable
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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden no-print"
    />
  );
}
