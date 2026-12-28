import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uWarp;
  uniform float uPixelRatio;
  uniform vec3 uMouse;
  uniform float uMouseSpeed;

  attribute vec3 aTarget;
  attribute float aSeed;

  varying float vSeed;
  varying float vEnergy;

  void main() {
    vSeed = aSeed;

    // Smooth cubic ease-in-out morph between current and target formation
    float t = smoothstep(0.0, 1.0, uMorph);
    vec3 pos = mix(position, aTarget, t);

    // Organic curl-style electromagnetic drift
    float phase = uTime * 0.65 + aSeed * 18.0;
    pos.x += sin(phase + pos.y * 0.45) * 0.16;
    pos.y += cos(phase * 0.85 + pos.z * 0.45) * 0.16;
    pos.z += sin(phase * 0.7 + pos.x * 0.45) * 0.16;

    // Real-time mouse fluid swirl repulsion
    vec3 toMouse = pos - uMouse;
    float dist = length(toMouse);
    float radius = 3.2 + uMouseSpeed * 1.4;
    float influence = 1.0 - smoothstep(0.0, radius, dist);
    if (influence > 0.001) {
      vec3 pushDir = normalize(toMouse + vec3(0.0001));
      // Swirl tangentially + repel radially
      vec3 swirl = vec3(-pushDir.y, pushDir.x, pushDir.z * 0.5);
      pos += (pushDir * 1.35 + swirl * 0.95) * influence * (0.65 + uMouseSpeed * 0.9);
    }

    // Hold-to-Warp hyperspace stretch along Z
    pos.z += uWarp * (fract(aSeed + uTime * 0.85) * 18.0 - 6.0);
    pos.xy *= 1.0 + uWarp * 0.32;

    vEnergy = clamp(influence * 1.3 + uWarp * 0.9, 0.0, 1.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float baseSize = (18.0 + aSeed * 24.0 + vEnergy * 22.0) * uPixelRatio;
    gl_PointSize = clamp(baseSize / max(-mvPos.z, 1.5), 1.5, 22.0);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uWarp;

  varying float vSeed;
  varying float vEnergy;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp glowing core + soft halo
    float core = smoothstep(0.5, 0.04, d);
    float hot = smoothstep(0.22, 0.0, d);

    vec3 col = mix(uColorA, uColorB, vSeed);
    col = mix(col, vec3(0.92, 0.98, 1.0), hot * 0.55 + vEnergy * 0.65);

    float alpha = core * (0.62 + vEnergy * 0.38);
    gl_FragColor = vec4(col * (1.05 + uWarp * 0.5), alpha);
  }
`;

const MONOLITH_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWarp;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vPulse;

  void main() {
    float wave = sin(position.x * 2.5 + uTime * 1.4) * cos(position.y * 2.5 - uTime * 1.1);
    vec3 displaced = position + normal * (wave * (0.04 + uWarp * 0.14));
    vPulse = wave;

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MONOLITH_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vPulse;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    vec3 L = normalize(vec3(0.5, 0.8, 0.7));
    float spec = pow(max(dot(N, normalize(L + V)), 0.0), 56.0);

    vec3 darkCore = vec3(0.02, 0.03, 0.07);
    vec3 irid = mix(uColorA, uColorB, 0.5 + 0.5 * sin(uTime * 0.8 + vPulse * 3.0 + fresnel * 4.0));
    vec3 col = darkCore + irid * fresnel * 1.75 + vec3(0.95, 0.98, 1.0) * spec * 0.9;

    gl_FragColor = vec4(col, uOpacity);
  }
`;

const ACTIVE_POST_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uAberration: { value: 0.0018 },
    uWarp: { value: 0 },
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
    uniform float uAberration;
    uniform float uWarp;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle barrel distortion during Hold-to-Warp or chapter glitch
      vec2 uv = vUv;
      if (uWarp > 0.001) {
        uv = 0.5 + centered * (1.0 - uWarp * 0.12 * dist * dist);
      }

      // Active Theory signature RGB Chromatic Aberration
      vec2 dir = normalize(centered + vec2(0.0001));
      float shift = (uAberration + uWarp * 0.011) * (0.35 + dist * 1.5);
      float r = texture2D(tDiffuse, uv + dir * shift).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - dir * shift).b;
      vec3 col = vec3(r, g, b);

      // Ultra-subtle cinematic film grain + scanline sheen
      float grain = (rand(uv + fract(uTime)) - 0.5) * 0.026;
      float scan = sin(uv.y * 720.0) * 0.008;
      col += grain + scan;

      // Deep cyber vignette
      float vig = smoothstep(0.96, 0.28, dist);
      col *= mix(0.62, 1.0, vig);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export class ActiveStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.particleCount = 13500;

    this.mouseNDC = new THREE.Vector2(0, 0);
    this.mouseWorld = new THREE.Vector3(0, 0, 0);
    this.prevMouseWorld = new THREE.Vector3(0, 0, 0);
    this.mouseSpeed = 0;

    this.currentChapter = 0;
    this.morphProgress = 1.0;
    this.warpTarget = 0;
    this.warpCurrent = 0;
    this.glitchBoost = 0;

    this.targetColorA = new THREE.Color('#38bdf8');
    this.targetColorB = new THREE.Color('#6366f1');
    this.currentColorA = new THREE.Color('#38bdf8');
    this.currentColorB = new THREE.Color('#6366f1');

    this.clock = new THREE.Clock();
    this.rayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.raycaster = new THREE.Raycaster();

    this.initRenderer();
    this.buildFormations();
    this.createParticleManifold();
    this.createCenterMonolith();
    this.bindEvents();
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030408);

    this.camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    this.camera.position.set(0, 0, 11.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.62,
      0.46,
      0.55
    );
    this.composer.addPass(this.bloomPass);

    this.postPass = new ShaderPass(ACTIVE_POST_SHADER);
    this.composer.addPass(this.postPass);
    this.composer.addPass(new OutputPass());
  }

  /**
   * Generate 5 distinct 3D mathematical particle manifolds for each Chapter
   */
  buildFormations() {
    const N = this.particleCount;
    this.formations = [];

    // 0: ORIGIN — Quantum Torus-Knot Nebula
    const f0 = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = (i / N) * Math.PI * 2 * 6.0;
      const p = 2;
      const q = 3;
      const r = 3.2 + Math.cos(q * u) * 1.15;
      const spread = (Math.random() - 0.5) * 1.45;
      f0[i * 3] = r * Math.cos(p * u) + spread;
      f0[i * 3 + 1] = r * Math.sin(p * u) + (Math.random() - 0.5) * 1.45;
      f0[i * 3 + 2] = Math.sin(q * u) * 2.2 + (Math.random() - 0.5) * 1.8;
    }
    this.formations.push(f0);

    // 1: EVOLUTION — Undulating Topographic Radar Wave Grid
    const f1 = new Float32Array(N * 3);
    const cols = 150;
    const rows = Math.ceil(N / cols);
    for (let i = 0; i < N; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = (c / cols - 0.5) * 22;
      const z = (r / rows - 0.5) * 16 - 1.5;
      const y = Math.sin(x * 0.55) * Math.cos(z * 0.55) * 1.45 - 1.6;
      f1[i * 3] = x;
      f1[i * 3 + 1] = y;
      f1[i * 3 + 2] = z;
    }
    this.formations.push(f1);

    // 2: ECOSYSTEM — 5-Node Orbital Galaxy Constellation (5 Business Entities)
    const f2 = new Float32Array(N * 3);
    const centers = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      centers.push([Math.cos(a) * 4.8, Math.sin(a) * 2.8, Math.sin(a * 2) * 1.8]);
    }
    for (let i = 0; i < N; i++) {
      const cluster = i % 5;
      const [cx, cy, cz] = centers[cluster];
      const rad = Math.pow(Math.random(), 0.6) * 2.15;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      f2[i * 3] = cx + Math.sin(ph) * Math.cos(th) * rad;
      f2[i * 3 + 1] = cy + Math.sin(ph) * Math.sin(th) * rad;
      f2[i * 3 + 2] = cz + Math.cos(ph) * rad;
    }
    this.formations.push(f2);

    // 3: ARCHIVE — Hyperspace Cybernetic Tunnel
    const f3 = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const angle = (i / N) * Math.PI * 2 * 42 + (Math.random() - 0.5) * 0.15;
      const rad = 3.4 + (i % 6) * 0.45 + (Math.random() - 0.5) * 0.35;
      const z = (Math.random() - 0.5) * 22;
      f3[i * 3] = Math.cos(angle) * rad;
      f3[i * 3 + 1] = Math.sin(angle) * rad * 0.72;
      f3[i * 3 + 2] = z;
    }
    this.formations.push(f3);

    // 4: TRANSMISSION — Radiant Supernova Sphere
    const f4 = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const rad = 4.6 + (Math.random() - 0.5) * 1.2;
      f4[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      f4[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      f4[i * 3 + 2] = rad * Math.cos(phi);
    }
    this.formations.push(f4);
  }

  createParticleManifold() {
    const N = this.particleCount;
    this.particleGeo = new THREE.BufferGeometry();

    const startPos = new Float32Array(this.formations[0]);
    const targetPos = new Float32Array(this.formations[0]);
    const seeds = new Float32Array(N);
    for (let i = 0; i < N; i++) seeds[i] = Math.random();

    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(startPos, 3));
    this.particleGeo.setAttribute('aTarget', new THREE.BufferAttribute(targetPos, 3));
    this.particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    this.particleUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 1.0 },
      uWarp: { value: 0.0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uMouse: { value: new THREE.Vector3(0, 0, 0) },
      uMouseSpeed: { value: 0 },
      uColorA: { value: this.currentColorA },
      uColorB: { value: this.currentColorB },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: this.particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(this.particleGeo, mat);
    this.scene.add(this.particles);
  }

  createCenterMonolith() {
    this.monolithGroup = new THREE.Group();

    const knotGeo = new THREE.TorusKnotGeometry(1.52, 0.36, 150, 24);
    this.monolithUniforms = {
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uColorA: { value: this.currentColorA },
      uColorB: { value: this.currentColorB },
      uOpacity: { value: 0.92 },
    };

    const monoMat = new THREE.ShaderMaterial({
      vertexShader: MONOLITH_VERT,
      fragmentShader: MONOLITH_FRAG,
      uniforms: this.monolithUniforms,
      transparent: true,
    });

    this.monolithMesh = new THREE.Mesh(knotGeo, monoMat);
    this.monolithGroup.add(this.monolithMesh);

    // Fine cybernetic orbital rings around monolith
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
    });
    this.haloRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.012, 8, 96), ringMat);
    this.haloRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.008, 8, 96), ringMat);
    this.haloRing2.rotation.x = Math.PI * 0.4;
    this.monolithGroup.add(this.haloRing1, this.haloRing2);

    this.scene.add(this.monolithGroup);
  }

  setChapter(index, colorA, colorB) {
    if (index < 0 || index >= this.formations.length) return;

    // Bake current interpolated positions into `position` attribute before morphing to new target
    const posAttr = this.particleGeo.attributes.position;
    const tgtAttr = this.particleGeo.attributes.aTarget;
    const t = THREE.MathUtils.smoothstep(this.morphProgress, 0, 1);

    for (let i = 0; i < posAttr.array.length; i++) {
      posAttr.array[i] = posAttr.array[i] + (tgtAttr.array[i] - posAttr.array[i]) * t;
      tgtAttr.array[i] = this.formations[index][i];
    }
    posAttr.needsUpdate = true;
    tgtAttr.needsUpdate = true;

    this.currentChapter = index;
    this.morphProgress = 0.0;
    this.glitchBoost = 0.014; // brief RGB chromatic glitch pulse on transition!

    if (colorA) this.targetColorA.set(colorA);
    if (colorB) this.targetColorB.set(colorB);
  }

  setAccent(hexA, hexB) {
    if (hexA) this.targetColorA.set(hexA);
    if (hexB) this.targetColorB.set(hexB);
    this.glitchBoost = Math.max(this.glitchBoost, 0.0045);
  }

  setWarp(active) {
    this.warpTarget = active ? 1.0 : 0.0;
  }

  bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
      this.particleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    });
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Update GPU morph & warp interpolation
    if (this.morphProgress < 1.0) {
      this.morphProgress = Math.min(1.0, this.morphProgress + dt * 1.15);
    }
    this.warpCurrent += (this.warpTarget - this.warpCurrent) * Math.min(dt * 4.5, 1);
    this.glitchBoost *= Math.pow(0.08, dt);

    // 2. Project mouse to 3D focal plane
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    this.raycaster.ray.intersectPlane(this.rayPlane, this.mouseWorld);
    const speed = this.mouseWorld.distanceTo(this.prevMouseWorld);
    this.mouseSpeed += (Math.min(speed * 3.5, 2.5) - this.mouseSpeed) * 0.14;
    this.prevMouseWorld.copy(this.mouseWorld);

    // 3. Smooth color spectrum transition
    this.currentColorA.lerp(this.targetColorA, Math.min(dt * 4.0, 1));
    this.currentColorB.lerp(this.targetColorB, Math.min(dt * 4.0, 1));

    // 4. Update Particle Uniforms & Rotation
    this.particleUniforms.uTime.value = elapsed;
    this.particleUniforms.uMorph.value = this.morphProgress;
    this.particleUniforms.uWarp.value = this.warpCurrent;
    this.particleUniforms.uMouse.value.copy(this.mouseWorld);
    this.particleUniforms.uMouseSpeed.value = this.mouseSpeed;

    this.particles.rotation.y = elapsed * (0.055 + this.warpCurrent * 0.18) + this.mouseNDC.x * 0.18;
    this.particles.rotation.x = Math.sin(elapsed * 0.25) * 0.08 - this.mouseNDC.y * 0.14;

    // 5. Centerpiece Monolith presence (prominent on Chapter 0 ORIGIN, subtle backdrop on others)
    const desiredScale = this.currentChapter === 0 ? 1.05 : 0.48;
    const desiredZ = this.currentChapter === 0 ? 0.0 : -3.5;
    const desiredOpacity = this.currentChapter === 0 ? 0.92 : 0.26;
    const curScale = this.monolithGroup.scale.x + (desiredScale - this.monolithGroup.scale.x) * Math.min(dt * 4, 1);
    this.monolithGroup.scale.setScalar(curScale);
    this.monolithGroup.position.z += (desiredZ - this.monolithGroup.position.z) * Math.min(dt * 4, 1);
    this.monolithUniforms.uOpacity.value += (desiredOpacity - this.monolithUniforms.uOpacity.value) * Math.min(dt * 4, 1);

    this.monolithUniforms.uTime.value = elapsed;
    this.monolithUniforms.uWarp.value = this.warpCurrent;
    this.monolithMesh.rotation.x = elapsed * 0.22 + this.mouseNDC.y * 0.4;
    this.monolithMesh.rotation.y = elapsed * 0.34 + this.mouseNDC.x * 0.5;
    this.haloRing1.rotation.z = elapsed * 0.35;
    this.haloRing1.rotation.x = Math.PI * 0.35 + Math.sin(elapsed * 0.5) * 0.2;
    this.haloRing2.rotation.y = -elapsed * 0.28;
    this.haloRing1.material.color.copy(this.currentColorA);

    // 6. Camera Parallax + Warp FOV punch
    const targetFov = 52 + this.warpCurrent * 18;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(dt * 6, 1);
      this.camera.updateProjectionMatrix();
    }
    this.camera.position.x += (this.mouseNDC.x * 0.95 - this.camera.position.x) * 0.05;
    this.camera.position.y += (this.mouseNDC.y * 0.65 - this.camera.position.y) * 0.05;
    this.camera.lookAt(0, 0, 0);

    // 7. Post-processing Chromatic Aberration & Warp
    this.postPass.uniforms.uTime.value = elapsed;
    this.postPass.uniforms.uWarp.value = this.warpCurrent;
    this.postPass.uniforms.uAberration.value =
      0.0014 + this.glitchBoost + this.mouseSpeed * 0.0014;

    this.composer.render();
  }
}
