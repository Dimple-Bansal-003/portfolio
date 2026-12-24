import type * as ThreeNS from "three";

export interface F1CarRig {
  carGroup: ThreeNS.Group;
  wheels: ThreeNS.Mesh[];
  rearLeftWheel: ThreeNS.Mesh;
  rearRightWheel: ThreeNS.Mesh;
  exhaustFlame: ThreeNS.Mesh;
  rainLight: ThreeNS.Mesh;
  ponytail: ThreeNS.Group;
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
  bumpMap.repeat.set(14, 14);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 14);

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

    // Subtle rubber concentric mold grain
    for (let r = 64; r < 124; r += 3) {
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Gloss black center aero wheel cover + metallic nut
    ctx.fillStyle = "#111622";
    ctx.beginPath();
    ctx.arc(c, c, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#2b364d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c, c, 61, 0, Math.PI * 2);
    ctx.stroke();

    // Inner hub wheel nut highlight
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(c, c, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b0d12";
    ctx.beginPath();
    ctx.arc(c, c, 5, 0, Math.PI * 2);
    ctx.fill();

    // Crisp White P-Zero / Pirelli curved tire arcs
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(c, c, 86, -0.85, 0.85);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(c, c, 86, Math.PI - 0.85, Math.PI + 0.85);
    ctx.stroke();

    // Subtle red inner ring trim matching Pirelli soft/hard highlight
    ctx.strokeStyle = "#e2e8f0";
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

  // Consistent Red-Bull Racing inspired Hyper-Realistic Navy / Yellow-Gold / Crimson Livery
  const navyPaintMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x091534,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.35,
    })
  );
  const yellowNoseMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf5b700,
      emissive: 0x78350f,
      emissiveIntensity: 0.12,
      metalness: 0.28,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.3,
    })
  );
  const crimsonRedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.15,
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.16,
    })
  );
  const carbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10151f,
      bumpMap: carbonBump,
      bumpScale: 0.014,
      roughnessMap: carbonRough,
      roughness: 0.45,
      metalness: 0.55,
      envMapIntensity: 1.1,
    })
  );
  const silverMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.22,
    })
  );
  const tireTreadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0d1016,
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

  // 1. Carbon Underfloor Plank, Venturi Skirts & Rear Diffuser
  const underfloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.66, 0.045, 3.85)),
    carbonMat
  );
  underfloor.position.set(0, 0.145, -0.05);
  underfloor.castShadow = true;
  underfloor.receiveShadow = true;
  carGroup.add(underfloor);

  [-0.81, 0.81].forEach((xPos) => {
    const floorEdgeStrake = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.05, 0.075, 2.35)),
      crimsonRedMat
    );
    floorEdgeStrake.position.set(xPos, 0.18, -0.25);
    carGroup.add(floorEdgeStrake);
  });

  // Diffuser vertical strakes under rear crash structure
  [-0.28, -0.14, 0.14, 0.28].forEach((xPos) => {
    const fin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.14, 0.42)),
      carbonMat
    );
    fin.position.set(xPos, 0.19, -1.88);
    carGroup.add(fin);
  });

  // 2. Sculpted Monocoque Tub & Engine Cover (+Z is forward)
  const monocoque = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.58, 0.34, 1.95)),
    navyPaintMat
  );
  monocoque.position.set(0, 0.35, 0.42);
  monocoque.castShadow = true;
  carGroup.add(monocoque);

  // Coke-bottle tapered engine cowling toward rear
  const engineCowl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.22, 0.36, 1.55, 16)),
    navyPaintMat
  );
  engineCowl.rotation.x = Math.PI / 2;
  engineCowl.scale.set(1.1, 1, 0.72);
  engineCowl.position.set(0, 0.4, -0.92);
  engineCowl.castShadow = true;
  carGroup.add(engineCowl);

  // Sloped Tapered Nosecone (Navy bridge -> Racing Yellow tip with Crimson bull-stripe accent)
  const noseUpper = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.28, 1.05, 16)),
    navyPaintMat
  );
  noseUpper.rotation.x = Math.PI / 2 + 0.08;
  noseUpper.scale.set(1.22, 1, 0.56);
  noseUpper.position.set(0, 0.33, 1.55);
  noseUpper.castShadow = true;
  carGroup.add(noseUpper);

  const noseYellowTip = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.155, 0.85, 16)),
    yellowNoseMat
  );
  noseYellowTip.rotation.x = Math.PI / 2 + 0.09;
  noseYellowTip.scale.set(1.28, 1, 0.46);
  noseYellowTip.position.set(0, 0.255, 2.24);
  noseYellowTip.castShadow = true;
  carGroup.add(noseYellowTip);

  const noseCrimsonAccent = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.032, 0.78)),
    crimsonRedMat
  );
  noseCrimsonAccent.rotation.x = 0.09;
  noseCrimsonAccent.position.set(0, 0.335, 1.88);
  carGroup.add(noseCrimsonAccent);

  // Front Pitot Sensor Tube
  const pitot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8)),
    silverMetalMat
  );
  pitot.position.set(0, 0.45, 1.68);
  carGroup.add(pitot);

  // 3. Undercut Aerodynamic Sidepods + Radiator Intakes + Red/Yellow Liveries
  [-1, 1].forEach((side) => {
    const podGroup = new THREE.Group();
    podGroup.position.set(side * 0.52, 0.33, -0.18);
    carGroup.add(podGroup);

    const podMain = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.27, 1.65)),
      navyPaintMat
    );
    podMain.position.set(0, 0, 0);
    podMain.castShadow = true;
    podGroup.add(podMain);

    const podOuterRoll = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.135, 1.55, 12)),
      navyPaintMat
    );
    podOuterRoll.rotation.x = Math.PI / 2;
    podOuterRoll.position.set(side * 0.16, 0.01, -0.02);
    podGroup.add(podOuterRoll);

    // Sidepod cooling intake scoop
    const scoop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.38, 0.16, 0.08)),
      carbonMat
    );
    scoop.position.set(0, 0.04, 0.83);
    podGroup.add(scoop);

    const scoopLip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.035, 0.14)),
      navyPaintMat
    );
    scoopLip.position.set(0, 0.135, 0.84);
    podGroup.add(scoopLip);

    // Crisp horizontal racing stripes along flank (crimson + gold trim)
    const flankCrimson = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.055, 1.38)),
      crimsonRedMat
    );
    flankCrimson.position.set(side * 0.275, 0.04, -0.05);
    podGroup.add(flankCrimson);

    const flankGold = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.028, 1.2)),
      yellowNoseMat
    );
    flankGold.position.set(side * 0.275, 0.095, -0.1);
    podGroup.add(flankGold);

    // Aerodynamic mirror on stem outside cockpit
    const mirror = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.12)),
      navyPaintMat
    );
    mirror.position.set(side * 0.44, 0.56, 0.82);
    carGroup.add(mirror);

    const mirrorStem = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.02, 0.04)),
      carbonMat
    );
    mirrorStem.position.set(side * 0.34, 0.53, 0.82);
    carGroup.add(mirrorStem);
  });

  // 4. Overhead Yellow-Gold Airbox Roll Hoop, Red Cover Accent & Dorsal Shark Fin
  const airboxShell = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.32, 1.05)),
    yellowNoseMat
  );
  airboxShell.position.set(0, 0.67, -0.45);
  airboxShell.castShadow = true;
  carGroup.add(airboxShell);

  const airboxInlet = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16)),
    carbonMat
  );
  airboxInlet.rotation.x = Math.PI / 2;
  airboxInlet.scale.set(1.05, 1, 0.82);
  airboxInlet.position.set(0, 0.72, 0.06);
  carGroup.add(airboxInlet);

  const airboxCrimsonFlank = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.335, 0.14, 0.82)),
    crimsonRedMat
  );
  airboxCrimsonFlank.position.set(0, 0.59, -0.62);
  carGroup.add(airboxCrimsonFlank);

  const sharkFin = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.38, 1.05)),
    navyPaintMat
  );
  sharkFin.position.set(0, 0.77, -1.08);
  carGroup.add(sharkFin);

  const sharkFinCrimson = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.038, 0.12, 0.88)),
    crimsonRedMat
  );
  sharkFinCrimson.position.set(0, 0.89, -1.14);
  carGroup.add(sharkFinCrimson);

  // Top T-Cam Winglet
  const tCamStem = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.035, 0.12, 0.07)),
    carbonMat
  );
  tCamStem.position.set(0, 0.89, -0.18);
  carGroup.add(tCamStem);

  const tCamBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.035, 0.07)),
    yellowNoseMat
  );
  tCamBar.position.set(0, 0.94, -0.18);
  carGroup.add(tCamBar);

  // 5. Multi-Element Front Wing (+Z = 2.55)
  const frontWingMain = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.14, 0.038, 0.38)),
    carbonMat
  );
  frontWingMain.position.set(0, 0.15, 2.56);
  frontWingMain.castShadow = true;
  carGroup.add(frontWingMain);

  const frontWingFlap1 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.06, 0.032, 0.2)),
    navyPaintMat
  );
  frontWingFlap1.position.set(0, 0.195, 2.41);
  frontWingFlap1.rotation.x = 0.22;
  carGroup.add(frontWingFlap1);

  const frontWingFlap2 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.94, 0.028, 0.16)),
    crimsonRedMat
  );
  frontWingFlap2.position.set(0, 0.24, 2.28);
  frontWingFlap2.rotation.x = 0.3;
  carGroup.add(frontWingFlap2);

  [-1.07, 1.07].forEach((xPos) => {
    const endplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.042, 0.24, 0.58)),
      navyPaintMat
    );
    endplate.position.set(xPos, 0.23, 2.48);
    carGroup.add(endplate);

    const endplateRedTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.048, 0.06, 0.54)),
      crimsonRedMat
    );
    endplateRedTrim.position.set(xPos, 0.31, 2.48);
    carGroup.add(endplateRedTrim);
  });

  // 6. Swan-Neck Rear Wing + DRS Flap + FIA Rain Light (-Z)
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
    navyPaintMat
  );
  rearWingMain.position.set(0, 0.91, -1.76);
  rearWingMain.rotation.x = 0.14;
  carGroup.add(rearWingMain);

  const rearWingDrs = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.4, 0.04, 0.22)),
    carbonMat
  );
  rearWingDrs.position.set(0, 1.04, -1.86);
  rearWingDrs.rotation.x = 0.38;
  carGroup.add(rearWingDrs);

  const rearWingStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.22, 0.015, 0.09)),
    silverMetalMat
  );
  rearWingStripe.position.set(0, 1.06, -1.87);
  rearWingStripe.rotation.x = 0.38;
  carGroup.add(rearWingStripe);

  [-0.72, 0.72].forEach((xPos) => {
    const rearEndplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.042, 0.56, 0.58)),
      navyPaintMat
    );
    rearEndplate.position.set(xPos, 0.85, -1.76);
    carGroup.add(rearEndplate);

    const rearEndplateTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.048, 0.11, 0.46)),
      crimsonRedMat
    );
    rearEndplateTrim.position.set(xPos, 0.97, -1.76);
    carGroup.add(rearEndplateTrim);
  });

  // Blinking FIA Rain Light on rear crash attenuator
  const rainLightMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xff2233 })
  );
  const rainLight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.065, 0.11, 0.04)),
    rainLightMat
  );
  rainLight.position.set(0, 0.31, -2.02);
  carGroup.add(rainLight);

  // 7. Sculpted Titanium Halo Cockpit Arch + Center Upright
  const haloRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.28, 0.032, 12, 32, Math.PI)),
    carbonMat
  );
  haloRing.rotation.x = Math.PI / 2 - 0.18;
  haloRing.position.set(0, 0.62, 0.38);
  carGroup.add(haloRing);

  const haloCenterStrut = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.28, 10)),
    carbonMat
  );
  haloCenterStrut.rotation.x = -0.72;
  haloCenterStrut.position.set(0, 0.54, 0.72);
  carGroup.add(haloCenterStrut);

  // 8. Female F1 Driver inside Cockpit (Pearl-White / Rose-Crimson Helmet + Mirror Visor + Dark Flowing Ponytail)
  const driverGroup = new THREE.Group();
  driverGroup.position.set(0, 0.49, 0.12);
  carGroup.add(driverGroup);

  const racingSuitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f1f44,
      roughness: 0.45,
      metalness: 0.2,
    })
  );
  const helmetPearlMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.15,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  const helmetStripeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0x9f1239,
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.5,
    })
  );
  const visorMirrorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x091326,
      emissive: 0xf5b700,
      emissiveIntensity: 0.28,
      metalness: 0.95,
      roughness: 0.06,
      clearcoat: 1.0,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x171210,
      roughness: 0.55,
      metalness: 0.15,
    })
  );

  const torso = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.4, 0.18, 0.24)),
    racingSuitMat
  );
  torso.position.set(0, 0.04, 0);
  driverGroup.add(torso);

  const helmet = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.165, 24, 24)),
    helmetPearlMat
  );
  helmet.scale.set(0.94, 0.98, 1.08);
  helmet.position.set(0, 0.22, 0.04);
  driverGroup.add(helmet);

  const helmetStripe = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.145, 0.018, 8, 24, Math.PI * 0.85)),
    helmetStripeMat
  );
  helmetStripe.rotation.y = Math.PI / 2;
  helmetStripe.rotation.z = -0.3;
  helmetStripe.position.set(0, 0.24, 0.03);
  driverGroup.add(helmetStripe);

  const visor = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.152, 0.152, 0.075, 20, 1, false, -0.95, 1.9)),
    visorMirrorMat
  );
  visor.position.set(0, 0.22, 0.055);
  driverGroup.add(visor);

  // Dark hair ponytail streaming behind the helmet in airflow
  const ponytail = new THREE.Group();
  ponytail.position.set(0, 0.21, -0.13);
  driverGroup.add(ponytail);

  const tailRoot = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.075, 0.34, 12)),
    hairMat
  );
  tailRoot.rotation.x = -Math.PI / 2 - 0.14;
  tailRoot.position.set(0, -0.02, -0.15);
  ponytail.add(tailRoot);

  // 9. Four Pirelli P-Zero Wheels, Double-Wishbone Suspension Arms & Brake Rotors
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
    // Multi-material cylinder: [0] curved tread, [1] top cap, [2] bottom cap
    const wheelMesh = new THREE.Mesh(tireGeo, [
      tireTreadMat,
      sidewallMat,
      sidewallMat,
    ]);
    wheelMesh.rotation.z = Math.PI / 2;
    wheelMesh.position.set(wc.x, wc.radius, wc.z);
    wheelMesh.castShadow = true;
    carGroup.add(wheelMesh);
    wheels.push(wheelMesh);

    if (wc.key === "rl") rearLeftWheel = wheelMesh;
    if (wc.key === "rr") rearRightWheel = wheelMesh;

    // Double wishbone suspension (upper + lower + pushrod strut)
    [-0.08, 0.08].forEach((zOff, idx) => {
      const wishbone = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.abs(wc.x) * 0.72, 0.025, 0.045)),
        carbonMat
      );
      wishbone.position.set(wc.x * 0.52, idx === 0 ? 0.42 : 0.25, wc.z + zOff);
      carGroup.add(wishbone);
    });

    const pushrod = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(Math.abs(wc.x) * 0.74, 0.022, 0.03)),
      carbonMat
    );
    pushrod.rotation.z = wc.x < 0 ? 0.22 : -0.22;
    pushrod.position.set(wc.x * 0.5, 0.35, wc.z - 0.04);
    carGroup.add(pushrod);
  });

  // 10. Twin Exhaust Barrel + Orange/Gold Afterburner Flame
  const exhaustPipe = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.24, 16)),
    silverMetalMat
  );
  exhaustPipe.rotation.x = Math.PI / 2;
  exhaustPipe.position.set(0, 0.4, -1.78);
  carGroup.add(exhaustPipe);

  const flameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf5b700,
      transparent: true,
      opacity: 0.75,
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
    ponytail,
    dispose,
  };
}
