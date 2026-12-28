import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const LIQUID_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisplace;

  // Compact 3D trigonometric organic noise for smooth real-time morphing
  float organicNoise(vec3 p) {
    float n = sin(p.x * 1.9 + uTime * 1.1) * cos(p.y * 2.1 - uTime * 0.9) * sin(p.z * 1.8 + uTime * 0.7);
    n += 0.5 * sin(p.y * 3.7 + p.z * 3.1 + uTime * 1.6);
    n += 0.25 * cos(p.x * 5.2 - p.z * 4.8 - uTime * 2.1);
    return n;
  }

  void main() {
    float amp = 0.22 + uHover * 0.14 + min(uVelocity * 0.18, 0.25);
    float disp = organicNoise(position * 0.95) * amp;
    vDisplace = disp;

    vec3 newPos = position + normal * disp;
    vec4 mvPos = modelViewMatrix * vec4(newPos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * (normal + normalize(position) * disp * 0.65));

    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccent;
  uniform float uDarkMode;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisplace;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    // Studio key light + cool rim light
    vec3 L1 = normalize(vec3(0.6, 0.8, 0.7));
    vec3 L2 = normalize(vec3(-0.8, -0.3, 0.5));
    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0);

    vec3 baseDark = mix(vec3(0.06, 0.08, 0.18), vec3(0.03, 0.04, 0.09), uDarkMode);
    vec3 iridescent = 0.5 + 0.5 * cos(uTime * 0.7 + vDisplace * 5.0 + vec3(0.0, 1.4, 2.8));
    vec3 rimCol = mix(uAccent, iridescent, 0.45);

    vec3 color = baseDark * (0.45 + diff1 * 0.75);
    color += uAccent * diff2 * 0.55;
    color += rimCol * fresnel * (1.25 + uDarkMode * 0.45);
    color += vec3(0.95, 0.97, 1.0) * spec * 0.85;

    gl_FragColor = vec4(color, 0.96);
  }
