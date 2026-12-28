import * as THREE from 'three';

/**
 * Generates a true beveled, spoked 3D Steampunk Gear using THREE.Shape + ExtrudeGeometry
 */
export function createGearGeometry({
  teeth = 16,
  outerRadius = 2.0,
  toothDepth = 0.28,
  boreRadius = 0.45,
  thickness = 0.28,
  spokes = 5,
} = {}) {
  const shape = new THREE.Shape();
  const rootR = outerRadius - toothDepth;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Central shaft bore hole
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // Radial clockwork lightening cutouts (spokes)
  if (spokes > 0 && rootR > boreRadius + 0.55) {
    const innerCut = boreRadius + 0.24;
    const outerCut = rootR - 0.26;
    const sector = (Math.PI * 2) / spokes;
    const pad = 0.16;

    for (let s = 0; s < spokes; s++) {
      const startA = s * sector + pad;
      const endA = (s + 1) * sector - pad;
      if (endA <= startA) continue;
      const hole = new THREE.Path();
      hole.absarc(0, 0, outerCut, startA, endA, false);
      hole.absarc(0, 0, innerCut, endA, startA, true);
      hole.closePath();
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Shared Steampunk PBR Materials (Burnished Brass, Aged Copper, Cast Iron, Molten Amber, Verdigris)
 */
export function createSteampunkMaterials() {
  return {
    brass: new THREE.MeshStandardMaterial({
      color: 0xd49b4b,
      metalness: 0.88,
      roughness: 0.26,
    }),
    agedBrass: new THREE.MeshStandardMaterial({
      color: 0x9b7236,
      metalness: 0.84,
      roughness: 0.38,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc26a3c,
      metalness: 0.86,
      roughness: 0.28,
    }),
    darkIron: new THREE.MeshStandardMaterial({
      color: 0x1e1b1a,
      metalness: 0.78,
      roughness: 0.48,
    }),
    furnaceGlow: new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: 0xff7b00,
      emissiveIntensity: 1.55,
      roughness: 0.25,
    }),
    aetherTeal: new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x14b8a6,
      emissiveIntensity: 2.0,
      roughness: 0.18,
    }),
    smokedGlass: new THREE.MeshPhysicalMaterial({
      color: 0xe6c79c,
      roughness: 0.12,
      metalness: 0.1,
      transmission: 0.62,
      thickness: 0.9,
      ior: 1.48,
      transparent: true,
      opacity: 0.42,
    }),
    basalt: new THREE.MeshStandardMaterial({
      color: 0x15110e,
      roughness: 0.88,
      metalness: 0.22,
      flatShading: true,
    }),
  };
}

/**
 * Stratum 00 Hero Monument: Steampunk Clockwork Astrolabe & Interlocking Gears
 */
