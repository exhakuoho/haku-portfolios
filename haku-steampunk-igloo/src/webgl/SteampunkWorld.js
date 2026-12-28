import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { VAULT_CUBES } from '../data/foundryData.js';
import {
  createClockworkMonument,
  createGearGeometry,
  createSteampunkMaterials,
  createVaultCube,
} from './ProceduralGears.js';
import { createShaderTitleMesh } from './ShaderTitle.js';

const EMBER_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSteam;
  uniform float uPixelRatio;
  attribute float aSeed;
  attribute float aSize;
  varying float vSeed;
  varying float vHot;

  void main() {
    vSeed = aSeed;
    vec3 pos = position;

    // Continuous rising furnace ember convection across vertical shaft (-66 .. +12)
    float speed = 0.65 + aSeed * 1.45 + uSteam * 2.4;
    pos.y = mod(pos.y + uTime * speed + 66.0, 78.0) - 66.0;
    pos.x += sin(uTime * 0.8 + aSeed * 25.0 + pos.y * 0.2) * (0.45 + uSteam * 0.7);
    pos.z += cos(uTime * 0.7 + aSeed * 19.0 + pos.y * 0.2) * 0.45;

    vHot = 0.4 + 0.6 * sin(uTime * 3.5 + aSeed * 31.0);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aSize * (1.0 + uSteam * 0.7) * uPixelRatio) / max(-mvPos.z, 1.2), 1.5, 16.0);
  }
`;

const EMBER_FRAG = /* glsl */ `
  varying float vSeed;
  varying float vHot;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.04, d);

    vec3 brass = vec3(0.95, 0.68, 0.26);
    vec3 molten = vec3(1.0, 0.38, 0.08);
    vec3 teal = vec3(0.31, 0.82, 0.77);

    vec3 col = vSeed > 0.88 ? teal : mix(molten, brass, vHot);
    gl_FragColor = vec4(col * 1.35, glow * (0.55 + vHot * 0.4));
  }
`;

const STEAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSteam;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radial = smoothstep(0.5, 0.08, length(centered));
    float cloud = fbm(vUv * 4.5 + vec2(uTime * 0.06, -uTime * 0.16));
    float alpha = radial * smoothstep(0.32, 0.82, cloud) * (0.14 + uSteam * 0.24);
    vec3 warmSteam = mix(vec3(0.55, 0.42, 0.30), vec3(0.92, 0.75, 0.55), cloud);
    gl_FragColor = vec4(warmSteam, alpha);
  }
`;

