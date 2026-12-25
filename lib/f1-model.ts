import type * as ThreeNS from "three";

export interface F1CarRig {
  carGroup: ThreeNS.Group;
  wheels: ThreeNS.Mesh[];
  rearLeftWheel: ThreeNS.Mesh;
  rearRightWheel: ThreeNS.Mesh;
  exhaustFlame: ThreeNS.Mesh;
  rainLight: ThreeNS.Mesh;
  dispose: () => void;
}

function createCarbonTextures(THREE: typeof ThreeNS): {
  bumpMap: ThreeNS.CanvasTexture;
  roughnessMap: ThreeNS.CanvasTexture;
} {
  const size = 64;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  if (bCtx && rCtx) {
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const diag = ((x + y) / 4) % 2 === 0;
        bCtx.fillStyle = diag ? "#9ca3af" : "#374151";
        bCtx.fillRect(x, y, 4, 4);
        rCtx.fillStyle = diag ? "#52525b" : "#9ca3af";
        rCtx.fillRect(x, y, 4, 4);
      }
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(16, 16);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(16, 16);

  return { bumpMap, roughnessMap };
}

function createPirelliSidewallTexture(THREE: typeof ThreeNS): ThreeNS.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const c = size / 2;
    ctx.fillStyle = "#0b0d12";
    ctx.fillRect(0, 0, size, size);

    for (let r = 64; r < 124; r += 3) {
      ctx.strokeStyle = "rgba(255,255,255,0.025)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = "#11141c";
    ctx.beginPath();
    ctx.arc(c, c, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#2b303c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c, c, 61, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ff2e36";
    ctx.beginPath();
    ctx.arc(c, c, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b0d12";
    ctx.beginPath();
    ctx.arc(c, c, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f4f3ee";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(c, c, 86, -0.82, 0.82);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(c, c, 86, Math.PI - 0.82, Math.PI + 0.82);
    ctx.stroke();

    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(c, c, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function buildF1CarWithDriver(THREE: typeof ThreeNS): F1CarRig {
  const carGroup = new THREE.Group();
  const geometries: ThreeNS.BufferGeometry[] = [];
  const materials: ThreeNS.Material[] = [];
  const textures: ThreeNS.Texture[] = [];

  const trackGeo = <T extends ThreeNS.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends ThreeNS.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends ThreeNS.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const { bumpMap: carbonBump, roughnessMap: carbonRough } =
    createCarbonTextures(THREE);
  trackTex(carbonBump);
  trackTex(carbonRough);

  const sidewallTex = trackTex(createPirelliSidewallTexture(THREE));

  // Signature Carbon Obsidian + Corsa Scarlet + Pearl Ivory Livery
  const chassisMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x10131c,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.45,
    })
  );
  const scarletMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.16,
      metalness: 0.38,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35,
    })
  );
  const ivoryNoseMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f3ee,
      metalness: 0.22,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.3,
    })
  );
  const carbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0d1017,
      bumpMap: carbonBump,
      bumpScale: 0.015,
      roughnessMap: carbonRough,
      roughness: 0.44,
      metalness: 0.58,
      envMapIntensity: 1.15,
    })
  );
  const silverMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4d8e0,
      metalness: 0.92,
      roughness: 0.2,
    })
  );
  const tireTreadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  const sidewallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: sidewallTex,
      roughness: 0.55,
      metalness: 0.25,
    })
  );

  // Underfloor & Venturi edge blades
  const underfloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.66, 0.045, 3.85)),
    carbonMat
  );
  underfloor.position.set(0, 0.145, -0.05);
  carGroup.add(underfloor);

  [-0.81, 0.81].forEach((xPos) => {
    const strake = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.045, 0.07, 2.35)),
      scarletMat
    );
    strake.position.set(xPos, 0.18, -0.25);
    carGroup.add(strake);
  });

  [-0.28, -0.14, 0.14, 0.28].forEach((xPos) => {
    const fin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.14, 0.42)),
      carbonMat
    );
    fin.position.set(xPos, 0.19, -1.88);
    carGroup.add(fin);
  });

  // Monocoque & Tapered Engine Cover
  const monocoque = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.58, 0.34, 1.95)),
    chassisMat
  );
  monocoque.position.set(0, 0.35, 0.42);
  carGroup.add(monocoque);

  const engineCowl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.22, 0.36, 1.55, 16)),
    chassisMat
  );
  engineCowl.rotation.x = Math.PI / 2;
  engineCowl.scale.set(1.1, 1, 0.72);
  engineCowl.position.set(0, 0.4, -0.92);
  carGroup.add(engineCowl);

  // Sloped Ivory-Tipped Carbon Nosecone + Corsa Scarlet Dorsal Line
  const noseUpper = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.28, 1.05, 16)),
    chassisMat
  );
  noseUpper.rotation.x = Math.PI / 2 + 0.08;
  noseUpper.scale.set(1.22, 1, 0.56);
  noseUpper.position.set(0, 0.33, 1.55);
  carGroup.add(noseUpper);

  const noseTip = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.155, 0.85, 16)),
    scarletMat
  );
  noseTip.rotation.x = Math.PI / 2 + 0.09;
  noseTip.scale.set(1.28, 1, 0.46);
  noseTip.position.set(0, 0.255, 2.24);
  carGroup.add(noseTip);

  const noseStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.1, 0.028, 0.92)),
    ivoryNoseMat
  );
  noseStripe.rotation.x = 0.09;
  noseStripe.position.set(0, 0.34, 1.85);
  carGroup.add(noseStripe);

  const pitot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8)),
    silverMetalMat
  );
  pitot.position.set(0, 0.45, 1.68);
  carGroup.add(pitot);

  // Sidepods & Cooling Scoops
  [-1, 1].forEach((side) => {
    const podGroup = new THREE.Group();
    podGroup.position.set(side * 0.52, 0.33, -0.18);
    carGroup.add(podGroup);

    const podMain = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.27, 1.65)),
      chassisMat
    );
    podGroup.add(podMain);

    const podRoll = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.135, 1.55, 12)),
      chassisMat
    );
    podRoll.rotation.x = Math.PI / 2;
    podRoll.position.set(side * 0.16, 0.01, -0.02);
    podGroup.add(podRoll);

    const scoop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.38, 0.16, 0.08)),
      carbonMat
    );
    scoop.position.set(0, 0.04, 0.83);
    podGroup.add(scoop);

    const flankScarlet = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.055, 1.38)),
      scarletMat
    );
    flankScarlet.position.set(side * 0.275, 0.04, -0.05);
    podGroup.add(flankScarlet);

    const flankIvory = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.024, 1.2)),
      ivoryNoseMat
    );
    flankIvory.position.set(side * 0.275, 0.092, -0.1);
    podGroup.add(flankIvory);

    const mirror = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.12)),
      chassisMat
    );
    mirror.position.set(side * 0.44, 0.56, 0.82);
    carGroup.add(mirror);
  });

  // Overhead Airbox, Dorsal Shark Fin & T-Cam
  const airboxShell = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.32, 1.05)),
    scarletMat
  );
  airboxShell.position.set(0, 0.67, -0.45);
  carGroup.add(airboxShell);

  const airboxInlet = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16)),
    carbonMat
  );
  airboxInlet.rotation.x = Math.PI / 2;
  airboxInlet.scale.set(1.05, 1, 0.82);
  airboxInlet.position.set(0, 0.72, 0.06);
  carGroup.add(airboxInlet);

  const sharkFin = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.38, 1.05)),
    chassisMat
  );
  sharkFin.position.set(0, 0.77, -1.08);
  carGroup.add(sharkFin);

  const sharkFinTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.038, 0.09, 0.88)),
    ivoryNoseMat
  );
  sharkFinTrim.position.set(0, 0.89, -1.14);
  carGroup.add(sharkFinTrim);

  const tCamBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.035, 0.07)),
    ivoryNoseMat
  );
  tCamBar.position.set(0, 0.94, -0.18);
  carGroup.add(tCamBar);

  // Multi-Element Front Wing
  const frontWingMain = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.14, 0.038, 0.38)),
    carbonMat
  );
  frontWingMain.position.set(0, 0.15, 2.56);
  carGroup.add(frontWingMain);

  const frontWingFlap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.04, 0.032, 0.2)),
    scarletMat
  );
  frontWingFlap.position.set(0, 0.2, 2.41);
  frontWingFlap.rotation.x = 0.24;
  carGroup.add(frontWingFlap);

  [-1.07, 1.07].forEach((xPos) => {
    const endplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.042, 0.24, 0.58)),
      chassisMat
    );
    endplate.position.set(xPos, 0.23, 2.48);
    carGroup.add(endplate);

    const endplateTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.048, 0.055, 0.54)),
      scarletMat
    );
    endplateTrim.position.set(xPos, 0.31, 2.48);
    carGroup.add(endplateTrim);
  });

  // Swan-Neck Rear Wing & Rain LED
  [-0.08, 0.08].forEach((xPos) => {
    const pillar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.028, 0.54, 0.18)),
      carbonMat
    );
    pillar.position.set(xPos, 0.66, -1.72);
    carGroup.add(pillar);
  });

  const rearWingMain = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.42, 0.055, 0.42)),
    chassisMat
  );
  rearWingMain.position.set(0, 0.91, -1.76);
  rearWingMain.rotation.x = 0.14;
  carGroup.add(rearWingMain);

  const rearWingDrs = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.4, 0.04, 0.22)),
    scarletMat
  );
  rearWingDrs.position.set(0, 1.04, -1.86);
  rearWingDrs.rotation.x = 0.38;
  carGroup.add(rearWingDrs);

  [-0.72, 0.72].forEach((xPos) => {
    const endplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.042, 0.56, 0.58)),
      chassisMat
    );
    endplate.position.set(xPos, 0.85, -1.76);
    carGroup.add(endplate);
  });

  const rainLightMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xff2e36 })
  );
  const rainLight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.065, 0.11, 0.04)),
    rainLightMat
  );
  rainLight.position.set(0, 0.31, -2.02);
  carGroup.add(rainLight);

  // Titanium Halo & Motorsport Helmet Inside Cockpit
  const haloRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.28, 0.032, 12, 32, Math.PI)),
    carbonMat
  );
  haloRing.rotation.x = Math.PI / 2 - 0.18;
  haloRing.position.set(0, 0.62, 0.38);
  carGroup.add(haloRing);

  const haloStrut = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.28, 10)),
    carbonMat
  );
  haloStrut.rotation.x = -0.72;
  haloStrut.position.set(0, 0.54, 0.72);
  carGroup.add(haloStrut);

  const driverHelmet = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.165, 24, 24)),
    ivoryNoseMat
  );
  driverHelmet.scale.set(0.94, 0.98, 1.08);
  driverHelmet.position.set(0, 0.71, 0.16);
  carGroup.add(driverHelmet);

  const visorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x090b10,
      emissive: 0xe11d48,
      emissiveIntensity: 0.2,
      metalness: 0.95,
      roughness: 0.06,
      clearcoat: 1.0,
    })
  );
  const visor = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(0.152, 0.152, 0.075, 20, 1, false, -0.95, 1.9)
    ),
    visorMat
  );
  visor.position.set(0, 0.71, 0.175);
  carGroup.add(visor);

  // Wheels + Double Wishbones
  const wheels: ThreeNS.Mesh[] = [];
  const wheelConfigs = [
    { key: "fl", x: -0.94, z: 1.56, radius: 0.37, width: 0.36 },
    { key: "fr", x: 0.94, z: 1.56, radius: 0.37, width: 0.36 },
    { key: "rl", x: -0.96, z: -1.24, radius: 0.38, width: 0.44 },
    { key: "rr", x: 0.96, z: -1.24, radius: 0.38, width: 0.44 },
  ];

  let rearLeftWheel!: ThreeNS.Mesh;
  let rearRightWheel!: ThreeNS.Mesh;

  wheelConfigs.forEach((wc) => {
    const tireGeo = trackGeo(
      new THREE.CylinderGeometry(wc.radius, wc.radius, wc.width, 36)
    );
    const wheelMesh = new THREE.Mesh(tireGeo, [
      tireTreadMat,
      sidewallMat,
      sidewallMat,
    ]);
    wheelMesh.rotation.z = Math.PI / 2;
    wheelMesh.position.set(wc.x, wc.radius, wc.z);
    carGroup.add(wheelMesh);
    wheels.push(wheelMesh);

    if (wc.key === "rl") rearLeftWheel = wheelMesh;
    if (wc.key === "rr") rearRightWheel = wheelMesh;

    [-0.08, 0.08].forEach((zOff, idx) => {
      const wishbone = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.abs(wc.x) * 0.72, 0.025, 0.045)),
        carbonMat
      );
      wishbone.position.set(wc.x * 0.52, idx === 0 ? 0.42 : 0.25, wc.z + zOff);
      carGroup.add(wishbone);
    });
  });

  // Exhaust Pipe & Afterburner Flame
  const exhaustPipe = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.24, 16)),
    silverMetalMat
  );
  exhaustPipe.rotation.x = Math.PI / 2;
  exhaustPipe.position.set(0, 0.4, -1.78);
  carGroup.add(exhaustPipe);

  const flameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff2e36,
      transparent: true,
      opacity: 0.8,
    })
  );
  const exhaustFlame = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.095, 0.6, 14)),
    flameMat
  );
  exhaustFlame.rotation.x = -Math.PI / 2;
  exhaustFlame.position.set(0, 0.4, -2.08);
  carGroup.add(exhaustFlame);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    carGroup,
    wheels,
    rearLeftWheel,
    rearRightWheel,
    exhaustFlame,
    rainLight,
    dispose,
  };
}
