import * as THREE from 'three';

/**
 * Wraps Chinese / English mixed text cleanly for Canvas2D
 */
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Repeatable Cyberpunk Asphalt & Neon Grid texture
 */
export function createCyberGridTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep dark obsidian asphalt
  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, size, size);

  // Subtle surface noise
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const a = Math.random() * 0.05;
    ctx.fillStyle = `rgba(148, 163, 184, ${a})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Minor sub-grid lines
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.11)';
  ctx.lineWidth = 1;
  const step = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Major glowing neon grid border
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);

  // Corner tech crosshairs
  ctx.fillStyle = 'rgba(244, 63, 142, 0.7)';
  ctx.fillRect(0, 0, 10, 3);
  ctx.fillRect(0, 0, 3, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Floor Driving Tutorial Decal (Placed right in front of spawn)
 */
export function createFloorTutorialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 512);

  // Subtle frame
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 464);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#67e8f9';
  ctx.font = '900 44px "Orbitron", "Noto Sans TC", sans-serif';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 18;
  ctx.fillText('HAKU CYBER WORLD // DRIVE TO EXPLORE', 512, 95);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 32px "Noto Sans TC", sans-serif';
  ctx.fillText('▲ 開車撞飛前方 HAKU 巨字 · 駛入發光圓環查看作品與事業體 ▲', 512, 155);

  // Keycap badges
  const drawKey = (x, y, w, h, label, accent = '#22d3ee') => {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(9, 14, 34, 0.72)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 2);
  };

  drawKey(190, 220, 72, 62, 'W');
  drawKey(110, 294, 72, 62, 'A');
  drawKey(190, 294, 72, 62, 'S');
  drawKey(270, 294, 72, 62, 'D');

  drawKey(420, 255, 170, 68, 'SHIFT', '#f43f8e');
  drawKey(635, 255, 190, 68, 'SPACE', '#a855f7');

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 24px "Noto Sans TC", sans-serif';
  ctx.fillText('方向駕駛', 226, 405);
  ctx.fillStyle = '#fda4af';
  ctx.fillText('氮氣加速', 505, 370);
  ctx.fillStyle = '#d8b4fe';
  ctx.fillText('飄移煞車', 730, 370);

  // Directional hints
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 22px "Noto Sans TC", sans-serif';
  ctx.fillText('↖ 西北：作品大道　　|　　↗ 東北：五大事業生態系　　|　　↙ 西南：特技遊樂場　　|　　↘ 東南：社群與聯絡', 512, 456);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-DPI Neon Holographic Billboard for Businesses, Projects & Social Portals
 */
export function createBillboardTexture(zone) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  const accent = zone.color || '#22d3ee';

  // Dark translucent cyber glass backdrop
  const grad = ctx.createLinearGradient(0, 0, 1024, 600);
  grad.addColorStop(0, '#091026');
  grad.addColorStop(1, '#040714');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 600);

  // Subtle scanlines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let y = 0; y < 600; y += 6) {
    ctx.fillRect(0, y, 1024, 2);
  }

  // Top glowing accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1024, 14);

  // Outer glowing border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 28, 988, 554);

  // Corner tech brackets
  ctx.fillStyle = accent;
  ctx.fillRect(18, 28, 50, 10);
  ctx.fillRect(956, 28, 50, 10);
  ctx.fillRect(18, 572, 50, 10);
  ctx.fillRect(956, 572, 50, 10);

  // Category Pill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.roundRect(54, 62, 540, 48, 24);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 24px "JetBrains Mono", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(zone.category, 78, 94);

  // Main Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Noto Sans TC", sans-serif';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 16;
  const titleLines = wrapText(ctx, zone.title, 900);
  let yCursor = 178;
  titleLines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, 56, yCursor);
    yCursor += 66;
  });
  ctx.shadowBlur = 0;

  // Subtitle
  ctx.fillStyle = '#93c5fd';
  ctx.font = '700 28px "Noto Sans TC", sans-serif';
  ctx.fillText(zone.subtitle, 56, yCursor + 6);

  // Divider line
  yCursor += 36;
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(56, yCursor, 912, 2);
  ctx.globalAlpha = 1;

  // Bullet short lines
  yCursor += 46;
  ctx.font = '500 27px "Noto Sans TC", sans-serif';
  (zone.shortLines || []).slice(0, 3).forEach((line) => {
    ctx.fillStyle = accent;
    ctx.fillText('▸', 56, yCursor);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(line, 92, yCursor);
    yCursor += 48;
  });

  // Bottom call to action strip
  ctx.fillStyle = 'rgba(34, 211, 238, 0.12)';
  ctx.fillRect(54, 502, 916, 54);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ 開進前方發光感應區 · 或點擊看板展開詳細介紹與連結 ⚡', 512, 537);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Overhead District Neon Archway Sign
 */
export function createArchSignTexture(title, subtitle, accent = '#22d3ee') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060a1c';
  ctx.fillRect(0, 0, 1024, 220);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 1004, 200);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Orbitron", "Noto Sans TC", sans-serif';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 22;
  ctx.fillText(title, 512, 108);

  ctx.shadowBlur = 0;
  ctx.fillStyle = accent;
  ctx.font = '700 32px "JetBrains Mono", "Noto Sans TC", sans-serif';
  ctx.fillText(subtitle, 512, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Cyber Skyscraper Window Texture
 */
export function createBuildingWindowTexture(accentHex = '#22d3ee') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 6;
  const rows = 18;
  const padX = 12;
  const padY = 10;
  const cellW = (256 - padX * 2) / cols;
  const cellH = (512 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    const litRow = Math.random() > 0.28;
    for (let c = 0; c < cols; c++) {
      if (litRow && Math.random() > 0.45) {
        const pick = Math.random();
        ctx.fillStyle =
          pick > 0.82
            ? '#f43f8e'
            : pick > 0.5
              ? accentHex
              : 'rgba(148, 197, 255, 0.72)';
        ctx.fillRect(
          padX + c * cellW + 5,
          padY + r * cellH + 5,
          cellW - 10,
          cellH - 12
        );
      } else {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.45)';
        ctx.fillRect(
          padX + c * cellW + 5,
          padY + r * cellH + 5,
          cellW - 10,
          cellH - 12
        );
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing Neon Watch Dial Texture for FORMOSA31 Sculpture
 */
export function createWatchDialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090e22';
  ctx.fillRect(0, 0, 512, 512);

  // Outer circle
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 178 : 196;
    const outer = 218;
    ctx.strokeStyle = i % 3 === 0 ? '#fcd34d' : 'rgba(245, 158, 11, 0.7)';
    ctx.lineWidth = i % 3 === 0 ? 8 : 4;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(angle) * inner, 256 + Math.sin(angle) * inner);
    ctx.lineTo(256 + Math.cos(angle) * outer, 256 + Math.sin(angle) * outer);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fcd34d';
  ctx.font = '900 34px "Orbitron", sans-serif';
  ctx.fillText('FORMOSA31', 256, 175);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px "Noto Sans TC", sans-serif';
  ctx.fillText('唯誠鐘錶', 256, 360);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
