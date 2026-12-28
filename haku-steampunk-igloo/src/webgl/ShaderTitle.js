import * as THREE from 'three';

const TITLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSteam;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Subtle rising heat-haze vertex ripple
    float wave = sin(uv.x * 9.0 + uTime * 2.2) * cos(uv.y * 6.0 - uTime * 1.6);
    float mouseProx = 1.0 - smoothstep(0.0, 0.45, distance(uv, uMouse * 0.5 + 0.5));
    pos.z += wave * (0.04 + uSteam * 0.18 + mouseProx * 0.16);
    vWave = wave + mouseProx;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const TITLE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uDissolve;
  uniform float uSteam;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vWave;

  // Compact procedural noise for Igloo-inspired steam-dissolve reveal
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Heat-haze UV distortion driven by steam & mouse proximity
    vec2 mUv = uMouse * 0.5 + 0.5;
    float mDist = distance(vUv, mUv);
    float mHeat = 1.0 - smoothstep(0.0, 0.32, mDist);

    vec2 distort = vec2(
      sin(vUv.y * 28.0 + uTime * 3.5) * (0.0022 + uSteam * 0.012 + mHeat * 0.008),
      cos(vUv.x * 22.0 - uTime * 2.8) * (0.0018 + uSteam * 0.01 + mHeat * 0.006)
    );

    vec4 tex = texture2D(uMap, vUv + distort);
    if (tex.a < 0.04) discard;

    // Animated molten-brass metallic sheen sweeping across the text
    float sweep = smoothstep(0.0, 0.25, 1.0 - abs(fract(vUv.x * 0.65 - uTime * 0.14) - 0.5) * 4.2);
    vec3 brassBase = vec3(0.95, 0.84, 0.65);
    vec3 moltenGold = vec3(1.0, 0.68, 0.22);
    vec3 col = mix(tex.rgb * brassBase, moltenGold * 1.45, sweep * 0.55 + mHeat * 0.55);

    // Steam noise dissolve edge (ignites molten amber along dissolve rim!)
    float n = noise(vUv * 12.0 + vec2(0.0, -uTime * 0.35));
    float cutoff = uDissolve * 1.15;
    float mask = smoothstep(cutoff - 0.12, cutoff + 0.06, n);
    float emberRim = smoothstep(cutoff - 0.16, cutoff, n) * (1.0 - mask);
    col += vec3(1.0, 0.52, 0.1) * emberRim * 2.4;

    float alpha = tex.a * (1.0 - smoothstep(0.75, 1.0, uDissolve)) * mix(1.0, mask, smoothstep(0.02, 0.2, uDissolve));
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Creates Igloo.inc-inspired 3D Custom GLSL Shader Typography Plane
 */
export function createShaderTitleMesh() {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');

  const drawTypography = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle top engraved brass divider
    ctx.strokeStyle = 'rgba(232, 168, 72, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(460, 76);
    ctx.lineTo(1140, 76);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8a848';
    ctx.font = '600 28px "JetBrains Mono", monospace';
    ctx.fillText('AETHER CHRONOGRAPH // EST. TAIWAN', 800, 56);

    // Monumental Engraved Serif-Display Title
    ctx.fillStyle = '#fff5e4';
    ctx.font = '800 132px "Cinzel", "Noto Sans TC", serif';
    ctx.shadowColor = 'rgba(255, 148, 36, 0.55)';
    ctx.shadowBlur = 24;
    ctx.fillText('HAKU FOUNDRY', 800, 232);
    ctx.shadowBlur = 0;

    // Traditional Chinese Signature Subtitle (crisp dark foundry shadow so every character pops cleanly)
    ctx.shadowColor = 'rgba(10, 6, 3, 0.96)';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(14, 9, 5, 0.85)';
    ctx.fillStyle = '#fff3de';
    ctx.font = '700 46px "Noto Sans TC", serif';
    ctx.strokeText('曾唯誠 · 白空蒸氣機械生態系', 800, 326);
    ctx.fillText('曾唯誠 · 白空蒸氣機械生態系', 800, 326);

    ctx.fillStyle = '#f5c97b';
    ctx.font = '600 32px "Noto Sans TC", sans-serif';
    ctx.strokeText('「從做得出來，到讓別人接得住」', 800, 396);
    ctx.fillText('「從做得出來，到讓別人接得住」', 800, 396);
    ctx.shadowBlur = 0;

    // Lower brass bracket rule
    ctx.strokeStyle = 'rgba(232, 168, 72, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(560, 444);
    ctx.lineTo(1040, 444);
    ctx.stroke();
  };

  drawTypography();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;

  // Re-draw crisp Cinzel & Noto Sans TC glyphs once web fonts finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawTypography();
      texture.needsUpdate = true;
    });
  }

  const uniforms = {
    uMap: { value: texture },
    uTime: { value: 0 },
    uDissolve: { value: 0 },
    uSteam: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: TITLE_VERT,
    fragmentShader: TITLE_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 3.64, 32, 12), mat);
  mesh.position.set(0, 0.95, 3.8);

  return { mesh, uniforms };
}