`;

export class LusionScene {
  constructor(canvas, soundEngine) {
    this.canvas = canvas;
    this.sound = soundEngine;

    this.mouseNDC = new THREE.Vector2(0, 0);
    this.mouseWorld = new THREE.Vector3(0, 0, 0);
    this.prevMouseWorld = new THREE.Vector3(0, 0, 0);
    this.mouseSpeed = 0;

    this.scrollProgress = 0;
    this.scrollVelocity = 0;
    this.targetAccent = new THREE.Color('#1a2ffb');
    this.currentAccent = new THREE.Color('#1a2ffb');
    this.darkFactor = 0;
    this.targetDarkFactor = 0;

    this.lightBgColor = new THREE.Color('#eef0fa');
    this.darkBgColor = new THREE.Color('#07080f');
    this.currentBgColor = new THREE.Color('#eef0fa');

    this.bodies = [];
    this.clock = new THREE.Clock();
    this.rayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.raycaster = new THREE.Raycaster();

    this.initRenderer();
    this.initLights();
    this.initPhysics();
    this.createSculpturalCluster();
    this.createLiquidCore();
    this.createSubtleDust();
    this.bindEvents();
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = this.currentBgColor;

    this.camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 14.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // Crisp Studio HDRI Environment via RoomEnvironment (signature glossy Lusion reflections!)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }

  initLights() {
    this.ambient = new THREE.AmbientLight(0xffffff, 0.55);
    this.scene.add(this.ambient);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.keyLight.position.set(6, 9, 10);
    this.scene.add(this.keyLight);

    this.accentLight = new THREE.PointLight(0x1a2ffb, 18, 28, 1.5);
    this.accentLight.position.set(-6, -3, 6);
    this.scene.add(this.accentLight);

    this.rimLight = new THREE.PointLight(0x7c3aed, 12, 26, 1.5);
    this.rimLight.position.set(7, 5, -5);
    this.scene.add(this.rimLight);

    // Mouse follower subtle glow light
    this.cursorLight = new THREE.PointLight(0x1a2ffb, 10, 14, 1.8);
    this.cursorLight.position.set(0, 0, 3);
    this.scene.add(this.cursorLight);
  }

  initPhysics() {
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, 0, 0), // Zero gravity — driven by smooth magnetic attractor!
    });
    this.world.broadphase = new CANNON.NaiveBroadphase();
    this.world.defaultContactMaterial.restitution = 0.55;
    this.world.defaultContactMaterial.friction = 0.08;

    // Invisible Kinematic Mouse Physics Collider Sphere
    this.cursorBody = new CANNON.Body({
      mass: 0,
      type: CANNON.Body.KINEMATIC,
      shape: new CANNON.Sphere(1.75),
      position: new CANNON.Vec3(0, 0, 20), // starts out of the way until mouse enters
    });
    this.world.addBody(this.cursorBody);
  }

  /**
   * Iconic Lusion Tactile 3D Sculptural Cluster
   * Mix of matte obsidian, studio porcelain, liquid chrome, electric cobalt, and frosted glass
   */
  createSculpturalCluster() {
    this.clusterGroup = new THREE.Group();
    this.scene.add(this.clusterGroup);

    // Signature Lusion materials
    this.matCobalt = new THREE.MeshPhysicalMaterial({
      color: 0x1a2ffb,
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    this.matObsidian = new THREE.MeshPhysicalMaterial({
      color: 0x11131e,
      roughness: 0.22,
      metalness: 0.35,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });

    this.matPorcelain = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6ff,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });

    this.matChrome = new THREE.MeshStandardMaterial({
      color: 0xdbe4ff,
      roughness: 0.06,
      metalness: 0.96,
    });

    this.matGlass = new THREE.MeshPhysicalMaterial({
      color: 0xa5b4fc,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.72,
      thickness: 1.4,
      ior: 1.45,
      transparent: true,
      opacity: 0.92,
    });

    const materials = [
      this.matCobalt,
      this.matObsidian,
      this.matPorcelain,
      this.matChrome,
      this.matCobalt,
      this.matObsidian,
      this.matGlass,
    ];

    // Sculptural geometries
    const capsuleGeo = new THREE.CapsuleGeometry(0.46, 0.95, 10, 20);
    const sphereGeo = new THREE.SphereGeometry(0.66, 28, 28);
    const torusGeo = new THREE.TorusGeometry(0.56, 0.22, 16, 32);
    const octaGeo = new THREE.OctahedronGeometry(0.72, 0);

    // Helper for iconic Lusion rounded 3D Plus/Cross connector
    const buildCrossMesh = (mat) => {
      const g = new THREE.Group();
      const barGeo = new THREE.CapsuleGeometry(0.24, 0.82, 8, 16);
      const b1 = new THREE.Mesh(barGeo, mat);
      const b2 = new THREE.Mesh(barGeo, mat);
      b2.rotation.z = Math.PI / 2;
      const b3 = new THREE.Mesh(barGeo, mat);
      b3.rotation.x = Math.PI / 2;
      g.add(b1, b2, b3);
      return g;
    };

    const count = 32;
    for (let i = 0; i < count; i++) {
      const mat = materials[i % materials.length];
      const kind = i % 5;
      const scale = 0.68 + Math.random() * 0.56;
      let mesh;
      let radius = 0.65 * scale;

      if (kind === 0) {
        mesh = new THREE.Mesh(capsuleGeo, mat);
        radius = 0.74 * scale;
      } else if (kind === 1) {
        mesh = new THREE.Mesh(sphereGeo, mat);
        radius = 0.66 * scale;
      } else if (kind === 2) {
        mesh = new THREE.Mesh(torusGeo, mat);
        radius = 0.76 * scale;
      } else if (kind === 3) {
        mesh = buildCrossMesh(mat);
        radius = 0.72 * scale;
      } else {
        mesh = new THREE.Mesh(octaGeo, mat);
        radius = 0.68 * scale;
      }

      mesh.scale.setScalar(scale);

      // Distribute cleanly in a 3D spherical cloud
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dist = 2.0 + Math.random() * 4.5;
      const x = Math.sin(phi) * Math.cos(theta) * dist;
      const y = Math.sin(phi) * Math.sin(theta) * dist * 0.78;
      const z = Math.cos(phi) * dist * 0.55;

      mesh.position.set(x, y, z);
      this.clusterGroup.add(mesh);

      const body = new CANNON.Body({
        mass: 1.1 + scale * 0.8,
        shape: new CANNON.Sphere(radius),
        position: new CANNON.Vec3(x, y, z),
        linearDamping: 0.42,
        angularDamping: 0.35,
        allowSleep: false,
      });

      // Gentle initial spin
      body.angularVelocity.set(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8
      );

      // Subtle collision chime for strong mouse knocks
      body.addEventListener('collide', (e) => {
        if (e.body === this.cursorBody && this.sound) {
          const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
          if (v > 3.5) {
            this.sound.playSoftPing(Math.min(v / 16, 1));
          }
        }
      });

      this.world.addBody(body);

      this.bodies.push({
        mesh,
        body,
        orbitAngle: (i / count) * Math.PI * 2,
        orbitRadius: 4.8 + (i % 4) * 1.05,
        orbitY: ((i % 7) - 3) * 0.95,
        isAccent: mat === this.matCobalt,
      });
    }
  }

  /**
   * Custom GLSL Real-Time Iridescent Morphing Sculpture
   * Glides in smoothly during the Manifesto & Evolution section
   */
  createLiquidCore() {
    const geo = new THREE.IcosahedronGeometry(2.35, 36);
    this.liquidUniforms = {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
      uAccent: { value: new THREE.Color('#1a2ffb') },
      uDarkMode: { value: 0 },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: LIQUID_VERTEX_SHADER,
      fragmentShader: LIQUID_FRAGMENT_SHADER,
      uniforms: this.liquidUniforms,
      transparent: true,
    });

    this.liquidCore = new THREE.Mesh(geo, mat);
    this.liquidCore.position.set(3.4, -0.2, -3.5);
    this.liquidCore.scale.setScalar(0.001);
    this.scene.add(this.liquidCore);
  }

  createSubtleDust() {
    const count = 160;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0x1a2ffb,
      size: 0.065,
      transparent: true,
      opacity: 0.45,
    });
    this.dust = new THREE.Points(geo, this.dustMat);
    this.scene.add(this.dust);
  }

  bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  /**
   * Radial shockwave blast when clicking hero or pressing Space
   */
  triggerPulse() {
    const origin = this.cursorBody.position.z < 10 ? this.cursorBody.position : new CANNON.Vec3(0, 0, 0);
    for (const item of this.bodies) {
      const dir = item.body.position.vsub(origin);
      const len = dir.length() || 1;
      dir.scale(1 / len, dir);
      const force = 12 + Math.random() * 8;
      item.body.applyImpulse(dir.scale(force), new CANNON.Vec3(0, 0, 0));
      item.body.angularVelocity.set(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6
      );
    }
    if (this.sound) this.sound.playPulse();
  }

  setAccentColor(hex) {
    this.targetAccent.set(hex || '#1a2ffb');
  }

  setScrollState(progress, velocity) {
    this.scrollProgress = progress;
    this.scrollVelocity = velocity;
    // Smooth dark mode transition when entering Featured Works & Finale (scroll > 0.56)
    this.targetDarkFactor = THREE.MathUtils.smoothstep(progress, 0.52, 0.66);
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.04);
    const elapsed = this.clock.elapsedTime;

    // 1. Project mouse onto Z=0 plane & drive kinematic physics collider
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    this.raycaster.ray.intersectPlane(this.rayPlane, this.mouseWorld);

    const movedDist = this.mouseWorld.distanceTo(this.prevMouseWorld);
    this.mouseSpeed += (movedDist * 12 - this.mouseSpeed) * 0.14;
    this.prevMouseWorld.copy(this.mouseWorld);

    // Smoothly move kinematic cursor collider
    this.cursorBody.position.x += (this.mouseWorld.x - this.cursorBody.position.x) * 0.24;
    this.cursorBody.position.y += (this.mouseWorld.y - this.cursorBody.position.y) * 0.24;
    this.cursorBody.position.z += (0 - this.cursorBody.position.z) * 0.24;

    this.cursorLight.position.set(
      this.cursorBody.position.x,
      this.cursorBody.position.y,
      3.5
    );

    // 2. Smooth background & accent color interpolation
    this.darkFactor += (this.targetDarkFactor - this.darkFactor) * Math.min(dt * 4.5, 1);
    this.currentBgColor.copy(this.lightBgColor).lerp(this.darkBgColor, this.darkFactor);
    this.scene.background = this.currentBgColor;

    this.currentAccent.lerp(this.targetAccent, Math.min(dt * 4.5, 1));
    this.matCobalt.color.copy(this.currentAccent);
    this.accentLight.color.copy(this.currentAccent);
    this.cursorLight.color.copy(this.currentAccent);
    this.dustMat.color.copy(this.currentAccent);

    // Subtle emissive glow in dark mode so obsidian shapes gleam against midnight
    this.matCobalt.emissive.copy(this.currentAccent);
    this.matCobalt.emissiveIntensity = this.darkFactor * 0.35;

    // 3. Scroll-driven magnetic attractor formations!
    // Hero (0..0.2): tight tactile center cluster at (0, 0, 0)
    // Mid (0.2..0.65): wide framing ring around editorial text
    // Finale (0.7..1.0): dramatic re-converged constellation
    const spreadPhase =
      THREE.MathUtils.smoothstep(this.scrollProgress, 0.1, 0.28) *
      (1 - THREE.MathUtils.smoothstep(this.scrollProgress, 0.72, 0.92));

    for (const item of this.bodies) {
      const b = item.body;
      let targetX = 0;
      let targetY = 0;
      let targetZ = 0;

      if (spreadPhase > 0.01) {
        const angle = item.orbitAngle + elapsed * 0.16;
        const r = item.orbitRadius * (0.85 + spreadPhase * 0.55);
        targetX = Math.cos(angle) * r * spreadPhase;
        targetY = (item.orbitY + Math.sin(elapsed * 0.5 + item.orbitAngle) * 0.6) * spreadPhase;
        targetZ = (Math.sin(angle) * 2.5 - 2.2) * spreadPhase;
      }

      // Elastic spring pull toward target attractor
      const pullStrength = spreadPhase > 0.4 ? 5.2 : 9.5;
      const fx = (targetX - b.position.x) * pullStrength;
      const fy = (targetY - b.position.y) * pullStrength;
      const fz = (targetZ - b.position.z) * pullStrength;

      // Subtle gentle buoyancy wave + scroll inertia kick
      const swirlX = -b.position.y * 0.35;
      const swirlY = b.position.x * 0.35 + this.scrollVelocity * 0.08;

      b.applyForce(new CANNON.Vec3(fx + swirlX, fy + swirlY, fz), b.position);
    }

    // Step physics
    this.world.step(1 / 60, dt, 3);

    // Sync meshes
    for (const item of this.bodies) {
      item.mesh.position.copy(item.body.position);
      item.mesh.quaternion.copy(item.body.quaternion);
    }

    // 4. Animate GLSL Iridescent Liquid Core (visible in Manifesto + Ecosystem transition)
    const coreVis =
      THREE.MathUtils.smoothstep(this.scrollProgress, 0.12, 0.26) *
      (1 - THREE.MathUtils.smoothstep(this.scrollProgress, 0.52, 0.66));
    const targetScale = Math.max(0.001, coreVis * 1.15);
    this.liquidCore.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    this.liquidCore.position.x = 3.2 - this.mouseNDC.x * 0.45;
    this.liquidCore.position.y = Math.sin(elapsed * 0.8) * 0.25 - this.mouseNDC.y * 0.35;
    this.liquidCore.rotation.y = elapsed * 0.22 + this.mouseNDC.x * 0.5;
    this.liquidCore.rotation.x = this.mouseNDC.y * 0.35;

    this.liquidUniforms.uTime.value = elapsed;
    this.liquidUniforms.uHover.value = Math.min(this.mouseSpeed * 0.35, 1.0);
    this.liquidUniforms.uVelocity.value = Math.min(Math.abs(this.scrollVelocity) * 0.04, 1.2);
    this.liquidUniforms.uAccent.value.copy(this.currentAccent);
    this.liquidUniforms.uDarkMode.value = this.darkFactor;

    // 5. Camera subtle parallax following mouse
    const targetCamX = this.mouseNDC.x * 0.75;
    const targetCamY = this.mouseNDC.y * 0.55;
    this.camera.position.x += (targetCamX - this.camera.position.x) * 0.05;
    this.camera.position.y += (targetCamY - this.camera.position.y) * 0.05;
    this.camera.lookAt(0, 0, 0);

    // Dust drift
    this.dust.rotation.y = elapsed * 0.02;
    this.dust.rotation.x = this.scrollProgress * 0.6;

    this.renderer.render(this.scene, this.camera);
  }
}
