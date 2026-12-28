import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import {
  createArchSignTexture,
  createBuildingWindowTexture,
  createCyberGridTexture,
  createFloorTutorialTexture,
} from '../utils/textures.js';

export class CyberCity {
  constructor(scene, physicsWorld) {
    this.scene = scene;
    this.world = physicsWorld;
    this.animatedObjects = [];

    this.setupAtmosphere();
    this.createGroundAndRoads();
    this.createDistrictArchways();
    this.createSkyline();
    this.createHorizonSun();
    this.createAmbientParticles();
    this.createPerimeterMarkers();
  }

  setupAtmosphere() {
    this.scene.background = new THREE.Color(0x050714);
    this.scene.fog = new THREE.FogExp2(0x050714, 0.0062);

    // Cool cyber hemisphere ambient
    const hemi = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.9);
    this.scene.add(hemi);

    // Directional moonlight with soft shadows
    const dirLight = new THREE.DirectionalLight(0xa5b4fc, 1.35);
    dirLight.position.set(38, 65, 32);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 180;
    const d = 75;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0004;
    this.scene.add(dirLight);

    // Accent magenta rim light from opposite side
    const rimLight = new THREE.DirectionalLight(0xf43f8e, 0.55);
    rimLight.position.set(-50, 25, -45);
    this.scene.add(rimLight);
  }

  createGroundAndRoads() {
    // Physics ground box (CANNON.Box is required so SAPBroadphase rayTest hits reliably for RaycastVehicle)
    const groundBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(160, 1, 160)),
      position: new CANNON.Vec3(0, -1, 0),
    });
    this.world.addBody(groundBody);

    // Visual ground plane with glowing cyber grid
    const gridTex = createCyberGridTexture();
    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 260),
      new THREE.MeshStandardMaterial({
        map: gridTex,
        roughness: 0.42,
        metalness: 0.35,
      })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    this.scene.add(groundMesh);

    // Central Hub Neon Ring (wide enough to frame spawn + tutorial + HAKU cleanly)
    const hubRing = new THREE.Mesh(
      new THREE.RingGeometry(19.6, 20.4, 64),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        side: THREE.DoubleSide,
      })
    );
    hubRing.rotation.x = -Math.PI / 2;
    hubRing.position.y = 0.03;
    this.scene.add(hubRing);

    // Glowing diagonal neon roads connecting Hub to all 4 Districts
    const roadConfigs = [
      { angle: -Math.PI * 0.25, color: 0x38bdf8, length: 44 }, // NE Ecosystem
      { angle: Math.PI * 0.25, color: 0xa855f7, length: 44 },  // NW Projects
      { angle: -Math.PI * 0.75, color: 0xf43f8e, length: 42 }, // SE Social
      { angle: Math.PI * 0.75, color: 0xf59e0b, length: 42 },  // SW Playground
    ];

    roadConfigs.forEach(({ angle, color, length }) => {
      const roadGroup = new THREE.Group();
      roadGroup.rotation.y = angle;

      // Dark smooth asphalt lane
      const lane = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, length),
        new THREE.MeshStandardMaterial({
          color: 0x0b1126,
          roughness: 0.3,
          metalness: 0.45,
        })
      );
      lane.rotation.x = -Math.PI / 2;
      lane.position.set(0, 0.02, -(20.4 + length / 2));
      roadGroup.add(lane);

      // Glowing neon lane edges
      const edgeMat = new THREE.MeshBasicMaterial({ color });
      [-3.5, 3.5].forEach((offset) => {
        const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.18, length), edgeMat);
        edge.rotation.x = -Math.PI / 2;
        edge.position.set(offset, 0.035, -(20.4 + length / 2));
        roadGroup.add(edge);
      });

      // Dashed glowing center chevrons
      for (let z = 23; z < 20.4 + length - 2; z += 4.5) {
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(0.24, 1.8),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
        );
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(0, 0.04, -z);
        roadGroup.add(dash);
      }

      this.scene.add(roadGroup);
    });

    // Floor Driving Tutorial Decal (cleanly inside central hub, zero overlap with ring)
    const tutorialTex = createFloorTutorialTexture();
    const tutorialPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(15.2, 7.6),
      new THREE.MeshBasicMaterial({
        map: tutorialTex,
        transparent: true,
        depthWrite: false,
      })
    );
    tutorialPlane.rotation.x = -Math.PI / 2;
    tutorialPlane.position.set(0, 0.045, 8.6);
    this.scene.add(tutorialPlane);
  }

  createDistrictArchways() {
    const arches = [
      {
        title: 'ECOSYSTEM // 五大事業體',
        sub: '白空科研 · DesignJarvis · 微研 · FORMOSA31 · 高科大',
        color: '#38bdf8',
        pos: { x: 19, z: -19 },
        rotY: -Math.PI * 0.25,
      },
      {
        title: 'PROJECTS // 作品展示大道',
        sub: 'Factory Jarvis · Smart Home · PANDA 機器人 · AI 視覺',
        color: '#a855f7',
        pos: { x: -19, z: -19 },
        rotY: Math.PI * 0.25,
      },
      {
        title: 'SOCIAL // 社群與聯絡傳送門',
        sub: 'IG 矩陣 · 62 篇科普 · GitHub · LINE 官方',
        color: '#f43f8e',
        pos: { x: 19, z: 19 },
        rotY: -Math.PI * 0.75,
      },
      {
        title: 'PLAYGROUND // 賽博特技場',
        sub: '飛車跳台 · 霓虹保齡球 · 能量積木 · 電漿足球',
        color: '#f59e0b',
        pos: { x: -19, z: 19 },
        rotY: Math.PI * 0.75,
      },
    ];

    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.8,
      roughness: 0.25,
    });

    arches.forEach((a) => {
      const group = new THREE.Group();
      group.position.set(a.pos.x, 0, a.pos.z);
      group.rotation.y = a.rotY;

      const neonMat = new THREE.MeshStandardMaterial({
        color: a.color,
        emissive: a.color,
        emissiveIntensity: 2.2,
      });

      // Left & Right Pillars (wide enough so car drives effortlessly underneath!)
      [-5.2, 5.2].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 7.6, 0.65), pillarMat);
        pillar.position.set(px, 3.8, 0);
        pillar.castShadow = true;
        group.add(pillar);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 7.4, 0.72), neonMat);
        strip.position.set(px, 3.8, 0);
        group.add(strip);
      });

      // Overhead Neon Sign Box
      const signTex = createArchSignTexture(a.title, a.sub, a.color);
      const signFaceMat = new THREE.MeshBasicMaterial({ map: signTex });
      const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x0b1024, metalness: 0.7, roughness: 0.3 });

      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.35, 0.55), [
        signFrameMat,
        signFrameMat,
        signFrameMat,
        signFrameMat,
        signFaceMat,
        signFaceMat,
      ]);
      signBoard.position.set(0, 7.4, 0);
      group.add(signBoard);

      this.scene.add(group);
    });
  }

  createSkyline() {
    const accents = ['#22d3ee', '#a855f7', '#f43f8e', '#38bdf8', '#f59e0b'];
    const winTextures = accents.map((hex) => createBuildingWindowTexture(hex));

    const buildingCount = 56;
    for (let i = 0; i < buildingCount; i++) {
      const angle = (i / buildingCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
      const radius = 102 + Math.random() * 24;
      const w = 6 + Math.random() * 10;
      const d = 6 + Math.random() * 10;
      const h = 18 + Math.random() * 48;

      const idx = i % winTextures.length;
      const mat = new THREE.MeshStandardMaterial({
        map: winTextures[idx],
        emissiveMap: winTextures[idx],
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.65,
        roughness: 0.5,
        metalness: 0.4,
      });

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(Math.cos(angle) * radius, h / 2 - 0.5, Math.sin(angle) * radius);
      mesh.rotation.y = Math.random() * Math.PI;
      this.scene.add(mesh);

      // Glowing neon roof trim on tall towers
      if (h > 34) {
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.3, 0.45, d + 0.3),
          new THREE.MeshBasicMaterial({ color: accents[idx] })
        );
        trim.position.set(mesh.position.x, h - 0.4, mesh.position.z);
        trim.rotation.y = mesh.rotation.y;
        this.scene.add(trim);
      }
    }
  }

  createHorizonSun() {
    // Iconic Synthwave/Cyberpunk segmented glowing sun on the northern horizon
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(0.45, '#f43f8e');
    grad.addColorStop(1, '#7e22ce');

    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Horizontal synthwave scanline cuts across bottom half
    ctx.globalCompositeOperation = 'destination-out';
    for (let y = 270; y < 500; y += 26) {
      const cutH = 4 + ((y - 270) / 230) * 14;
      ctx.fillRect(0, y, 512, cutH);
    }

    const sunTex = new THREE.CanvasTexture(canvas);
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const sunMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 76),
      new THREE.MeshBasicMaterial({
        map: sunTex,
        transparent: true,
        fog: false,
      })
    );
    sunMesh.position.set(0, 34, -148);
    this.scene.add(sunMesh);
  }

  createAmbientParticles() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [new THREE.Color(0x22d3ee), new THREE.Color(0xf43f8e), new THREE.Color(0xa855f7)];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = 1.5 + Math.random() * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 180;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.dustPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.36,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.dustPoints);
  }

  createPerimeterMarkers() {
    // Glowing perimeter cyber pylons around ±88m boundary
    const pylonGeo = new THREE.BoxGeometry(0.45, 2.4, 0.45);
    const pylonMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const limit = 88;
    for (let p = -limit; p <= limit; p += 16) {
      [
        [p, -limit],
        [p, limit],
        [-limit, p],
        [limit, p],
      ].forEach(([x, z]) => {
        const pylon = new THREE.Mesh(pylonGeo, pylonMat);
        pylon.position.set(x, 1.2, z);
        this.scene.add(pylon);
      });
    }
  }

  update(time) {
    if (this.dustPoints) {
      this.dustPoints.rotation.y = time * 0.015;
    }
  }
}
