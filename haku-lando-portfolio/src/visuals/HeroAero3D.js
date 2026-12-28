import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Interactive 3D Carbon-Fiber & Acid-Volt Aero Sculpture in Hero
 * Inspired by Lando Norris helmet/aero carbon + neon volt livery aesthetics
 */
export class HeroAero3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 0;
    this.mouseY = 0;
    this.drsEnergy = 0;
    this.clock = new THREE.Clock();

    this.init();
    this.buildAeroSculpture();
    this.bindEvents();
  }

  init() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    this.camera.position.set(0, 0.2, 6.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Lighting: Crisp studio white + signature Acid-Volt neon rim
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(5, 8, 7);
    this.scene.add(key);

    this.voltLight = new THREE.PointLight(0xd2ff00, 26, 18, 1.4);
    this.voltLight.position.set(-3.5, 2.2, 3.5);
    this.scene.add(this.voltLight);

    const backLight = new THREE.PointLight(0xd2ff00, 18, 18, 1.5);
    backLight.position.set(3.5, -2.5, -2.5);
    this.scene.add(backLight);

    this.resize();
  }

  buildAeroSculpture() {
    this.root = new THREE.Group();

    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x11140e,
      metalness: 0.72,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const voltMat = new THREE.MeshStandardMaterial({
      color: 0xd2ff00,
      emissive: 0xd2ff00,
      emissiveIntensity: 1.35,
      metalness: 0.2,
      roughness: 0.18,
    });

    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0xd2ff00,
      metalness: 0.92,
      roughness: 0.06,
      clearcoat: 1.0,
    });

    // Core sculpted aero helmet-inspired carbon shell (sleek faceted torus-knot + visor shell)
    this.core = new THREE.Mesh(new THREE.TorusKnotGeometry(1.18, 0.34, 140, 24, 2, 3), carbonMat);
    this.root.add(this.core);

    // Acid-Volt precision racing telemetry wireframe cage
    this.wireCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.88, 1),
      new THREE.MeshBasicMaterial({
        color: 0xd2ff00,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      })
    );
    this.root.add(this.wireCage);

    // Twin aerodynamic carbon-volt slipstream rings
    this.ringA = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.032, 12, 80), voltMat);
    this.ringA.rotation.x = Math.PI * 0.36;
    this.ringA.rotation.y = 0.25;

    this.ringB = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.018, 10, 80), visorMat);
    this.ringB.rotation.x = -Math.PI * 0.28;
    this.ringB.rotation.z = 0.4;

    this.root.add(this.ringA, this.ringB);

    // Racing number monolith chevrons orbiting
    this.chevrons = new THREE.Group();
    const barGeo = new THREE.BoxGeometry(0.18, 0.045, 0.045);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const b = new THREE.Mesh(barGeo, voltMat);
      b.position.set(Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0);
      b.rotation.z = a;
      this.chevrons.add(b);
    }
    this.chevrons.rotation.x = Math.PI * 0.38;
    this.root.add(this.chevrons);

    this.scene.add(this.root);
  }

  bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(parent.clientWidth, 240);
    const h = Math.max(parent.clientHeight, 240);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setDrs(energy) {
    this.drsEnergy = energy;
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const mult = 1 + this.drsEnergy * 4.2;

    this.core.rotation.y += dt * 0.45 * mult;
    this.core.rotation.x += dt * 0.22 * mult;
    this.wireCage.rotation.y -= dt * 0.2 * mult;
    this.ringA.rotation.z += dt * 0.7 * mult;
    this.ringB.rotation.z -= dt * 0.55 * mult;
    this.chevrons.rotation.z += dt * 0.9 * mult;

    // Smooth tilt toward cursor
    this.root.rotation.y += (this.mouseX * 0.45 - this.root.rotation.y) * 0.08;
    this.root.rotation.x += (-this.mouseY * 0.35 - this.root.rotation.x) * 0.08;
    this.root.position.y = Math.sin(t * 1.5) * 0.12;

    this.voltLight.intensity = 24 + this.drsEnergy * 32;
    this.renderer.render(this.scene, this.camera);
  }
}