const STEAMPUNK_POST_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uSteam: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uSteam;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;
      if (uSteam > 0.01) {
        uv.x += sin(uv.y * 26.0 + uTime * 7.0) * 0.0028 * uSteam;
      }

      vec3 col = texture2D(tDiffuse, uv).rgb;

      // Subtle warm vintage film grain
      float g = (rand(uv + fract(uTime)) - 0.5) * 0.025;
      col += vec3(g * 1.1, g * 0.95, g * 0.8);

      // Warm sepia foundry vignette
      float d = length(vUv - 0.5);
      float vig = smoothstep(0.95, 0.28, d);
      col *= mix(0.56, 1.0, vig);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export class SteampunkWorld {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.mouseNDC = new THREE.Vector2(0, 0);
    this.targetStratum = 0;
    this.cameraY = 0;
    this.targetCameraY = 0;
    this.steamBurst = 0;
    this.hoveredCube = null;
    this.focusedCubeOffsetX = 0;

    this.animList = [];
    this.vaultCubes = [];
    this.cubeHitboxes = [];
    this.steamUniformsList = [];

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();

    this.initRenderer();
    this.mats = createSteampunkMaterials();
    this.initLights();
    this.buildStratum00Citadel();
    this.buildStratum01Chrono();
    this.buildStratum02Vault();
    this.buildStratum03Telegraph();
    this.buildSteamPlumes();
    this.buildEmberField();
    this.bindEvents();
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x110c09);
    this.scene.fog = new THREE.FogExp2(0x130e0a, 0.036);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      140
    );
    this.camera.position.set(0, 0.4, 12.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    // Warm studio HDRI reflections for burnished brass & copper
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    pmrem.dispose();

    // Post-processing
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.52,
      0.48,
      0.66
    );
    this.composer.addPass(this.bloomPass);

    this.postPass = new ShaderPass(STEAMPUNK_POST_SHADER);
    this.composer.addPass(this.postPass);
    this.composer.addPass(new OutputPass());
  }

  initLights() {
    this.scene.add(new THREE.AmbientLight(0x6e4e32, 0.65));

    const key = new THREE.DirectionalLight(0xffdfb8, 2.2);
    key.position.set(10, 14, 14);
    this.scene.add(key);

    // Subtle verdigris alchemical rim light for steampunk depth contrast
    const rim = new THREE.DirectionalLight(0x4fd1c5, 0.85);
    rim.position.set(-14, 4, -8);
    this.scene.add(rim);

    // Camera-attached warm gaslamp fill light so every stratum gleams brightly
    this.lanternLight = new THREE.PointLight(0xffa73b, 18, 34, 1.5);
    this.lanternLight.position.set(2.5, 1.5, 7.5);
    this.scene.add(this.lanternLight);

    // Furnace glow at Stratum 00 & Stratum 03
    const f0 = new THREE.PointLight(0xff8011, 24, 24, 1.4);
    f0.position.set(0, 0, 1.2);
    this.scene.add(f0);

    const f3 = new THREE.PointLight(0xff7700, 28, 30, 1.4);
    f3.position.set(0, -54, 1.5);
    this.scene.add(f3);
  }

  /**
   * STRATUM 00 (Y = 0): Clockwork Astrolabe Monument + Custom GLSL Shader Title
   */
  buildStratum00Citadel() {
    const { group, anim } = createClockworkMonument(this.mats);
    group.position.set(0, 0, -1.2);
    this.scene.add(group);
    this.animList.push(...anim);

    // Igloo.inc-inspired Custom GLSL Shader Typography floating in 3D space
    const { mesh, uniforms } = createShaderTitleMesh();
    this.shaderTitleMesh = mesh;
    this.shaderTitleUniforms = uniforms;
    this.scene.add(mesh);
  }

  /**
   * STRATUM 01 (Y = -18): Giant Mechanical Chronograph Flywheels
   */
  buildStratum01Chrono() {
    const g = new THREE.Group();
    g.position.set(0, -18, -3.2);

    const megaWheel = new THREE.Mesh(
      createGearGeometry({ teeth: 28, outerRadius: 5.2, toothDepth: 0.34, boreRadius: 1.5, thickness: 0.36, spokes: 8 }),
      this.mats.agedBrass
    );
    megaWheel.position.set(3.8, 0.2, -1.8);

    const counterWheel = new THREE.Mesh(
      createGearGeometry({ teeth: 18, outerRadius: 3.3, toothDepth: 0.32, boreRadius: 0.9, thickness: 0.36, spokes: 6 }),
      this.mats.copper
    );
    counterWheel.position.set(-4.3, -1.6, -1.6);

    const innerChronoRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.06, 12, 64), this.mats.brass);
    innerChronoRing.rotation.x = Math.PI * 0.35;

    g.add(megaWheel, counterWheel, innerChronoRing);
    this.scene.add(g);

    this.animList.push(
      { mesh: megaWheel, rz: 0.16 },
      { mesh: counterWheel, rz: -0.25 },
      { mesh: innerChronoRing, ry: 0.22, rz: 0.1 }
    );
  }

  /**
   * STRATUM 02 (Y = -36): 5 Interactive Floating Igloo Glass-and-Brass Showcase Cubes
   */
  buildStratum02Vault() {
    const vaultGroup = new THREE.Group();
    vaultGroup.position.set(0, -36, 0);

    // Panoramic curved gallery positions so all 5 cubes are clearly visible & clickable
    const positions = [
      [-5.6, 1.35, -1.8],
      [-2.85, -1.35, -0.4],
      [0.0, 1.55, 0.2],
      [2.85, -1.35, -0.4],
      [5.6, 1.35, -1.8],
    ];

    VAULT_CUBES.forEach((cubeData, i) => {
      const cube = createVaultCube(cubeData, this.mats);
      const [x, y, z] = positions[i];
      cube.group.position.set(x, y, z);
      cube.basePos = new THREE.Vector3(x, y, z);
      cube.phase = i * 1.25;
      vaultGroup.add(cube.group);

      this.vaultCubes.push(cube);
      this.cubeHitboxes.push(cube.glassBox);
    });

    // Subtle brass orbital rail behind cubes
    const rail = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.05, 10, 80), this.mats.agedBrass);
    rail.rotation.x = Math.PI * 0.44;
    rail.position.set(0, 0, -3.5);
    vaultGroup.add(rail);
    this.animList.push({ mesh: rail, rz: 0.08 });

    this.scene.add(vaultGroup);
  }

  /**
   * STRATUM 03 (Y = -54): Deep Foundry Turbine & Telegraph Chamber
   */
  buildStratum03Telegraph() {
    const g = new THREE.Group();
    g.position.set(0, -54, -3.6);

    const leftTurbine = new THREE.Mesh(
      createGearGeometry({ teeth: 24, outerRadius: 4.4, toothDepth: 0.34, boreRadius: 1.1, thickness: 0.38, spokes: 6 }),
      this.mats.darkIron
    );
    leftTurbine.position.set(-4.6, 0, -1.2);

    const rightTurbine = new THREE.Mesh(
      createGearGeometry({ teeth: 24, outerRadius: 4.4, toothDepth: 0.34, boreRadius: 1.1, thickness: 0.38, spokes: 6 }),
      this.mats.copper
    );
    rightTurbine.position.set(4.6, 0, -1.2);

    // Copper Tesla / Aether Telegraph Coils
    [-5.5, 5.5].forEach((cx) => {
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 6.5, 12), this.mats.brass);
      coil.position.set(cx, 0, 0.8);
      g.add(coil);
      for (let r = -2; r <= 2; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 24), this.mats.furnaceGlow);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, r * 0.9, 0.8);
        g.add(ring);
      }
    });

    g.add(leftTurbine, rightTurbine);
    this.scene.add(g);

    this.animList.push(
      { mesh: leftTurbine, rz: 0.24 },
      { mesh: rightTurbine, rz: -0.24 }
    );
  }

  buildSteamPlumes() {
    const planeGeo = new THREE.PlaneGeometry(18, 12);
    const strataYs = [0, -18, -36, -54];
    strataYs.forEach((y, idx) => {
      const uniforms = {
        uTime: { value: idx * 3.1 },
        uSteam: { value: 0 },
      };
      const mat = new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: STEAM_FRAG,
        uniforms,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.set((idx % 2 === 0 ? -1 : 1) * 1.2, y - 1.2, -4.6);
      this.scene.add(mesh);
      this.steamUniformsList.push(uniforms);
    });
  }

  buildEmberField() {
    const count = 2200;
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = Math.random() * 78 - 66;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 1;
      seeds[i] = Math.random();
      sizes[i] = 16 + Math.random() * 28;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    this.emberUniforms = {
      uTime: { value: 0 },
      uSteam: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: EMBER_VERT,
      fragmentShader: EMBER_FRAG,
      uniforms: this.emberUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.embers = new THREE.Points(geo, mat);
    this.scene.add(this.embers);
  }

  setStratum(index) {
    this.targetStratum = index;
    this.targetCameraY = -index * 18;
    this.focusedCubeOffsetX = 0;
  }

  triggerSteamVent() {
    this.steamBurst = 1.0;
  }

  bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    this.canvas.addEventListener('click', () => {
      if (this.hoveredCube && this.callbacks.onCubeSelect) {
        this.focusedCubeOffsetX = this.hoveredCube.basePos.x * 0.25;
        this.callbacks.onCubeSelect(this.hoveredCube.cubeData);
      }
    });

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
      this.emberUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    });
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Smooth Igloo-style vertical camera descent across strata
    this.cameraY += (this.targetCameraY - this.cameraY) * Math.min(dt * 4.2, 1);
    this.steamBurst *= Math.pow(0.18, dt);

    const camX = this.mouseNDC.x * 1.15 + this.focusedCubeOffsetX;
    const camY = this.cameraY + 0.35 + this.mouseNDC.y * 0.65;
    this.camera.position.x += (camX - this.camera.position.x) * 0.07;
    this.camera.position.y += (camY - this.camera.position.y) * 0.1;
    this.camera.lookAt(this.focusedCubeOffsetX * 0.6, this.cameraY, 0);

    // Move warm lantern with camera
    this.lanternLight.position.set(
      this.camera.position.x + 2.5,
      this.camera.position.y + 1.8,
      7.5
    );

    // 2. Rotate all procedural interlocking gears & astrolabe rings (speed bursts on steam vent!)
    const speedMult = 1 + this.steamBurst * 2.8;
    for (const a of this.animList) {
      if (a.rx) a.mesh.rotation.x += a.rx * dt * speedMult;
      if (a.ry) a.mesh.rotation.y += a.ry * dt * speedMult;
      if (a.rz) a.mesh.rotation.z += a.rz * dt * speedMult;
    }

    // 3. Update Custom GLSL Shader Title (dissolves smoothly into steam embers as you descend!)
    const dissolve = THREE.MathUtils.clamp(-this.cameraY / 11.5, 0, 1);
    this.shaderTitleUniforms.uTime.value = elapsed;
    this.shaderTitleUniforms.uDissolve.value = dissolve;
    this.shaderTitleUniforms.uSteam.value = this.steamBurst;
    this.shaderTitleUniforms.uMouse.value.copy(this.mouseNDC);
    this.shaderTitleMesh.visible = dissolve < 0.98;

    // 4. Raycast & animate the 5 Floating Igloo Showcase Cubes at Stratum 02
    let nextHovered = null;
    if (this.targetStratum === 2 && Math.abs(this.cameraY - -36) < 6) {
      this.raycaster.setFromCamera(this.mouseNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.cubeHitboxes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.cubeId;
        nextHovered = this.vaultCubes.find((c) => c.cubeData.id === id) || null;
      }
    }

    if (nextHovered !== this.hoveredCube) {
      this.hoveredCube = nextHovered;
      if (this.callbacks.onCubeHover) {
        this.callbacks.onCubeHover(nextHovered ? nextHovered.cubeData : null);
      }
    }

    for (const cube of this.vaultCubes) {
      const isHov = cube === this.hoveredCube;
      const targetScale = isHov ? 1.14 : 1.0;
      const s = cube.group.scale.x + (targetScale - cube.group.scale.x) * Math.min(dt * 8, 1);
      cube.group.scale.setScalar(s);

      cube.group.position.y = cube.basePos.y + Math.sin(elapsed * 1.15 + cube.phase) * 0.22;
      cube.group.rotation.y = Math.sin(elapsed * 0.35 + cube.phase) * 0.22 + (isHov ? this.mouseNDC.x * 0.35 : 0);
      cube.group.rotation.x = Math.cos(elapsed * 0.28 + cube.phase) * 0.08;

      // Spin internal steampunk relic inside glass cube
      cube.artifact.rotation.y += dt * (isHov ? 2.4 : 0.75);
      cube.artifact.rotation.x = Math.sin(elapsed * 0.8 + cube.phase) * 0.18;

      // Emissive brass frame highlight on hover
      cube.frameMat.emissive.set(isHov ? cube.cubeData.accent : '#000000');
      cube.frameMat.emissiveIntensity = isHov ? 0.65 : 0;
    }

    // 5. Update Steam Plumes, Embers & Post-Processing
    for (const su of this.steamUniformsList) {
      su.uTime.value = elapsed;
      su.uSteam.value = this.steamBurst;
    }
    this.emberUniforms.uTime.value = elapsed;
    this.emberUniforms.uSteam.value = this.steamBurst;
    this.postPass.uniforms.uTime.value = elapsed;
    this.postPass.uniforms.uSteam.value = this.steamBurst;

    this.composer.render();
  }
}
