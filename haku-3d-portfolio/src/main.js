import './style.css';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { TELEPORT_POINTS } from './data/portfolioData.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { CyberCity } from './world/CyberCity.js';
import { CyberCar } from './world/Car.js';
import { InteractiveZones } from './world/InteractiveZones.js';
import { HUD } from './ui/HUD.js';

class HakuCyberPortfolio {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.started = false;
    this.cameraMode = 0; // 0: Isometric Follow, 1: Chase Cam, 2: Free Orbit
    this.cameraModeNames = ['等距追隨', '賽車追尾', '自由環繞'];

    this.controls = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      brake: false,
      boost: false,
    };

    this.initRenderer();
    this.initPhysics();
    this.sound = new SoundEngine();

    this.city = new CyberCity(this.scene, this.world);
    this.car = new CyberCar(this.scene, this.world, this.sound);

    this.hud = new HUD({
      onStart: () => {
        this.started = true;
        this.sound.init();
        this.sound.playZoneEnter();
        this.hud.showToast('🚀 引擎啟動！開車撞飛前方 HAKU 巨字吧！', 'cyan');
      },
      onTeleport: (zoneKey) => this.teleportTo(zoneKey),
      onToggleCamera: () => this.toggleCameraMode(),
      onToggleSound: () => this.toggleSound(),
      onResetCar: () => {
        const pos = this.car.chassisMesh.position;
        this.car.reset(pos.x, 1.5, pos.z, 0);
        this.hud.showToast('🔄 車輛已重新歸位', 'cyan');
      },
      onResetWorld: () => {
        this.zones.resetDynamicObjects();
        this.sound.playZoneEnter();
        this.hud.showToast('🧱 HAKU 方塊、保齡球瓶與能量積木已重建！', 'amber');
      },
    });

    this.zones = new InteractiveZones(this.scene, this.world, this.sound, {
      onZoneEnter: (zone, isNew, visitedCount, totalCount) => {
        this.hud.showZoneCard(zone, false);
        this.hud.updateVisited(visitedCount, totalCount);
        if (isNew) {
          this.hud.addScore(100, `✨ 解鎖新地標：${zone.title} (+100)`, 'cyan');
        }
      },
      onZoneLeave: () => {
        this.hud.hideZoneCard(false);
      },
      onScore: (pts, msg, variant) => {
        this.hud.addScore(pts, msg, variant);
      },
    });

    this.initCameraControls();
    this.initInputListeners();
    this.initRaycaster();

    this.clock = new THREE.Clock();
    this.camTarget = new THREE.Vector3(0, 1.2, 10);
    this.animate();
  }

  initRenderer() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.5,
      360
    );
    this.camera.position.set(22, 22, 34);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    // Cyberpunk UnrealBloom Post-Processing
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.52, // strength
      0.42, // radius
      0.82  // threshold (keeps canvas billboard text ultra readable!)
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    window.addEventListener('resize', () => this.onResize());
  }

  initPhysics() {
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -18.5, 0),
    });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    this.world.defaultContactMaterial.friction = 0.25;
    this.world.defaultContactMaterial.restitution = 0.28;
  }

  initCameraControls() {
    this.orbit = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.08;
    this.orbit.maxPolarAngle = Math.PI * 0.46;
    this.orbit.minDistance = 8;
    this.orbit.maxDistance = 85;
    this.orbit.enabled = false;
  }

  initInputListeners() {
    const mapKey = (code, isDown) => {
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          this.controls.forward = isDown;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.controls.backward = isDown;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.controls.left = isDown;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.controls.right = isDown;
          break;
        case 'Space':
          this.controls.brake = isDown;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.controls.boost = isDown;
          break;
      }
    };

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.started) {
        if (e.code === 'Enter' || e.code === 'Space') {
          document.getElementById('start-btn').click();
        }
        return;
      }

      mapKey(e.code, true);

      if (e.repeat) return;
      if (e.code === 'KeyR') {
        const pos = this.car.chassisMesh.position;
        this.car.reset(pos.x, 1.5, pos.z, 0);
        this.hud.showToast('🔄 車輛已歸位', 'cyan');
      } else if (e.code === 'KeyH') {
        this.sound.playHorn();
      } else if (e.code === 'KeyC') {
        this.toggleCameraMode();
      } else if (e.code === 'KeyM') {
        this.toggleSound();
      } else if (e.code === 'Enter') {
        this.hud.openActivePrimaryLink();
      } else if (e.code === 'Escape') {
        this.hud.hideZoneCard(true);
        document.getElementById('help-modal').classList.add('hidden');
      }
    });

    window.addEventListener('keyup', (e) => {
      mapKey(e.code, false);
    });

    // Clear inputs if window loses focus
    window.addEventListener('blur', () => {
      Object.keys(this.controls).forEach((k) => {
        this.controls[k] = false;
      });
    });

    // Mobile / Touch Virtual Buttons
    document.querySelectorAll('.touch-btn').forEach((btn) => {
      const key = btn.dataset.control;
      const setState = (val) => (e) => {
        e.preventDefault();
        this.controls[key] = val;
        btn.classList.toggle('pressed', val);
      };
      btn.addEventListener('pointerdown', setState(true));
      btn.addEventListener('pointerup', setState(false));
      btn.addEventListener('pointerleave', setState(false));
      btn.addEventListener('pointercancel', setState(false));
    });
  }

  initRaycaster() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    this.canvas.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.started) return;
      // Ignore camera drag
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.zones.clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.zone) {
        const zone = hits[0].object.userData.zone;
        this.sound.playZoneEnter();
        this.hud.showZoneCard(zone, true);
      }
    });
  }

  teleportTo(zoneKey) {
    const pt = TELEPORT_POINTS[zoneKey];
    if (!pt) return;
    this.car.reset(pt.pos.x, pt.pos.y, pt.pos.z, pt.yaw);
    this.sound.playZoneEnter();
    this.hud.showToast(`⚡ 已傳送至 ${pt.name}`, 'cyan');
  }

  toggleCameraMode() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    this.orbit.enabled = this.cameraMode === 2;
    this.hud.setCameraLabel(this.cameraModeNames[this.cameraMode]);
    this.hud.showToast(`📷 視角切換：${this.cameraModeNames[this.cameraMode]}`, 'cyan');
  }

  toggleSound() {
    const next = !this.sound.enabled;
    this.sound.setEnabled(next);
    this.hud.setSoundState(next);
  }

  updateCamera(dt, elapsed) {
    const carPos = this.car.chassisMesh.position;

    if (!this.started) {
      // Dramatic cinematic orbit around the Cyberpunk GT & HAKU neon plaza before Start
      const angle = elapsed * 0.22;
      this.camera.position.set(
        Math.sin(angle) * 22,
        11.5 + Math.sin(elapsed * 0.5) * 1.5,
        8 + Math.cos(angle) * 22
      );
      this.camera.lookAt(0, 2.2, 5);
      return;
    }

    // Dynamic FOV punch when Nitro boosting
    const targetFov = this.car.isBoosting ? 56 : 46;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(dt * 6, 1);
      this.camera.updateProjectionMatrix();
    }

    if (this.cameraMode === 0) {
      // Mode 0: Classic Bruno Simon Isometric Follow Camera (with gentle velocity look-ahead)
      const vel = this.car.chassisBody.velocity;
      const desiredTarget = new THREE.Vector3(
        carPos.x + vel.x * 0.22,
        carPos.y + 0.6,
        carPos.z + vel.z * 0.22
      );
      const desiredCamPos = new THREE.Vector3(
        carPos.x + 15.5,
        carPos.y + 18.5,
        carPos.z + 19.5
      );
      this.camera.position.lerp(desiredCamPos, Math.min(dt * 5.2, 1));
      this.camTarget.lerp(desiredTarget, Math.min(dt * 7.5, 1));
      this.camera.lookAt(this.camTarget);
    } else if (this.cameraMode === 1) {
      // Mode 1: Low-angle Cyber Chase Camera right behind car
      const fwd = this.car.getForwardVector();
      const desiredCamPos = new THREE.Vector3(
        carPos.x - fwd.x * 10.5,
        carPos.y + 4.4,
        carPos.z - fwd.z * 10.5
      );
      const desiredTarget = new THREE.Vector3(
        carPos.x + fwd.x * 5.5,
        carPos.y + 1.4,
        carPos.z + fwd.z * 5.5
      );
      this.camera.position.lerp(desiredCamPos, Math.min(dt * 6.5, 1));
      this.camTarget.lerp(desiredTarget, Math.min(dt * 9, 1));
      this.camera.lookAt(this.camTarget);
    } else {
      // Mode 2: Free Orbit Camera centered gently on car
      this.orbit.target.lerp(carPos, Math.min(dt * 5, 1));
      this.orbit.update();
    }
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Fixed physics step
    this.world.step(1 / 60, dt, 3);

    // Update vehicle & world
    this.car.update(dt, this.started ? this.controls : {});
    this.city.update(elapsed);
    this.zones.update(dt, elapsed, this.car.chassisMesh.position);

    // Update camera & HUD
    this.updateCamera(dt, elapsed);
    if (this.started) {
      this.hud.updateTelemetry(this.car, this.zones.visitedZones);
    }

    this.composer.render();
  }
}

new HakuCyberPortfolio();
