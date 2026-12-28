import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { INTERACTIVE_ZONES } from '../data/portfolioData.js';
import { createBillboardTexture, createWatchDialTexture } from '../utils/textures.js';

export class InteractiveZones {
  constructor(scene, physicsWorld, soundEngine, callbacks) {
    this.scene = scene;
    this.world = physicsWorld;
    this.sound = soundEngine;
    this.callbacks = callbacks || {};

    this.dynamicObjects = []; // { mesh, body, initPos, initQuat, type, knocked }
    this.zoneTriggers = [];   // { zone, padPos, radius, ringMesh, innerMesh, billboardMesh }
    this.clickableMeshes = [];
    this.animatedSculptures = [];
    this.bowlingPins = [];

    this.activeZoneId = null;
    this.visitedZones = new Set();
    this.jumpCooldown = 0;
    this.goalCooldown = 0;
    this.strikeAwarded = false;

    this.createSmashableHakuLetters();
    this.createPortfolioPavilions();
    this.createCyberPlayground();
  }

  /**
   * Giant 3D Solid Compound Physics Letters: H A K U
   * Each letter is a single rigid compound body so it stands crisp and tall,
   * and flies tumbling dramatically when you ram through it!
   */
  createSmashableHakuLetters() {
    const patterns = {
      H: [
        '1001',
        '1001',
        '1111',
        '1001',
        '1001',
      ],
      A: [
        '0110',
        '1001',
        '1111',
        '1001',
        '1001',
      ],
      K: [
        '1001',
        '1010',
        '1100',
        '1010',
        '1001',
      ],
      U: [
        '1001',
        '1001',
        '1001',
        '1001',
        '0110',
      ],
    };

    const letterOrder = ['H', 'A', 'K', 'U'];
    const letterColors = [0x22d3ee, 0x38bdf8, 0xa855f7, 0xf43f8e];
    const blockSize = 0.84;
    const step = 0.84;
    const letterSpacing = 4.5;
    const startX = -((letterOrder.length - 1) * letterSpacing) / 2;
    const baseZ = 0.2;
    const centerY = (5 * step) / 2; // vertical center of 5-row letter

    const geo = new THREE.BoxGeometry(blockSize, blockSize, blockSize * 1.15);
    const edgeGeo = new THREE.EdgesGeometry(geo);
    const halfShape = new CANNON.Box(
      new CANNON.Vec3(blockSize / 2, blockSize / 2, (blockSize * 1.15) / 2)
    );

    letterOrder.forEach((char, lIdx) => {
      const grid = patterns[char];
      const colorHex = letterColors[lIdx];
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0d1530,
        emissive: colorHex,
        emissiveIntensity: 0.9,
        metalness: 0.65,
        roughness: 0.22,
      });
      const lineMat = new THREE.LineBasicMaterial({ color: colorHex });

      const letterCenterX = startX + lIdx * letterSpacing;
      const rows = grid.length;
      const cols = grid[0].length;

      const letterGroup = new THREE.Group();
      letterGroup.position.set(letterCenterX, centerY + 0.02, baseZ);

      const letterBody = new CANNON.Body({
        mass: 16,
        position: new CANNON.Vec3(letterCenterX, centerY + 0.02, baseZ),
        linearDamping: 0.14,
        angularDamping: 0.18,
        allowSleep: true,
        sleepSpeedLimit: 0.2,
        sleepTimeLimit: 0.5,
      });

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] !== '1') continue;
          const localX = (c - (cols - 1) / 2) * step;
          const localY = (rows - 1 - r) * step + blockSize / 2 - centerY;

          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(localX, localY, 0);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.add(new THREE.LineSegments(edgeGeo, lineMat));
          letterGroup.add(mesh);

          letterBody.addShape(halfShape, new CANNON.Vec3(localX, localY, 0));
        }
      }

      this.scene.add(letterGroup);
      this.world.addBody(letterBody);

      this.dynamicObjects.push({
        mesh: letterGroup,
        body: letterBody,
        initPos: new CANNON.Vec3(letterCenterX, centerY + 0.02, baseZ),
        initQuat: new CANNON.Quaternion(),
        type: 'letter',
      });
    });
  }

  /**
   * 16 Interactive Portfolio Billboards, Sculptures & Drive-In Sensor Pads
   */
  createPortfolioPavilions() {
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.82,
      roughness: 0.22,
    });

    INTERACTIVE_ZONES.forEach((zone) => {
      const group = new THREE.Group();
      group.position.set(zone.pos.x, 0, zone.pos.z);
      group.rotation.y = zone.rotY || 0;

      const accent = new THREE.Color(zone.color || '#22d3ee');
      const neonMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 2.0,
      });

      // Twin cyber support posts
      [-2.7, 2.7].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 5.2, 0.26), postMat);
        post.position.set(px, 2.6, 0);
        post.castShadow = true;
        group.add(post);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.1, 0.3), neonMat);
        strip.position.set(px, 2.6, 0);
        group.add(strip);
      });

      // Holographic Billboard Panel
      const tex = createBillboardTexture(zone);
      const faceMat = new THREE.MeshBasicMaterial({ map: tex });
      const backMat = new THREE.MeshStandardMaterial({
        color: 0x070d20,
        metalness: 0.7,
        roughness: 0.35,
      });

      const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.75, 0.24), [
        backMat,
        backMat,
        backMat,
        backMat,
        faceMat,
        faceMat,
      ]);
      boardMesh.position.set(0, 3.85, 0);
      boardMesh.userData = { zoneId: zone.id, zone };
      group.add(boardMesh);
      this.clickableMeshes.push(boardMesh);

      // Static physics collider for billboard base so car can't clip through posts
      const boardBody = new CANNON.Body({
        mass: 0,
        shape: new CANNON.Box(new CANNON.Vec3(3.1, 2.6, 0.35)),
      });
      boardBody.position.set(zone.pos.x, 2.6, zone.pos.z);
      boardBody.quaternion.setFromEuler(0, zone.rotY || 0, 0);
      this.world.addBody(boardBody);

      // Unique Thematic 3D Floating Sculpture atop the pavilion
      const sculpture = this.buildSculpture(zone.sculpture, accent);
      sculpture.position.set(0, 6.75, 0);
      group.add(sculpture);
      this.animatedSculptures.push({
        mesh: sculpture,
        baseY: 6.75,
        phase: Math.random() * Math.PI * 2,
        type: zone.sculpture,
      });

      // Glowing Drive-In Floor Sensor Pad (placed 4.8m in front of the billboard along local +Z)
      const localPadOffset = new THREE.Vector3(0, 0.05, 5.0);
      const worldPadPos = localPadOffset
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), zone.rotY || 0)
        .add(new THREE.Vector3(zone.pos.x, 0, zone.pos.z));

      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(3.2, 3.55, 40),
        new THREE.MeshBasicMaterial({
          color: accent,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.set(0, 0.05, 5.0);
      group.add(outerRing);

      const innerDisc = new THREE.Mesh(
        new THREE.CircleGeometry(3.15, 36),
        new THREE.MeshBasicMaterial({
          color: accent,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
        })
      );
      innerDisc.rotation.x = -Math.PI / 2;
      innerDisc.position.set(0, 0.04, 5.0);
      group.add(innerDisc);

      this.scene.add(group);

      this.zoneTriggers.push({
        zone,
        padPos: worldPadPos,
        radius: 4.15,
        ringMesh: outerRing,
        innerMesh: innerDisc,
        boardMesh,
      });
    });
  }

  buildSculpture(type, accentColor) {
    const g = new THREE.Group();
    const wireMat = new THREE.MeshBasicMaterial({ color: accentColor, wireframe: true });
    const glowMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 1.6,
      metalness: 0.5,
      roughness: 0.25,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.8,
      roughness: 0.2,
    });

    switch (type) {
      case 'watch': {
        // Giant glowing FORMOSA31 neon watch dial with real rotating hands
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 12, 32), glowMat);
        const dial = new THREE.Mesh(
          new THREE.CircleGeometry(1.08, 32),
          new THREE.MeshBasicMaterial({ map: createWatchDialTexture(), side: THREE.DoubleSide })
        );
        const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.04), glowMat);
        hourHand.position.set(0, 0.22, 0.06);
        const minPivot = new THREE.Group();
        const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        minHand.position.set(0, 0.34, 0.08);
        minPivot.add(minHand);
        g.add(bezel, dial, hourHand, minPivot);
        g.userData.minPivot = minPivot;
        break;
      }
      case 'robot': {
        // Stylized Cute Cyber PANDA / MTC Robot Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 1.0), darkMat);
        const earL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), glowMat);
        earL.position.set(-0.65, 0.58, 0);
        const earR = earL.clone();
        earR.position.x = 0.65;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.1), glowMat);
        visor.position.set(0, 0.08, 0.52);
        g.add(head, earL, earR, visor);
        break;
      }
      case 'spool': {
        // 3D Printer Filament Spool for 白空科研 R&D Lab
        const flangeTop = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 24), darkMat);
        flangeTop.position.y = 0.48;
        const flangeBot = flangeTop.clone();
        flangeBot.position.y = -0.48;
        const filament = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.84, 24), glowMat);
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.05, 8, 24), glowMat);
        rimRing.rotation.x = Math.PI / 2;
        rimRing.position.y = 0.48;
        g.add(flangeTop, flangeBot, filament, rimRing);
        g.rotation.z = 0.35;
        break;
      }
      case 'ai_node': {
        const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 0), glowMat);
        const outer = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 1), wireMat);
        g.add(inner, outer);
        break;
      }
      case 'lamp': {
        const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.16, 48, 8), glowMat);
        g.add(knot);
        break;
      }
      case 'shield': {
        const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 0), glowMat);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.05, 8, 28), glowMat);
        g.add(oct, ring);
        break;
      }
      case 'social_ring': {
        const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 10, 28), glowMat);
        const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 10, 24), glowMat);
        r2.rotation.x = Math.PI / 2;
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        g.add(r1, r2, core);
        break;
      }
      case 'cube_stack': {
        for (let i = 0; i < 3; i++) {
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), i === 1 ? glowMat : wireMat);
          c.position.set((i - 1) * 0.55, (i - 1) * 0.32, 0);
          c.rotation.set(0.3 * i, 0.5 * i, 0);
          g.add(c);
        }
        break;
      }
      default: {
        // Core / Prism
        const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), glowMat);
        const cage = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), wireMat);
        g.add(prism, cage);
        break;
      }
    }
    return g;
  }

  /**
   * South-West Cyber Playground:
   * 1. Mega Neon Jump Ramp + Mid-Air Scoring Ring
   * 2. 10-Pin Cyber Bowling Alley + Giant Bowling Ball
   * 3. Energy Crate Pyramid
   * 4. Plasma Soccer Ball + Neon Goalpost
   */
  createCyberPlayground() {
    // --- 1. MEGA NEON JUMP RAMP + AIR HOOP ---
    const rampCenter = new THREE.Vector3(-34, 1.15, 44);
    const rampAngle = -0.26; // tilted upward toward -Z/+Z -> climbing from north (-34, 34) toward south (-34, 52)
    const rampLen = 11.5;
    const rampW = 7.4;
    const rampThick = 0.6;

    const rampMesh = new THREE.Mesh(
      new THREE.BoxGeometry(rampW, rampThick, rampLen),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.75,
        roughness: 0.25,
      })
    );
    rampMesh.position.copy(rampCenter);
    rampMesh.rotation.x = rampAngle;
    rampMesh.receiveShadow = true;
    rampMesh.castShadow = true;

    // Glowing neon side rails & chevrons on ramp
    const rampNeon = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-rampW / 2 + 0.12, rampW / 2 - 0.12].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, rampLen), rampNeon);
      rail.position.set(rx, rampThick / 2 + 0.08, 0);
      rampMesh.add(rail);
    });
    for (let rz = -4; rz <= 4; rz += 2) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(rampW - 1.2, 0.06, 0.28), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      bar.position.set(0, rampThick / 2 + 0.03, rz);
      rampMesh.add(bar);
    }
    this.scene.add(rampMesh);

    const rampBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(rampW / 2, rampThick / 2, rampLen / 2)),
    });
    rampBody.position.set(rampCenter.x, rampCenter.y, rampCenter.z);
    rampBody.quaternion.setFromEuler(rampAngle, 0, 0);
    this.world.addBody(rampBody);

    // Mid-Air Neon Scoring Ring right beyond ramp lip
    this.jumpHoopPos = new THREE.Vector3(-34, 5.2, 54.5);
    this.jumpHoopMesh = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.18, 12, 36),
      new THREE.MeshStandardMaterial({
        color: 0xf43f8e,
        emissive: 0xf43f8e,
        emissiveIntensity: 2.5,
      })
    );
    this.jumpHoopMesh.position.copy(this.jumpHoopPos);
    this.scene.add(this.jumpHoopMesh);

    // --- 2. 10-PIN CYBER BOWLING ALLEY ---
    const pinBaseX = -56;
    const pinBaseZ = 34;
    const pinGeo = new THREE.CylinderGeometry(0.24, 0.42, 2.0, 12);
    const pinStripeGeo = new THREE.CylinderGeometry(0.32, 0.35, 0.28, 12);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.3,
      roughness: 0.25,
    });
    const pinNeonMat = new THREE.MeshBasicMaterial({ color: 0xf43f8e });
    const pinShape = new CANNON.Cylinder(0.24, 0.42, 2.0, 10);

    // 4 rows: 1, 2, 3, 4 pins
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col <= row; col++) {
        const px = pinBaseX + (col - row / 2) * 1.45;
        const pz = pinBaseZ + row * 1.4;
        const py = 1.02;

        const mesh = new THREE.Mesh(pinGeo, pinMat);
        const stripe = new THREE.Mesh(pinStripeGeo, pinNeonMat);
        stripe.position.y = 0.4;
        mesh.add(stripe);
        mesh.castShadow = true;
        mesh.position.set(px, py, pz);
        this.scene.add(mesh);

        const body = new CANNON.Body({
          mass: 2.2,
          shape: pinShape,
          position: new CANNON.Vec3(px, py, pz),
          linearDamping: 0.15,
          angularDamping: 0.2,
          allowSleep: true,
        });
        this.world.addBody(body);

        const obj = {
          mesh,
          body,
          initPos: new CANNON.Vec3(px, py, pz),
          initQuat: new CANNON.Quaternion(),
          type: 'pin',
          knocked: false,
        };
        this.dynamicObjects.push(obj);
        this.bowlingPins.push(obj);
      }
    }

    // Giant Glowing Bowling Ball in front of pins
    const bBallRadius = 1.35;
    const bBallPos = new CANNON.Vec3(pinBaseX, bBallRadius + 0.1, pinBaseZ - 8.5);
    const bBallMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(bBallRadius, 2),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.4,
        metalness: 0.5,
        roughness: 0.2,
      })
    );
    bBallMesh.castShadow = true;
    bBallMesh.position.copy(bBallPos);
    this.scene.add(bBallMesh);

    const bBallBody = new CANNON.Body({
      mass: 28,
      shape: new CANNON.Sphere(bBallRadius),
      position: bBallPos.clone(),
      linearDamping: 0.12,
      angularDamping: 0.15,
    });
    this.world.addBody(bBallBody);
    this.dynamicObjects.push({
      mesh: bBallMesh,
      body: bBallBody,
      initPos: bBallPos.clone(),
      initQuat: new CANNON.Quaternion(),
      type: 'bowling_ball',
    });

    // --- 3. ENERGY CRATE PYRAMID (15 Cubes) ---
    const crateSize = 1.25;
    const crateGeo = new THREE.BoxGeometry(crateSize, crateSize, crateSize);
    const crateEdges = new THREE.EdgesGeometry(crateGeo);
    const crateShape = new CANNON.Box(new CANNON.Vec3(crateSize / 2, crateSize / 2, crateSize / 2));
    const pyrBaseX = -52;
    const pyrBaseZ = 58;

    for (let layer = 0; layer < 5; layer++) {
      const count = 5 - layer;
      const colorHex = layer % 2 === 0 ? 0xa855f7 : 0xf59e0b;
      const cMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        emissive: colorHex,
        emissiveIntensity: 0.65,
        metalness: 0.6,
        roughness: 0.3,
      });
      const eMat = new THREE.LineBasicMaterial({ color: colorHex });

      for (let i = 0; i < count; i++) {
        const cx = pyrBaseX + (i - (count - 1) / 2) * (crateSize + 0.06);
        const cy = layer * (crateSize + 0.02) + crateSize / 2 + 0.02;
        const cz = pyrBaseZ;

        const mesh = new THREE.Mesh(crateGeo, cMat);
        mesh.add(new THREE.LineSegments(crateEdges, eMat));
        mesh.castShadow = true;
        mesh.position.set(cx, cy, cz);
        this.scene.add(mesh);

        const body = new CANNON.Body({
          mass: 2.5,
          shape: crateShape,
          position: new CANNON.Vec3(cx, cy, cz),
          linearDamping: 0.18,
          angularDamping: 0.25,
          allowSleep: true,
        });
        this.world.addBody(body);
        this.dynamicObjects.push({
          mesh,
          body,
          initPos: new CANNON.Vec3(cx, cy, cz),
          initQuat: new CANNON.Quaternion(),
          type: 'crate',
        });
      }
    }

    // --- 4. PLASMA SOCCER BALL & NEON GOALPOST ---
    const goalCenter = new THREE.Vector3(-18, 0, 68);
    this.goalCenter = goalCenter;
    const goalNeon = new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x14b8a6,
      emissiveIntensity: 2.2,
    });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), goalNeon);
    postL.position.set(goalCenter.x - 5.5, 2.6, goalCenter.z);
    const postR = postL.clone();
    postR.position.x = goalCenter.x + 5.5;
    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(11.45, 0.45, 0.45), goalNeon);
    crossbar.position.set(goalCenter.x, 5.2, goalCenter.z);

    // Subtle translucent net backdrop
    const netMat = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const netMesh = new THREE.Mesh(new THREE.BoxGeometry(11, 5.0, 3.2, 10, 5, 3), netMat);
    netMesh.position.set(goalCenter.x, 2.5, goalCenter.z + 1.6);
    this.scene.add(postL, postR, crossbar, netMesh);

    // Goal back-wall physics collider so ball stops inside goal
    const backNetBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(5.6, 2.6, 0.3)),
    });
    backNetBody.position.set(goalCenter.x, 2.6, goalCenter.z + 3.2);
    this.world.addBody(backNetBody);

    // Giant Plasma Soccer Ball
    const sRadius = 1.45;
    const sInit = new CANNON.Vec3(goalCenter.x, sRadius + 0.1, goalCenter.z - 12);
    const sMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(sRadius, 1),
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        emissive: 0x14b8a6,
        emissiveIntensity: 1.5,
        metalness: 0.4,
        roughness: 0.25,
      })
    );
    sMesh.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(sRadius + 0.03, 1),
        new THREE.MeshBasicMaterial({ color: 0x5eead4, wireframe: true })
      )
    );
    sMesh.castShadow = true;
    sMesh.position.copy(sInit);
    this.scene.add(sMesh);

    const sBody = new CANNON.Body({
      mass: 10,
      shape: new CANNON.Sphere(sRadius),
      position: sInit.clone(),
      linearDamping: 0.18,
      angularDamping: 0.2,
    });
    this.world.addBody(sBody);
    this.soccerBall = {
      mesh: sMesh,
      body: sBody,
      initPos: sInit.clone(),
      initQuat: new CANNON.Quaternion(),
      type: 'soccer',
    };
    this.dynamicObjects.push(this.soccerBall);
  }

  resetDynamicObjects() {
    this.strikeAwarded = false;
    this.dynamicObjects.forEach((obj) => {
      obj.body.wakeUp();
      obj.body.position.copy(obj.initPos);
      obj.body.quaternion.copy(obj.initQuat);
      obj.body.velocity.set(0, 0, 0);
      obj.body.angularVelocity.set(0, 0, 0);
      if (obj.type === 'pin') {
        obj.knocked = false;
      }
    });
  }

  update(dt, time, carPos) {
    // 1. Sync physics dynamic objects (HAKU letters, bowling pins, crates, balls)
    for (const obj of this.dynamicObjects) {
      obj.mesh.position.copy(obj.body.position);
      obj.mesh.quaternion.copy(obj.body.quaternion);
    }

    // 2. Animate sculptures & pulse sensor pads
    for (const sc of this.animatedSculptures) {
      sc.mesh.position.y = sc.baseY + Math.sin(time * 2.1 + sc.phase) * 0.24;
      if (sc.type === 'watch' && sc.mesh.userData.minPivot) {
        sc.mesh.userData.minPivot.rotation.z = -time * 1.4;
      } else {
        sc.mesh.rotation.y = time * 0.85 + sc.phase;
      }
    }

    if (this.jumpHoopMesh) {
      this.jumpHoopMesh.rotation.z = time * 1.2;
    }

    // 3. Check Car proximity to Interactive Zone Sensor Pads
    let foundZone = null;
    for (const trig of this.zoneTriggers) {
      const dx = carPos.x - trig.padPos.x;
      const dz = carPos.z - trig.padPos.z;
      const distSq = dx * dx + dz * dz;
      const inside = distSq < trig.radius * trig.radius;

      // Pulse animation
      const pulse = inside ? 1.08 + Math.sin(time * 8) * 0.05 : 1 + Math.sin(time * 2.6) * 0.03;
      trig.ringMesh.scale.setScalar(pulse);
      trig.innerMesh.material.opacity = inside ? 0.34 : 0.12;

      if (inside) {
        foundZone = trig.zone;
      }
    }

    if (foundZone && foundZone.id !== this.activeZoneId) {
      this.activeZoneId = foundZone.id;
      const isNew = !this.visitedZones.has(foundZone.id);
      this.visitedZones.add(foundZone.id);
      if (this.sound) this.sound.playZoneEnter();
      if (this.callbacks.onZoneEnter) {
        this.callbacks.onZoneEnter(foundZone, isNew, this.visitedZones.size, INTERACTIVE_ZONES.length);
      }
    } else if (!foundZone && this.activeZoneId !== null) {
      this.activeZoneId = null;
      if (this.callbacks.onZoneLeave) {
        this.callbacks.onZoneLeave();
      }
    }

    // 4. Check Playground Scoring Events
    // A) Mid-Air Jump Hoop
    if (this.jumpCooldown > 0) this.jumpCooldown -= dt;
    if (this.jumpCooldown <= 0 && this.jumpHoopPos) {
      const dJump = carPos.distanceTo(this.jumpHoopPos);
      if (dJump < 3.8 && carPos.y > 2.4) {
        this.jumpCooldown = 3.0;
        if (this.sound) this.sound.playScoreFanfare();
        if (this.callbacks.onScore) {
          this.callbacks.onScore(250, '⚡ 飛躍霓虹光圈！+250', 'magenta');
        }
      }
    }

    // B) Bowling Pins Knockdown Check
    let knockedCount = 0;
    const up = new THREE.Vector3(0, 1, 0);
    for (const pin of this.bowlingPins) {
      if (!pin.knocked) {
        const pinUp = up.clone().applyQuaternion(pin.mesh.quaternion);
        if (pinUp.y < 0.72 || pin.mesh.position.y < 0.6) {
          pin.knocked = true;
          if (this.callbacks.onScore) {
            this.callbacks.onScore(50, '🎳 擊倒霓虹保齡球瓶！+50', 'amber');
          }
        }
      }
      if (pin.knocked) knockedCount++;
    }
    if (knockedCount === 10 && !this.strikeAwarded) {
      this.strikeAwarded = true;
      if (this.sound) this.sound.playScoreFanfare();
      if (this.callbacks.onScore) {
        this.callbacks.onScore(500, '🏆 PERFECT STRIKE! 全倒獎勵 +500', 'magenta');
      }
    }

    // C) Plasma Soccer Goal Check
    if (this.goalCooldown > 0) this.goalCooldown -= dt;
    if (this.goalCooldown <= 0 && this.soccerBall && this.goalCenter) {
      const bp = this.soccerBall.body.position;
      if (
        Math.abs(bp.x - this.goalCenter.x) < 5.3 &&
        bp.z > this.goalCenter.z - 0.3 &&
        bp.z < this.goalCenter.z + 3.4 &&
        bp.y < 5.2
      ) {
        this.goalCooldown = 3.5;
        if (this.sound) this.sound.playScoreFanfare();
        if (this.callbacks.onScore) {
          this.callbacks.onScore(300, '⚽ GOAL!! 電漿足球射門得分 +300', 'cyan');
        }
        // Respawn soccer ball cleanly after celebration
        setTimeout(() => {
          this.soccerBall.body.wakeUp();
          this.soccerBall.body.position.copy(this.soccerBall.initPos);
          this.soccerBall.body.velocity.set(0, 0, 0);
          this.soccerBall.body.angularVelocity.set(0, 0, 0);
        }, 2000);
      }
    }
  }
}
