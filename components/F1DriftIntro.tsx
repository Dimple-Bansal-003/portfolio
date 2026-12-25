"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Flame, Power, SkipForward, Volume2, VolumeX } from "lucide-react";
import { buildF1CarWithDriver } from "@/lib/f1-model";
import { playF1Effect } from "@/lib/sound";

interface F1DriftIntroProps {
  replayKey: number;
  soundEnabled: boolean;
  onBreakoutComplete?: () => void;
}

type IntroStage = "ready" | "donut" | "breakout" | "healing";

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  growth: number;
  alpha: number;
  rot: number;
  vRot: number;
}

// Jagged radial breach polygon normalized offsets around impact center
const HOLE_ANGLES = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const jag = 0.78 + ((i * 37) % 13) * 0.032;
  return { angle, jag };
});

function createCloudSpriteCanvas(): HTMLCanvasElement {
  const size = 160;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const blobs = [
    { x: 80, y: 80, r: 62, c: "rgba(229, 233, 240, 0.36)" },
    { x: 64, y: 74, r: 46, c: "rgba(241, 245, 249, 0.28)" },
    { x: 96, y: 86, r: 44, c: "rgba(203, 213, 225, 0.3)" },
    { x: 78, y: 62, r: 38, c: "rgba(248, 250, 252, 0.22)" },
  ];

  blobs.forEach((b) => {
    const grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.08, b.x, b.y, b.r);
    grad.addColorStop(0, b.c);
    grad.addColorStop(0.55, "rgba(216, 222, 233, 0.14)");
    grad.addColorStop(1, "rgba(216, 222, 233, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  });

  return c;
}

function createCheckeredStudioFloor(
  THREE: typeof import("three")
): import("three").CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const tile = 32;
    for (let y = 0; y < size; y += tile) {
      for (let x = 0; x < size; x += tile) {
        const even = ((x / tile + y / tile) & 1) === 0;
        ctx.fillStyle = even ? "#0d1118" : "#171c26";
        ctx.fillRect(x, y, tile, tile);
      }
    }
    // Vignette blend to deep studio darkness
    const vg = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.14,
      size / 2,
      size / 2,
      size * 0.5
    );
    vg.addColorStop(0, "rgba(6, 8, 13, 0)");
    vg.addColorStop(0.75, "rgba(6, 8, 13, 0.65)");
    vg.addColorStop(1, "rgba(6, 8, 13, 1)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function F1DriftIntro({
  replayKey,
  soundEnabled,
  onBreakoutComplete,
}: F1DriftIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<IntroStage>("ready");
  const [introMuted, setIntroMuted] = useState(false);
  const [blurPx, setBlurPx] = useState(0);
  const [impactShake, setImpactShake] = useState(false);
  const [smokeVeilOpacity, setSmokeVeilOpacity] = useState(0);
  const [roundIndicator, setRoundIndicator] = useState("IDLE // STANDING BY");

  const stageRef = useRef<IntroStage>("ready");
  const stageStartRef = useRef(0);
  const webglRef = useRef<HTMLDivElement>(null);
  const smokeCanvasRef = useRef<HTMLCanvasElement>(null);
  const crackCanvasRef = useRef<HTMLCanvasElement>(null);
  const processedCrackRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: -0.25, y: 0.08, touched: false });
  const impactFiredRef = useRef(false);
  const finishedRef = useRef(false);
  const audioPrefRef = useRef({ introMuted: false, soundEnabled: false });
  const onBreakoutCompleteRef = useRef(onBreakoutComplete);

  audioPrefRef.current = { introMuted, soundEnabled };
  onBreakoutCompleteRef.current = onBreakoutComplete;

  const closeIntro = useCallback(() => {
    setOpen(false);
    setBlurPx(0);
    setSmokeVeilOpacity(0);
    setImpactShake(false);
    if (!finishedRef.current) {
      finishedRef.current = true;
      onBreakoutCompleteRef.current?.();
    }
  }, []);

  // Open on first visit or explicit replay
  useEffect(() => {
    if (prefersReducedMotion) {
      onBreakoutCompleteRef.current?.();
      return;
    }

    if (replayKey === 0) {
      const seen =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem("dimple_f1_intro_v2") === "1";
      if (seen) {
        onBreakoutCompleteRef.current?.();
        return;
      }
      window.sessionStorage.setItem("dimple_f1_intro_v2", "1");
    }

    stageRef.current = "ready";
    stageStartRef.current = performance.now();
    impactFiredRef.current = false;
    finishedRef.current = false;
    setStage("ready");
    setBlurPx(0);
    setSmokeVeilOpacity(0);
    setImpactShake(false);
    setRoundIndicator("ENGINE OFF · CURSOR AXIS LOCKED");
    setOpen(true);
  }, [replayKey, prefersReducedMotion]);

  // Load and extract crisp alpha shatter fissures from uploaded reference crack image
  useEffect(() => {
    if (!open || processedCrackRef.current) return;
    let active = true;

    const img = new window.Image();
    img.src = "/images/screen-crack.jpg";
    img.onload = () => {
      if (!active) return;
      const off = document.createElement("canvas");
      off.width = img.width;
      off.height = img.height;
      const ctx = off.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, off.width, off.height);
      const d = imgData.data;

      // Convert bright white glass fractures/shards to crisp alpha-transparent icy white glass
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum < 34) {
          d[i + 3] = 0;
        } else {
          const alpha = Math.min(255, Math.round((lum - 30) * 1.38));
          d[i] = Math.min(255, d[i] + 22);
          d[i + 1] = Math.min(255, d[i + 1] + 26);
          d[i + 2] = Math.min(255, d[i + 2] + 35);
          d[i + 3] = alpha;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      processedCrackRef.current = off;
    };

    return () => {
      active = false;
    };
  }, [open]);

  const handleStartEngine = () => {
    if (stageRef.current !== "ready") return;

    const allowAudio = !introMuted || soundEnabled;
    playF1Effect(allowAudio, "rev");
    window.setTimeout(() => {
      if (stageRef.current === "donut" && !introMuted) {
        playF1Effect(true, "donut");
      }
    }, 280);

    stageRef.current = "donut";
    stageStartRef.current = performance.now();
    setStage("donut");
    setRoundIndicator("ROUND 01 / 04 · IGNITION & DRIFT");
  };

  // Cursor / touch axis control
  useEffect(() => {
    if (!open) return;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerRef.current = { x: nx, y: ny, touched: true };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        const nx = (e.touches[0].clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.touches[0].clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        pointerRef.current = { x: nx, y: ny, touched: true };
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeIntro();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeIntro]);

  // Main 3D + Smoke + Shattered-Glass Loop
  useEffect(() => {
    if (!open) return;

    const host = webglRef.current;
    const smokeCanvas = smokeCanvasRef.current;
    const crackCanvas = crackCanvasRef.current;
    if (!host || !smokeCanvas || !crackCanvas) return;

    let cancelled = false;
    let rafId = 0;
    let disposeWebGL: (() => void) | null = null;

    const smokeCtx = smokeCanvas.getContext("2d");
    const crackCtx = crackCanvas.getContext("2d");
    const cloudSprite = createCloudSpriteCanvas();
    const puffs: SmokePuff[] = [];

    const resize2D = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      smokeCanvas.width = w;
      smokeCanvas.height = h;
      crackCanvas.width = w;
      crackCanvas.height = h;
    };
    resize2D();
    window.addEventListener("resize", resize2D);

    const emitTireSmoke = (
      sx: number,
      sy: number,
      count: number,
      spreadScale: number,
      alphaScale: number
    ) => {
      for (let i = 0; i < count; i++) {
        puffs.push({
          x: sx + (Math.random() - 0.5) * 45 * spreadScale,
          y: sy + (Math.random() - 0.5) * 28 * spreadScale,
          vx: (Math.random() - 0.5) * 5.6 * spreadScale,
          vy: -0.7 - Math.random() * 2.8 * spreadScale,
          r: (38 + Math.random() * 52) * Math.min(2.2, spreadScale),
          growth: 2.6 + Math.random() * 3.4,
          alpha: Math.min(0.85, (0.34 + Math.random() * 0.34) * alphaScale),
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.04,
        });
      }
      if (puffs.length > 260) {
        puffs.splice(0, puffs.length - 260);
      }
    };

    const drawCrackFrame = (
      crackAlpha: number,
      holeFraction: number,
      healRatio: number
    ) => {
      if (!crackCtx) return;
      const w = crackCanvas.width;
      const h = crackCanvas.height;
      crackCtx.clearRect(0, 0, w, h);
      if (crackAlpha <= 0.01) return;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseRadius = Math.min(w, h) * holeFraction;

      crackCtx.save();
      // Heal shrinks fracture alpha smoothly + softly closes outer rim fractures inward
      crackCtx.globalAlpha = crackAlpha;

      const refImg = processedCrackRef.current;
      if (refImg) {
        // Align reference image jagged breach focal point (~62%, ~47%) cleanly with screen center (50%, 50%)
        const scale = Math.max(w / refImg.width, h / refImg.height) * (1.28 - healRatio * 0.14);
        const drawW = refImg.width * scale;
        const drawH = refImg.height * scale;
        const drawX = cx - drawW * 0.61;
        const drawY = cy - drawH * 0.47;

        crackCtx.drawImage(refImg, drawX, drawY, drawW, drawH);

        // Subtle cool silver/gold healing shimmer near fracture edge during heal phase
        if (healRatio > 0.02) {
          crackCtx.globalCompositeOperation = "source-atop";
          const healGrad = crackCtx.createRadialGradient(
            cx,
            cy,
            baseRadius * 0.6,
            cx,
            cy,
            Math.max(w, h) * (0.9 - healRatio * 0.72)
          );
          healGrad.addColorStop(0, "rgba(255,255,255,0.95)");
          healGrad.addColorStop(0.75, "rgba(245, 183, 0, 0.45)");
          healGrad.addColorStop(1, "rgba(255,255,255,0)");
          crackCtx.fillStyle = healGrad;
          crackCtx.fillRect(0, 0, w, h);
          crackCtx.globalCompositeOperation = "source-over";
        }
      }

      // Punch clean ragged impact breach hole right at center where car tore out
      if (baseRadius > 4) {
        crackCtx.globalCompositeOperation = "destination-out";
        crackCtx.beginPath();
        HOLE_ANGLES.forEach((pt, idx) => {
          const rx = cx + Math.cos(pt.angle) * baseRadius * pt.jag * 1.15;
          const ry = cy + Math.sin(pt.angle) * baseRadius * pt.jag * 0.92;
          if (idx === 0) crackCtx.moveTo(rx, ry);
          else crackCtx.lineTo(rx, ry);
        });
        crackCtx.closePath();
        crackCtx.fill();

        // Frosted crystalline lip around jagged central hole
        crackCtx.globalCompositeOperation = "source-over";
        crackCtx.strokeStyle = `rgba(248, 250, 252, ${0.85 * crackAlpha})`;
        crackCtx.lineWidth = 2.6;
        crackCtx.beginPath();
        HOLE_ANGLES.forEach((pt, idx) => {
          const rx = cx + Math.cos(pt.angle) * baseRadius * pt.jag * 1.15;
          const ry = cy + Math.sin(pt.angle) * baseRadius * pt.jag * 0.92;
          if (idx === 0) crackCtx.moveTo(rx, ry);
          else crackCtx.lineTo(rx, ry);
        });
        crackCtx.closePath();
        crackCtx.stroke();
      }

      crackCtx.restore();
    };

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
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.setClearColor(0x000000, 0);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        // Studio HDR-like PMREM reflections for hyper-realistic paint & carbon sheen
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
          120
        );

        // Studio lighting matching carbon pit-garage aesthetic
        scene.add(new THREE.AmbientLight(0xe5e7eb, 0.78));
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
        keyLight.position.set(4, 7, 5);
        scene.add(keyLight);

        const ivoryRim = new THREE.SpotLight(0xf4f3ee, 28, 28, Math.PI / 4, 0.55);
        ivoryRim.position.set(-5, 4.5, 3);
        scene.add(ivoryRim);

        const crimsonRim = new THREE.PointLight(0xff2e36, 18, 20);
        crimsonRim.position.set(4, 2.2, -3.5);
        scene.add(crimsonRim);

        // Checkered pit-garage studio floor
        const floorTex = createCheckeredStudioFloor(THREE);
        const floorGeo = new THREE.PlaneGeometry(24, 24);
        const floorMat = new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.78,
          metalness: 0.15,
          transparent: true,
        });
        const floorMesh = new THREE.Mesh(floorGeo, floorMat);
        floorMesh.rotation.x = -Math.PI / 2;
        floorMesh.position.y = -0.02;
        scene.add(floorMesh);

        // Dynamic circular tire skid marks decal canvas on top of studio floor
        const skidCanvas = document.createElement("canvas");
        skidCanvas.width = 1024;
        skidCanvas.height = 1024;
        const skidCtx = skidCanvas.getContext("2d");
        const skidTex = new THREE.CanvasTexture(skidCanvas);
        const skidGeo = new THREE.PlaneGeometry(14, 14);
        const skidMat = new THREE.MeshBasicMaterial({
          map: skidTex,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        });
        const skidMesh = new THREE.Mesh(skidGeo, skidMat);
        skidMesh.rotation.x = -Math.PI / 2;
        skidMesh.position.y = -0.012;
        scene.add(skidMesh);

        const pivotGroup = new THREE.Group();
        scene.add(pivotGroup);

        const rig = buildF1CarWithDriver(THREE);
        // Scale F1 car prominently so it fills the viewport handsomely
        pivotGroup.add(rig.carGroup);

        // 3D Shattered Glass Shards Group flying toward camera on impact
        const shardGroup = new THREE.Group();
        shardGroup.visible = false;
        scene.add(shardGroup);

        const shardGeo = new THREE.BufferGeometry();
        shardGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(
            new Float32Array([0, 0.22, 0, -0.18, -0.14, 0.03, 0.2, -0.12, -0.02]),
            3
          )
        );
        shardGeo.computeVertexNormals();
        const shardMat = new THREE.MeshPhysicalMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.82,
          roughness: 0.05,
          metalness: 0.25,
          transmission: 0.65,
          side: THREE.DoubleSide,
        });

        const shards: {
          mesh: InstanceType<typeof THREE.Mesh>;
          vx: number;
          vy: number;
          vz: number;
          rx: number;
          ry: number;
        }[] = [];

        for (let i = 0; i < 36; i++) {
          const m = new THREE.Mesh(shardGeo, shardMat);
          const ang = (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
          const dist = 0.2 + Math.random() * 1.1;
          m.position.set(
            Math.cos(ang) * dist,
            0.75 + Math.sin(ang) * dist * 0.7,
            3.6 + Math.random() * 0.5
          );
          m.scale.setScalar(0.45 + Math.random() * 0.95);
          shardGroup.add(m);
          shards.push({
            mesh: m,
            vx: Math.cos(ang) * (2.5 + Math.random() * 4.5),
            vy: Math.sin(ang) * (2.2 + Math.random() * 3.8),
            vz: 4.5 + Math.random() * 6.5,
            rx: (Math.random() - 0.5) * 14,
            ry: (Math.random() - 0.5) * 14,
          });
        }

        const updateFraming = () => {
          const aspect = window.innerWidth / Math.max(1, window.innerHeight);
          renderer.setSize(window.innerWidth, window.innerHeight);
          camera.aspect = aspect;
          camera.updateProjectionMatrix();
        };
        window.addEventListener("resize", updateFraming);

        let smoothYaw = -0.62;
        let smoothPitch = 0.05;
        let theta = 0;
        let prevRlX = 0;
        let prevRlZ = 0;
        let prevRrX = 0;
        let prevRrZ = 0;
        let hasPrevSkid = false;
        let lastFrameTime = performance.now();
        let lastBlurBucket = -1;
        let lastRoundNum = 0;

        const worldTmp = new THREE.Vector3();

        const loop = (now: number) => {
          if (cancelled) return;
          const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
          lastFrameTime = now;

          const elapsed = (now - stageStartRef.current) / 1000;
          const currentStage = stageRef.current;
          const aspect = window.innerWidth / Math.max(1, window.innerHeight);
          const distScale = aspect < 1 ? Math.min(2.15, 1.02 / Math.max(0.42, aspect)) : 1;

          // Rain light subtle blink
          rig.rainLight.visible = Math.floor(now / 180) % 2 === 0;

          if (currentStage === "ready") {
            // Stage 1: Hyper-realistic prominent showroom turntable sensitive to cursor & touch
            const targetYaw = pointerRef.current.touched
              ? -0.62 + pointerRef.current.x * 1.45
              : -0.62 + Math.sin(elapsed * 0.7) * 0.16;
            const targetPitch = pointerRef.current.touched
              ? pointerRef.current.y * 0.12
              : 0.03;

            smoothYaw += (targetYaw - smoothYaw) * 0.08;
            smoothPitch += (targetPitch - smoothPitch) * 0.08;

            pivotGroup.position.set(0, 0, 0);
            pivotGroup.rotation.set(0, smoothYaw, 0);
            rig.carGroup.position.set(0, 0, 0);
            rig.carGroup.rotation.set(0, 0, 0);

            camera.position.set(
              pointerRef.current.x * 0.35,
              (1.28 - smoothPitch * 1.4) * Math.min(1.35, distScale),
              4.65 * distScale
            );
            camera.lookAt(0, 0.36, 0.15);

            rig.exhaustFlame.visible = false;
            rig.wheels.forEach((w) => {
              w.rotation.x += 0.005;
            });
          } else if (currentStage === "donut") {
            // Stage 2: 3.5+ Donut Circular Spins with Accelerating Speed + Thick Grayish-White Tire Smoke + Blur
            const donutDur = 3.4;
            const p = Math.min(1, elapsed / donutDur);
            const speedCurve = Math.pow(p, 1.85);
            const totalRotations = 3.65;
            theta = speedCurve * Math.PI * 2 * totalRotations;

            const roundNow = Math.min(4, Math.floor(theta / (Math.PI * 2)) + 1);
            if (roundNow !== lastRoundNum) {
              lastRoundNum = roundNow;
              setRoundIndicator(`DONUT ROUND 0${roundNow} / 04 · EXTREME TIRE SMOKE`);
            }

            // Camera rises smoothly toward dynamic 3/4 overhead donut vantage
            const camBlend = Math.min(1, elapsed / 0.85);
            const eCam = camBlend * camBlend * (3 - 2 * camBlend);
            camera.position.set(
              0.35 * eCam,
              (1.28 + eCam * 3.85) * Math.min(1.28, distScale),
              (4.65 + eCam * 0.55) * distScale
            );
            camera.lookAt(0, 0.25, 0);

            // Orbit radius tightens slightly at higher speed
            const radius = 1.25 - p * 0.18;
            const cxPos = Math.cos(theta) * radius;
            const czPos = Math.sin(theta) * radius;

            pivotGroup.position.set(0, 0, 0);
            pivotGroup.rotation.set(0, 0, 0);
            rig.carGroup.position.set(cxPos, 0, czPos);
            // Tangent direction with aggressive drift oversteer angle (+0.45 rad inward)
            rig.carGroup.rotation.set(0, -theta + 0.45, -0.05 * p);

            const spinRate = 0.22 + p * 0.85;
            rig.wheels.forEach((w) => {
              w.rotation.x += spinRate;
            });
            rig.exhaustFlame.visible = true;
            rig.exhaustFlame.scale.set(
              1.1,
              1.1,
              0.9 + p * 1.4 + Math.sin(elapsed * 55) * 0.35
            );

            // Project rear wheels to 3D floor coordinates for rubber tire skid arcs + 2D screen smoke
            rig.rearLeftWheel.getWorldPosition(worldTmp);
            const rlX = worldTmp.x;
            const rlZ = worldTmp.z;
            worldTmp.project(camera);
            const rlScreenX = (worldTmp.x * 0.5 + 0.5) * smokeCanvas.width;
            const rlScreenY = (-worldTmp.y * 0.5 + 0.5) * smokeCanvas.height;

            rig.rearRightWheel.getWorldPosition(worldTmp);
            const rrX = worldTmp.x;
            const rrZ = worldTmp.z;
            worldTmp.project(camera);
            const rrScreenX = (worldTmp.x * 0.5 + 0.5) * smokeCanvas.width;
            const rrScreenY = (-worldTmp.y * 0.5 + 0.5) * smokeCanvas.height;

            if (skidCtx && hasPrevSkid) {
              const mapCoord = (v: number) => ((v + 7) / 14) * 1024;
              skidCtx.strokeStyle = `rgba(8, 10, 14, ${0.22 + p * 0.28})`;
              skidCtx.lineWidth = 10;
              skidCtx.lineCap = "round";
              skidCtx.beginPath();
              skidCtx.moveTo(mapCoord(prevRlX), mapCoord(prevRlZ));
              skidCtx.lineTo(mapCoord(rlX), mapCoord(rlZ));
              skidCtx.stroke();

              skidCtx.beginPath();
              skidCtx.moveTo(mapCoord(prevRrX), mapCoord(prevRrZ));
              skidCtx.lineTo(mapCoord(rrX), mapCoord(rrZ));
              skidCtx.stroke();
              skidTex.needsUpdate = true;
            }
            prevRlX = rlX;
            prevRlZ = rlZ;
            prevRrX = rrX;
            prevRrZ = rrZ;
            hasPrevSkid = true;

            // Emit grayish-white tire smoke directly off spinning rear tires
            const emitCount = p > 0.45 ? 6 : 3;
            emitTireSmoke(rlScreenX, rlScreenY, emitCount, 1 + p * 1.4, 0.7 + p * 0.6);
            emitTireSmoke(rrScreenX, rrScreenY, emitCount, 1 + p * 1.4, 0.7 + p * 0.6);

            // As rounds 3-4 peak, smoke blankets the whole screen + blurs everything
            if (p > 0.48) {
              const density = (p - 0.48) / 0.52;
              emitTireSmoke(
                smokeCanvas.width * (0.2 + Math.random() * 0.6),
                smokeCanvas.height * (0.2 + Math.random() * 0.6),
                4,
                2.1,
                0.85
              );
              const targetBlur = Math.round(density * 24);
              if (targetBlur !== lastBlurBucket) {
                lastBlurBucket = targetBlur;
                setBlurPx(targetBlur);
                setSmokeVeilOpacity(Number((density * 0.78).toFixed(2)));
              }
            }

            if (p >= 1) {
              stageRef.current = "breakout";
              stageStartRef.current = now;
              setStage("breakout");
              setRoundIndicator("BREAKOUT · FULL THROTTLE IMPACT");
            }
          } else if (currentStage === "breakout") {
            // Stage 3: Car charges DEAD STRAIGHT head-on through the blurred gray smoke & jumps out of screen!
            const breakDur = 0.68;
            const bp = Math.min(1.18, elapsed / breakDur);
            const easeCharge = Math.pow(bp, 2.05);

            camera.position.set(0, 0.72, 5.15);
            camera.lookAt(0, 0.42, 0);

            pivotGroup.position.set(0, 0, 0);
            pivotGroup.rotation.set(0, 0, 0);

            // Car aligned straight head-on toward camera (+Z), pitching skyward as it jumps off the monitor
            const carZ = -7.5 + easeCharge * 14.5;
            const liftY = easeCharge > 0.45 ? (easeCharge - 0.45) * 0.62 : 0;
            rig.carGroup.position.set(0, liftY, carZ);
            rig.carGroup.rotation.set(easeCharge > 0.45 ? -0.14 : -0.02, 0, 0);
            rig.wheels.forEach((w) => {
              w.rotation.x += 0.95;
            });
            rig.exhaustFlame.visible = true;
            rig.exhaustFlame.scale.set(1.5, 1.5, 2.4);

            // Emit final trailing smoke streak behind charging car
            if (bp < 0.78) {
              emitTireSmoke(
                smokeCanvas.width * 0.5,
                smokeCanvas.height * 0.58,
                5,
                1.9,
                0.7
              );
            }

            // Glass Smash Moment when nosecone punches camera glass plane!
            if (bp >= 0.74 && !impactFiredRef.current) {
              impactFiredRef.current = true;
              shardGroup.visible = true;
              setSmokeVeilOpacity(0.16);
              setBlurPx(4);
              setImpactShake(true);
              setTimeout(() => setImpactShake(false), 340);
              playF1Effect(
                !audioPrefRef.current.introMuted ||
                  audioPrefRef.current.soundEnabled,
                "crack"
              );
            }

            if (impactFiredRef.current) {
              const holeScale = Math.min(0.42, 0.14 + (bp - 0.74) * 0.65);
              drawCrackFrame(1, holeScale, 0);

              // Animate 3D glass shards bursting outward
              shards.forEach((s) => {
                s.mesh.position.x += s.vx * dt;
                s.mesh.position.y += s.vy * dt;
                s.mesh.position.z += s.vz * dt;
                s.mesh.rotation.x += s.rx * dt;
                s.mesh.rotation.y += s.ry * dt;
              });
            }

            if (bp >= 1.12) {
              // Car has jumped out past the screen and vanished! Begin slow crack healing (1.75s)
              rig.carGroup.visible = false;
              floorMesh.visible = false;
              skidMesh.visible = false;
              setSmokeVeilOpacity(0);
              setBlurPx(0);
              stageRef.current = "healing";
              stageStartRef.current = now;
              setStage("healing");
              setRoundIndicator("BREACH CLEARED · MATRIX HEALING");
              onBreakoutCompleteRef.current?.();
              finishedRef.current = true;
            }
          } else if (currentStage === "healing") {
            // Stage 4: Car vanished -> real portfolio revealed underneath -> cracks slowly heal in 1.75s!
            const healDur = 1.75;
            const hp = Math.min(1, elapsed / healDur);
            const crackAlpha = Math.pow(1 - hp, 1.35);
            const closingHole = Math.max(0.01, 0.34 * (1 - hp));

            drawCrackFrame(crackAlpha, closingHole, hp);

            shards.forEach((s) => {
              s.mesh.position.x += s.vx * dt;
              s.mesh.position.y += (s.vy - 3.5 * hp) * dt;
              s.mesh.position.z += s.vz * dt;
              s.mesh.rotation.x += s.rx * dt;
              s.mesh.rotation.y += s.ry * dt;
            });

            if (hp >= 1) {
              closeIntro();
              return;
            }
          }

          renderer.render(scene, camera);

          // Update & draw 2D grayish-white cloud tire smoke (+ punch central breach hole during breakout)
          if (smokeCtx) {
            smokeCtx.clearRect(0, 0, smokeCanvas.width, smokeCanvas.height);

            const globalSmokeFade =
              stageRef.current === "healing"
                ? Math.max(0, 1 - elapsed * 2.2)
                : 1;

            if (globalSmokeFade > 0.01) {
              smokeCtx.save();
              smokeCtx.globalAlpha = globalSmokeFade;
              for (let i = puffs.length - 1; i >= 0; i--) {
                const pf = puffs[i];
                pf.x += pf.vx;
                pf.y += pf.vy;
                pf.r += pf.growth;
                pf.rot += pf.vRot;
                pf.alpha *= 0.976;
                if (pf.alpha < 0.012) {
                  puffs.splice(i, 1);
                  continue;
                }
                smokeCtx.save();
                smokeCtx.translate(pf.x, pf.y);
                smokeCtx.rotate(pf.rot);
                smokeCtx.globalAlpha = pf.alpha * globalSmokeFade;
                smokeCtx.drawImage(cloudSprite, -pf.r, -pf.r, pf.r * 2, pf.r * 2);
                smokeCtx.restore();
              }

              // Tear a ragged central hole straight through the smoke when car breaks through!
              if (impactFiredRef.current && stageRef.current === "breakout") {
                const holeRad = Math.min(smokeCanvas.width, smokeCanvas.height) * 0.36;
                smokeCtx.globalCompositeOperation = "destination-out";
                smokeCtx.beginPath();
                HOLE_ANGLES.forEach((pt, idx) => {
                  const rx =
                    smokeCanvas.width * 0.5 + Math.cos(pt.angle) * holeRad * pt.jag * 1.15;
                  const ry =
                    smokeCanvas.height * 0.5 + Math.sin(pt.angle) * holeRad * pt.jag * 0.95;
                  if (idx === 0) smokeCtx.moveTo(rx, ry);
                  else smokeCtx.lineTo(rx, ry);
                });
                smokeCtx.closePath();
                smokeCtx.fill();
              }
              smokeCtx.restore();
            }
          }

          rafId = window.requestAnimationFrame(loop);
        };

        rafId = window.requestAnimationFrame(loop);

        disposeWebGL = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("resize", updateFraming);
          rig.dispose();
          floorTex.dispose();
          floorGeo.dispose();
          floorMat.dispose();
          skidTex.dispose();
          skidGeo.dispose();
          skidMat.dispose();
          shardGeo.dispose();
          shardMat.dispose();
          envRT.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Degrade gracefully when WebGL is unavailable
        closeIntro();
      }
    })();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize2D);
      disposeWebGL?.();
    };
  }, [open, closeIntro]);

  const isHealing = stage === "healing";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="F1 studio engine start and screen breakout intro"
          onClick={handleStartEngine}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          }}
          animate={
            impactShake
              ? { x: [0, -14, 14, -10, 10, -5, 0], y: [0, 9, -11, 7, -6, 0] }
              : { x: 0, y: 0 }
          }
          transition={{ duration: 0.32 }}
          className={`fixed inset-0 z-50 overflow-hidden select-none no-print transition-colors duration-300 ${
            isHealing
              ? "pointer-events-none bg-transparent"
              : stage === "ready"
              ? "cursor-pointer bg-[#05070B]"
              : "bg-[#05070B]/92"
          }`}
        >
          {/* Blurred Grayish-White Full-Screen Smoke Veil during peak donut rounds */}
          {smokeVeilOpacity > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[15] transition-opacity duration-200"
              style={{
                opacity: smokeVeilOpacity,
                background:
                  "radial-gradient(circle at 50% 50%, rgba(226,232,240,0.88), rgba(148,163,184,0.86))",
                backdropFilter: `blur(${blurPx}px)`,
              }}
            />
          )}

          {/* 3D WebGL F1 Car & Female Driver + Glass Shards */}
          <div
            ref={webglRef}
            className="pointer-events-none absolute inset-0 z-20"
            style={
              blurPx > 0
                ? { filter: `blur(${Math.round(blurPx * 0.45)}px)` }
                : undefined
            }
          />

          {/* 2D Volumetric Grayish-White Tire Smoke */}
          <canvas
            ref={smokeCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
          />

          {/* Hyper-Realistic Uploaded Reference Shattered Glass & Slow Healing Layer */}
          <canvas
            ref={crackCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40"
          />

          {/* Top Studio Telemetry Header (Hidden once glass begins healing) */}
          {!isHealing && (
            <div
              className="relative z-50 flex items-center justify-between gap-2 px-4 py-5 sm:px-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#08090C]/85 px-3 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-widest text-[#E5E7EB] backdrop-blur-md">
                {stage === "ready" ? (
                  <Power className="h-3.5 w-3.5 text-[#FF2E36]" aria-hidden="true" />
                ) : (
                  <Flame className="h-3.5 w-3.5 text-[#FF2E36]" aria-hidden="true" />
                )}
                <span>{roundIndicator}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIntroMuted((m) => !m)}
                  aria-label={introMuted ? "Unmute engine audio" : "Mute engine audio"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#08090C]/85 text-[#E5E7EB] hover:border-white/40 transition-colors backdrop-blur-md cursor-pointer"
                >
                  {introMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-[#989DA8]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#F4F3EE]" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeIntro}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#08090C]/85 px-3.5 py-1.5 font-mono text-xs text-[#F5F5F0] hover:border-[#FF2E36] hover:text-white transition-colors backdrop-blur-md cursor-pointer"
                >
                  <span>Skip</span>
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Clear "Click anywhere to start the engine" Prompt on Ready Stage */}
          {stage === "ready" && (
            <div className="pointer-events-none absolute inset-x-0 bottom-8 sm:bottom-12 z-50 flex flex-col items-center gap-2.5 px-4 text-center">
              <div className="inline-flex items-center gap-3 rounded-lg border border-white/20 bg-[#08090C]/90 px-6 py-3 shadow-2xl backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#FF2E36] animate-pulse" />
                <span className="font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-[#F5F5F0]">
                  Click anywhere to start the engine
                </span>
              </div>
              <p className="font-mono text-[11px] text-[#989DA8]">
                Move cursor or swipe to rotate chassis · Esc to enter portfolio
              </p>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
