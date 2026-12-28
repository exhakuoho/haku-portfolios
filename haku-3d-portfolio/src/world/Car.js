import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class CyberCar {
  constructor(scene, physicsWorld, soundEngine) {
    this.scene = scene;
    this.world = physicsWorld;
    this.sound = soundEngine;

    this.nitro = 100;
    this.isBoosting = false;
    this.speedKmh = 0;
    this.currentSteer = 0;
    this.flipTimer = 0;

    // Materials for emissive feedback
    this.brakeMat = new THREE.MeshStandardMaterial({
      color: 0xff1e56,
      emissive: 0xff1e56,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });

    this.flameMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    });

    this.createPhysicsVehicle();
    this.createCarMesh();
    this.createParticles();
  }

  createPhysicsVehicle() {
    const chassisShape = new CANNON.Box(new CANNON.Vec3(1.05, 0.42, 2.25));
    this.chassisBody = new CANNON.Body({
      mass: 240,
      linearDamping: 0.1,
      angularDamping: 0.35,
      allowSleep: false,
    });
    // Slightly offset shape upward so Center of Mass is low (prevents easy rollover!)
    this.chassisBody.addShape(chassisShape, new CANNON.Vec3(0, 0.22, 0));
    this.chassisBody.position.set(0, 1.2, 15.2);

    // Collision audio callback
    this.chassisBody.addEventListener('collide', (e) => {
      const relVel = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (relVel > 2.4 && this.sound) {
        this.sound.playImpact(Math.min(relVel / 18, 1));
      }
    });

    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelOptions = {
      radius: 0.44,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 42,
      suspensionRestLength: 0.36,
      frictionSlip: 3.1,
      dampingRelaxation: 2.8,
      dampingCompression: 4.5,
      maxSuspensionForce: 100000,
      rollInfluence: 0.08,
      axleLocal: new CANNON.Vec3(-1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionTravel: 0.3,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };

    // Front Left (0), Front Right (1), Rear Left (2), Rear Right (3)
    const wheelCoords = [
      [-1.08, 0.08, -1.42],
      [1.08, 0.08, -1.42],
      [-1.12, 0.08, 1.38],
      [1.12, 0.08, 1.38],
    ];

    wheelCoords.forEach(([x, y, z]) => {
      const opts = {
        ...wheelOptions,
        chassisConnectionPointLocal: new CANNON.Vec3(x, y, z),
      };
      this.vehicle.addWheel(opts);
    });

    this.vehicle.addToWorld(this.world);
  }

  createCarMesh() {
    this.chassisMesh = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x10182f,
      metalness: 0.78,
      roughness: 0.24,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x070a14,
      metalness: 0.5,
      roughness: 0.45,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x083344,
      emissiveIntensity: 0.8,
      metalness: 0.92,
      roughness: 0.08,
    });
    const cyanNeonMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 2.2,
    });
    const magentaNeonMat = new THREE.MeshStandardMaterial({
      color: 0xf43f8e,
      emissive: 0xf43f8e,
      emissiveIntensity: 2.0,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 2.8,
    });

    // Main wedge lower chassis
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.48, 4.45), bodyMat);
    lowerBody.position.set(0, 0.25, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    this.chassisMesh.add(lowerBody);

    // Front aerodynamic nose slope
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.26, 1.65), bodyMat);
    hood.position.set(0, 0.48, -1.25);
    hood.rotation.x = 0.14;
    hood.castShadow = true;
    this.chassisMesh.add(hood);

    // Sculpted cockpit cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.52, 1.9), glassMat);
    cabin.position.set(0, 0.72, 0.12);
    cabin.castShadow = true;
    this.chassisMesh.add(cabin);

    // Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 1.35), bodyMat);
    roof.position.set(0, 0.99, 0.2);
    this.chassisMesh.add(roof);

    // Rear engine louvers
    for (let i = 0; i < 4; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.22), darkTrimMat);
      louver.position.set(0, 0.62 - i * 0.04, 1.2 + i * 0.24);
      louver.rotation.x = -0.18;
      this.chassisMesh.add(louver);
    }

    // Rear cyberpunk spoiler wing
    const wingPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.25), darkTrimMat);
    wingPillarL.position.set(-0.78, 0.72, 1.98);
    const wingPillarR = wingPillarL.clone();
    wingPillarR.position.x = 0.78;
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 0.36), bodyMat);
    wingBlade.position.set(0, 0.94, 2.04);
    wingBlade.rotation.x = 0.1;
    const wingEdge = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.05, 0.05), magentaNeonMat);
    wingEdge.position.set(0, 0.96, 2.22);
    this.chassisMesh.add(wingPillarL, wingPillarR, wingBlade, wingEdge);

    // Side neon skirts (underglow strips)
    const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 3.3), cyanNeonMat);
    skirtL.position.set(-1.06, 0.04, 0);
    const skirtR = skirtL.clone();
    skirtR.position.x = 1.06;
    const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 0.12), cyanNeonMat);
    frontSplitter.position.set(0, 0.04, -2.24);
    this.chassisMesh.add(skirtL, skirtR, frontSplitter);

    // Twin cyber headlights
    const hlBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.08), headlightMat);
    hlBar.position.set(0, 0.34, -2.24);
    this.chassisMesh.add(hlBar);

    // Volumetric-style headlight cones on ground
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beamGeo = new THREE.ConeGeometry(2.2, 11, 16, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    const beamL = new THREE.Mesh(beamGeo, beamMat);
    beamL.position.set(-0.65, 0.25, -7.8);
    const beamR = beamL.clone();
    beamR.position.x = 0.65;
    this.chassisMesh.add(beamL, beamR);

    // Full-width cyberpunk tail light bar
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.13, 0.08), this.brakeMat);
    tailBar.position.set(0, 0.42, 2.24);
    this.chassisMesh.add(tailBar);

    // Exhaust pipes + Nitro flame cones
    this.flameL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.2, 8), this.flameMat);
    this.flameL.rotation.x = Math.PI / 2;
    this.flameL.position.set(-0.48, 0.16, 2.75);
    this.flameL.visible = false;

    this.flameR = this.flameL.clone();
    this.flameR.position.x = 0.48;
    this.chassisMesh.add(this.flameL, this.flameR);

    // Neon cyan underglow point light + front spotlight
    this.underglowLight = new THREE.PointLight(0x22d3ee, 5.5, 11, 1.8);
    this.underglowLight.position.set(0, 0.15, 0);
    this.chassisMesh.add(this.underglowLight);

    this.headlightPoint = new THREE.PointLight(0x7dd3fc, 6, 18, 1.6);
    this.headlightPoint.position.set(0, 0.6, -4.5);
    this.chassisMesh.add(this.headlightPoint);

    this.scene.add(this.chassisMesh);

    // 4 Cyber Wheel Meshes
    this.wheelMeshes = [];
    const tireGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x0b0f1c,
      roughness: 0.78,
      metalness: 0.2,
    });
    const rimGeo = new THREE.TorusGeometry(0.28, 0.04, 8, 18);
    rimGeo.rotateY(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.36, 12);
    hubGeo.rotateZ(Math.PI / 2);

    for (let i = 0; i < 4; i++) {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.castShadow = true;
      const rimOut = new THREE.Mesh(rimGeo, cyanNeonMat);
      rimOut.position.x = i % 2 === 0 ? -0.17 : 0.17;
      const hub = new THREE.Mesh(hubGeo, darkTrimMat);
      wheelGroup.add(tire, rimOut, hub);
      this.scene.add(wheelGroup);
      this.wheelMeshes.push(wheelGroup);
    }
  }

  createParticles() {
    this.particles = [];
    const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    for (let i = 0; i < 55; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x22d3ee : 0xf43f8e,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.45,
      });
    }
    this.particleIdx = 0;
  }

  spawnParticle(pos, vel, colorHex, maxLife = 0.4) {
    const p = this.particles[this.particleIdx];
    this.particleIdx = (this.particleIdx + 1) % this.particles.length;
    p.mesh.position.copy(pos);
    p.mesh.material.color.setHex(colorHex);
    p.mesh.material.opacity = 0.95;
    p.mesh.scale.setScalar(1);
    p.mesh.visible = true;
    p.vel.copy(vel);
    p.life = maxLife;
    p.maxLife = maxLife;
  }

  reset(x = 0, y = 1.2, z = 15.2, yaw = 0) {
    this.chassisBody.wakeUp();
    this.chassisBody.position.set(x, y, z);
    this.chassisBody.velocity.set(0, 0, 0);
    this.chassisBody.angularVelocity.set(0, 0, 0);
    this.chassisBody.quaternion.setFromEuler(0, yaw, 0);
    this.nitro = 100;
    this.flipTimer = 0;
  }

  getForwardVector() {
    const forward = new THREE.Vector3(0, 0, -1);
    forward.applyQuaternion(this.chassisMesh.quaternion);
    return forward;
  }

  update(dt, controls) {
    const { forward, backward, left, right, brake, boost } = controls;

    // Never allow the player vehicle chassis to sleep
    this.chassisBody.wakeUp();

    // Calculate current speed
    const v = this.chassisBody.velocity;
    const speedMs = Math.sqrt(v.x * v.x + v.z * v.z);
    this.speedKmh = Math.round(speedMs * 3.6);

    // Steering smoothing (speed-sensitive for crisp high-speed control)
    const maxSteer = speedMs > 18 ? 0.34 : 0.52;
    const targetSteer = (left ? maxSteer : 0) + (right ? -maxSteer : 0);
    this.currentSteer += (targetSteer - this.currentSteer) * Math.min(dt * 11, 1);

    this.vehicle.setSteeringValue(this.currentSteer, 0);
    this.vehicle.setSteeringValue(this.currentSteer, 1);

    // Engine & Nitro Boost
    this.isBoosting = Boolean(boost && this.nitro > 4 && (forward || speedMs > 2));
    if (this.isBoosting) {
      this.nitro = Math.max(0, this.nitro - dt * 34);
    } else {
      this.nitro = Math.min(100, this.nitro + dt * 16);
    }

    const maxSpeedMs = this.isBoosting ? 40 : 28;
    const enginePower = this.isBoosting ? 2400 : 1650;
    const reversePower = 1100;

    // Positive engineForce drives forward toward -Z (North); negative reverses toward +Z
    let engineForce = 0;
    if (forward && speedMs < maxSpeedMs) {
      engineForce = enginePower;
    } else if (backward && speedMs < 16) {
      engineForce = -reversePower;
    }

    // All-Wheel Drive feel (40% front, 95% rear) for ultra responsive Bruno-Simon handling
    this.vehicle.applyEngineForce(engineForce * 0.4, 0);
    this.vehicle.applyEngineForce(engineForce * 0.4, 1);
    this.vehicle.applyEngineForce(engineForce * 0.95, 2);
    this.vehicle.applyEngineForce(engineForce * 0.95, 3);

    // Nitro forward impulse boost
    if (this.isBoosting && speedMs < maxSpeedMs) {
      const fwd = this.getForwardVector();
      this.chassisBody.applyForce(
        new CANNON.Vec3(fwd.x * 3400, 0, fwd.z * 3400),
        this.chassisBody.position
      );
    }

    // Braking & Drifting
    const brakeForce = brake ? 36 : (!forward && !backward && speedMs > 0.3 ? 6 : 0);
    this.vehicle.setBrake(brake ? 14 : brakeForce, 0);
    this.vehicle.setBrake(brake ? 14 : brakeForce, 1);
    this.vehicle.setBrake(brake ? 42 : brakeForce, 2);
    this.vehicle.setBrake(brake ? 42 : brakeForce, 3);

    // Lower rear friction slightly during handbrake drift
    const rearSlip = brake ? 1.35 : 3.1;
    this.vehicle.wheelInfos[2].frictionSlip = rearSlip;
    this.vehicle.wheelInfos[3].frictionSlip = rearSlip;

    // Gentle downforce so car sticks nicely at high speed
    if (speedMs > 8) {
      this.chassisBody.applyForce(
        new CANNON.Vec3(0, -speedMs * 18, 0),
        this.chassisBody.position
      );
    }

    // Soft world boundary keep-in (±88m)
    const p = this.chassisBody.position;
    if (Math.abs(p.x) > 86 || Math.abs(p.z) > 86) {
      p.x = THREE.MathUtils.clamp(p.x, -86, 86);
      p.z = THREE.MathUtils.clamp(p.z, -86, 86);
      this.chassisBody.velocity.scale(-0.35, this.chassisBody.velocity);
    }

    // Auto-upright if car ever flips upside down for > 1.5s
    const upVec = new THREE.Vector3(0, 1, 0).applyQuaternion(this.chassisMesh.quaternion);
    if (upVec.y < 0.25 && speedMs < 2) {
      this.flipTimer += dt;
      if (this.flipTimer > 1.3) {
        const euler = new THREE.Euler().setFromQuaternion(this.chassisMesh.quaternion, 'YXZ');
        this.reset(p.x, p.y + 1.5, p.z, euler.y);
      }
    } else {
      this.flipTimer = 0;
    }

    // Sync Three.js meshes with cannon-es bodies
    this.chassisMesh.position.copy(this.chassisBody.position);
    this.chassisMesh.quaternion.copy(this.chassisBody.quaternion);

    for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
      this.vehicle.updateWheelTransform(i);
      const t = this.vehicle.wheelInfos[i].worldTransform;
      this.wheelMeshes[i].position.copy(t.position);
      this.wheelMeshes[i].quaternion.copy(t.quaternion);
    }

    // Visual lights & nitro flames feedback
    this.brakeMat.emissiveIntensity = brake || backward ? 4.2 : 1.4;
    this.flameL.visible = this.isBoosting;
    this.flameR.visible = this.isBoosting;
    if (this.isBoosting) {
      const flicker = 0.8 + Math.random() * 0.65;
      this.flameL.scale.set(1, flicker, 1);
      this.flameR.scale.set(1, flicker, 1);
      this.underglowLight.color.setHex(0xf43f8e);
      this.underglowLight.intensity = 9;

      // Spawn nitro particles
      const exhaustPos = new THREE.Vector3((Math.random() - 0.5) * 1.1, 0.2, 2.5)
        .applyQuaternion(this.chassisMesh.quaternion)
        .add(this.chassisMesh.position);
      const backVel = this.getForwardVector()
        .multiplyScalar(-7)
        .add(new THREE.Vector3((Math.random() - 0.5) * 2, 0.8 + Math.random(), (Math.random() - 0.5) * 2));
      this.spawnParticle(exhaustPos, backVel, Math.random() > 0.45 ? 0xf43f8e : 0x22d3ee, 0.38);
    } else {
      this.underglowLight.color.setHex(0x22d3ee);
      this.underglowLight.intensity = 5.5;
    }

    // Spawn drift sparks when braking/turning hard at speed
    if ((brake || Math.abs(this.currentSteer) > 0.32) && speedMs > 9) {
      const wheelPos = this.wheelMeshes[Math.random() > 0.5 ? 2 : 3].position.clone();
      wheelPos.y -= 0.3;
      const sparkVel = new THREE.Vector3(
        (Math.random() - 0.5) * 4,
        1.5 + Math.random() * 2.5,
        (Math.random() - 0.5) * 4
      );
      this.spawnParticle(wheelPos, sparkVel, 0x38bdf8, 0.32);
    }

    // Update particles
    for (const part of this.particles) {
      if (part.life > 0) {
        part.life -= dt;
        if (part.life <= 0) {
          part.mesh.visible = false;
        } else {
          part.mesh.position.addScaledVector(part.vel, dt);
          const ratio = part.life / part.maxLife;
          part.mesh.material.opacity = ratio;
          part.mesh.scale.setScalar(ratio * 1.15);
        }
      }
    }

    // Update audio engine
    if (this.sound) {
      this.sound.updateEngine(this.speedKmh, this.isBoosting, brake);
    }
  }
}