export function createClockworkMonument(mats) {
  const root = new THREE.Group();
  const anim = [];

  // 1. Central Molten Aether Furnace Core (compact intense core so foreground shader typography reads crisply)
  const coreSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 2), mats.furnaceGlow);
  const coreCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true, transparent: true, opacity: 0.6 })
  );
  root.add(coreSphere, coreCage);
  anim.push({ mesh: coreSphere, rx: 0.3, ry: 0.55 });
  anim.push({ mesh: coreCage, rx: -0.25, ry: -0.4 });

  // 2. Three Concentric Gimballed Astrolabe Brass Rings
  const ringConfigs = [
    { r: 2.35, tube: 0.065, mat: mats.brass, rx: 0.35, ry: 0.45, rz: 0.12 },
    { r: 2.95, tube: 0.055, mat: mats.copper, rx: -0.28, ry: 0.2, rz: -0.32 },
    { r: 3.65, tube: 0.075, mat: mats.agedBrass, rx: 0.12, ry: -0.26, rz: 0.18 },
  ];
  ringConfigs.forEach((rc) => {
    const ringGroup = new THREE.Group();
    const torus = new THREE.Mesh(new THREE.TorusGeometry(rc.r, rc.tube, 14, 72), rc.mat);
    ringGroup.add(torus);

    // Add 12 riveted brass degree lugs around each ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.12), mats.brass);
      lug.position.set(Math.cos(a) * rc.r, Math.sin(a) * rc.r, 0);
      lug.rotation.z = a;
      ringGroup.add(lug);
    }

    root.add(ringGroup);
    anim.push({ mesh: ringGroup, rx: rc.rx, ry: rc.ry, rz: rc.rz });
  });

  // 3. Interlocking True-Toothed Steampunk Gear Train behind the Astrolabe
  const g1 = new THREE.Mesh(
    createGearGeometry({ teeth: 20, outerRadius: 2.65, toothDepth: 0.3, boreRadius: 0.65, thickness: 0.32, spokes: 6 }),
    mats.agedBrass
  );
  g1.position.set(-2.5, -1.2, -2.6);

  const g2 = new THREE.Mesh(
    createGearGeometry({ teeth: 14, outerRadius: 1.9, toothDepth: 0.28, boreRadius: 0.45, thickness: 0.32, spokes: 5 }),
    mats.copper
  );
  g2.position.set(1.55, -2.05, -2.55);

  const g3 = new THREE.Mesh(
    createGearGeometry({ teeth: 18, outerRadius: 2.35, toothDepth: 0.28, boreRadius: 0.55, thickness: 0.28, spokes: 6 }),
    mats.brass
  );
  g3.position.set(3.2, 1.55, -3.1);

  const g4 = new THREE.Mesh(
    createGearGeometry({ teeth: 12, outerRadius: 1.45, toothDepth: 0.24, boreRadius: 0.35, thickness: 0.26, spokes: 4 }),
    mats.darkIron
  );
  g4.position.set(-3.3, 2.25, -2.9);

  root.add(g1, g2, g3, g4);
  // Counter-rotating gear ratios
  anim.push({ mesh: g1, rz: 0.28 });
  anim.push({ mesh: g2, rz: -0.28 * (20 / 14) });
  anim.push({ mesh: g3, rz: 0.22 });
  anim.push({ mesh: g4, rz: -0.45 });

  // 4. Copper Steam Pipes & Vertical Iron Flues framing the sides
  [-6.8, 6.8].forEach((px, idx) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 22, 14), mats.darkIron);
    pipe.position.set(px, -4, -4.5);
    root.add(pipe);

    for (let y = -10; y <= 6; y += 4) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.35, 14), idx === 0 ? mats.brass : mats.copper);
      collar.position.set(px, y, -4.5);
      root.add(collar);
    }
  });

  // 5. Procedural Jagged Steampunk Basalt Foundry Cliffs below
  const cliffGeo = new THREE.PlaneGeometry(34, 22, 28, 18);
  const pos = cliffGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ridge = Math.abs(x) * 0.24;
    const h =
      Math.sin(x * 0.45) * Math.cos(y * 0.4) * 1.4 +
      Math.sin(x * 1.1 + y * 0.7) * 0.45 +
      ridge;
    pos.setZ(i, h);
  }
  cliffGeo.computeVertexNormals();
  const cliffs = new THREE.Mesh(cliffGeo, mats.basalt);
  cliffs.rotation.x = -Math.PI / 2;
  cliffs.position.set(0, -6.2, -3.5);
  root.add(cliffs);

  return { group: root, anim };
}

/**
 * Stratum 02 Igloo-Signature Floating Glass-and-Brass Showcase Cube
 * Contains a bespoke animated Steampunk 3D artifact inside!
 */
export function createVaultCube(cubeData, mats) {
  const root = new THREE.Group();
  const size = 2.65;
  const half = size / 2;

  // Translucent smoked glass display box (clickable hitbox!)
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mats.smokedGlass.clone());
  glassBox.userData = { cubeId: cubeData.id, cubeData };
  root.add(glassBox);

  // 12 Riveted Brass Frame Struts
  const frameMat = mats.brass.clone();
  const barThick = 0.075;
  const edgeGeos = [
    new THREE.BoxGeometry(size + barThick, barThick, barThick),
    new THREE.BoxGeometry(barThick, size + barThick, barThick),
    new THREE.BoxGeometry(barThick, barThick, size + barThick),
  ];

  [-half, half].forEach((a) => {
    [-half, half].forEach((b) => {
      const ex = new THREE.Mesh(edgeGeos[0], frameMat);
      ex.position.set(0, a, b);
      const ey = new THREE.Mesh(edgeGeos[1], frameMat);
      ey.position.set(a, 0, b);
      const ez = new THREE.Mesh(edgeGeos[2], frameMat);
      ez.position.set(a, b, 0);
      root.add(ex, ey, ez);
    });
  });

  // 8 Brass Corner Rivet Caps
  const capGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  [-half, half].forEach((x) => {
    [-half, half].forEach((y) => {
      [-half, half].forEach((z) => {
        const cap = new THREE.Mesh(capGeo, mats.copper);
        cap.position.set(x, y, z);
        root.add(cap);
      });
    });
  });

  // Accent Glowing Base Ring beneath artifact
  const accentColor = new THREE.Color(cubeData.accent || '#e8a848');
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.9,
    roughness: 0.25,
  });

  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 10, 32), accentMat);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = -0.95;
  root.add(pedRing);

  // Bespoke 3D Mechanical Artifact inside the Glass Cube
  const artifact = new THREE.Group();
  switch (cubeData.artifact) {
    case 'spool': {
      // 白空科研: Brass Filament Drum + Flanking Spur Gears
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.85, 24), mats.copper);
      const gTop = new THREE.Mesh(
        createGearGeometry({ teeth: 14, outerRadius: 0.82, toothDepth: 0.14, boreRadius: 0.22, thickness: 0.1, spokes: 5 }),
        mats.brass
      );
      gTop.rotation.x = Math.PI / 2;
      gTop.position.y = 0.46;
      const gBot = gTop.clone();
      gBot.position.y = -0.46;
      artifact.add(drum, gTop, gBot);
      artifact.rotation.z = 0.32;
      break;
    }
    case 'gyro': {
      // DesignJarvis: Brass Gyroscope + Glowing Verdigris AI Core
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.aetherTeal);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 10, 32), mats.brass);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 32), mats.copper);
      r2.rotation.x = Math.PI / 2;
      artifact.add(core, r1, r2);
      break;
    }
    case 'automaton': {
      // 微研 WEIYAN: Clockwork Brass PANDA Automaton Head
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.82, 0.82), mats.agedBrass);
      const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), mats.copper);
      earL.rotation.x = Math.PI / 2;
      earL.position.set(-0.48, 0.45, 0);
      const earR = earL.clone();
      earR.position.x = 0.48;
      const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.15, 16), mats.furnaceGlow);
      eyeL.rotation.x = Math.PI / 2;
      eyeL.position.set(-0.24, 0.05, 0.39);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.24;
      const crownGear = new THREE.Mesh(
        createGearGeometry({ teeth: 10, outerRadius: 0.34, toothDepth: 0.08, boreRadius: 0.08, thickness: 0.08, spokes: 0 }),
        mats.brass
      );
      crownGear.position.set(0, 0.56, 0);
      artifact.add(head, earL, earR, eyeL, eyeR, crownGear);
      break;
    }
    case 'tourbillon': {
      // FORMOSA31 唯誠鐘錶: Multi-Gear Tourbillon Escapement Movement
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.09, 12, 36), mats.brass);
      const gearMain = new THREE.Mesh(
        createGearGeometry({ teeth: 18, outerRadius: 0.72, toothDepth: 0.12, boreRadius: 0.16, thickness: 0.09, spokes: 6 }),
        mats.copper
      );
      const gearEsc = new THREE.Mesh(
        createGearGeometry({ teeth: 10, outerRadius: 0.36, toothDepth: 0.08, boreRadius: 0.08, thickness: 0.11, spokes: 0 }),
        mats.furnaceGlow
      );
      gearEsc.position.set(0.28, -0.22, 0.12);
      const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.04), mats.brass);
      hand1.position.set(0, 0.22, 0.18);
      const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.04), mats.furnaceGlow);
      hand2.position.set(0.16, 0, 0.21);
      artifact.add(bezel, gearMain, gearEsc, hand1, hand2);
      break;
    }
    default: {
      // 高科大 406LAB: Optical Brass Lens & Crystal Prism Resonator
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), accentMat);
      const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.07, 10, 32), mats.brass);
      lensRing.rotation.x = Math.PI * 0.32;
      const lensRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 10, 32), mats.copper);
      lensRing2.rotation.y = Math.PI * 0.38;
      artifact.add(prism, lensRing, lensRing2);
      break;
    }
  }
  root.add(artifact);

  return {
    group: root,
    glassBox,
    frameMat,
    accentMat,
    artifact,
    cubeData,
  };
}
