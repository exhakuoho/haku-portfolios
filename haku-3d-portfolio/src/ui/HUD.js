import { INTERACTIVE_ZONES, TELEPORT_POINTS } from '../data/portfolioData.js';

export class HUD {
  constructor(actions) {
    this.actions = actions;
    this.score = 0;
    this.currentZoneCard = null;
    this.pinnedByClick = false;

    // Elements
    this.introOverlay = document.getElementById('intro-overlay');
    this.startBtn = document.getElementById('start-btn');
    this.hudRoot = document.getElementById('hud');

    this.speedEl = document.getElementById('speed-value');
    this.nitroPctEl = document.getElementById('nitro-pct');
    this.nitroFillEl = document.getElementById('nitro-bar-fill');
    this.scoreEl = document.getElementById('stat-score');
    this.visitedEl = document.getElementById('stat-visited');
    this.zoneNameEl = document.getElementById('current-zone-name');
    this.coordsEl = document.getElementById('coords-label');
    this.camLabelEl = document.getElementById('cam-mode-label');
    this.soundBtn = document.getElementById('btn-sound');
    this.soundLabelEl = document.getElementById('sound-label');
    this.toastContainer = document.getElementById('toast-container');

    // Zone Card Elements
    this.zoneCard = document.getElementById('zone-card');
    this.zcCategory = document.getElementById('zc-category');
    this.zcTitle = document.getElementById('zc-title');
    this.zcSubtitle = document.getElementById('zc-subtitle');
    this.zcDesc = document.getElementById('zc-desc');
    this.zcTags = document.getElementById('zc-tags');
    this.zcHighlights = document.getElementById('zc-highlights');
    this.zcLinks = document.getElementById('zc-links');

    // Minimap
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    // Help Modal
    this.helpModal = document.getElementById('help-modal');

    this.visitedEl.textContent = `0/${INTERACTIVE_ZONES.length}`;
    this.bindUI();
  }

  bindUI() {
    this.startBtn.addEventListener('click', () => {
      this.introOverlay.classList.add('fade-out');
      this.hudRoot.classList.remove('hidden');
      setTimeout(() => {
        this.introOverlay.classList.add('hidden');
      }, 680);
      if (this.actions.onStart) this.actions.onStart();
    });

    // Quick Teleport buttons
    this.tpButtons = Array.from(document.querySelectorAll('.tp-btn'));
    this.tpButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.zone;
        if (this.actions.onTeleport) this.actions.onTeleport(key);
        this.setActiveTeleport(key);
      });
    });

    document.getElementById('btn-camera').addEventListener('click', () => {
      if (this.actions.onToggleCamera) this.actions.onToggleCamera();
    });

    this.soundBtn.addEventListener('click', () => {
      if (this.actions.onToggleSound) this.actions.onToggleSound();
    });

    document.getElementById('btn-reset-car').addEventListener('click', () => {
      if (this.actions.onResetCar) this.actions.onResetCar();
    });

    document.getElementById('btn-reset-world').addEventListener('click', () => {
      if (this.actions.onResetWorld) this.actions.onResetWorld();
    });

    document.getElementById('btn-help').addEventListener('click', () => {
      this.helpModal.classList.remove('hidden');
    });

    document.getElementById('help-close').addEventListener('click', () => {
      this.helpModal.classList.add('hidden');
    });

    this.helpModal.addEventListener('click', (e) => {
      if (e.target === this.helpModal) this.helpModal.classList.add('hidden');
    });

    document.getElementById('zc-close').addEventListener('click', () => {
      this.hideZoneCard(true);
    });
  }

  setActiveTeleport(zoneKey) {
    this.tpButtons.forEach((b) => {
      b.classList.toggle('active', b.dataset.zone === zoneKey);
    });
  }

  setCameraLabel(label) {
    this.camLabelEl.textContent = label;
  }

  setSoundState(enabled) {
    this.soundBtn.classList.toggle('active', enabled);
    this.soundLabelEl.textContent = enabled ? '音效 ON' : '靜音';
  }

  addScore(points, message, variant = 'cyan') {
    this.score += points;
    this.scoreEl.textContent = this.score;
    if (message) this.showToast(message, variant);
  }

  updateVisited(count, total) {
    this.visitedEl.textContent = `${count}/${total}`;
  }

  showToast(text, variant = 'cyan') {
    const el = document.createElement('div');
    el.className = `toast ${variant}`;
    el.textContent = text;
    this.toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  showZoneCard(zone, pinned = false) {
    this.currentZoneCard = zone;
    this.pinnedByClick = pinned;

    this.zcCategory.textContent = zone.category;
    this.zcCategory.style.borderColor = zone.color || '#22d3ee';
    this.zcCategory.style.color = zone.color || '#67e8f9';
    this.zoneCard.style.borderColor = zone.color || 'rgba(34, 211, 238, 0.6)';

    this.zcTitle.textContent = zone.title;
    this.zcSubtitle.textContent = zone.subtitle;
    this.zcDesc.textContent = zone.description;

    // Tags
    this.zcTags.innerHTML = '';
    (zone.tags || []).forEach((t) => {
      const span = document.createElement('span');
      span.className = 'zc-tag';
      span.textContent = `#${t}`;
      this.zcTags.appendChild(span);
    });

    // Highlights
    if (zone.highlights && zone.highlights.length > 0) {
      this.zcHighlights.classList.remove('hidden');
      this.zcHighlights.style.borderLeftColor = zone.color || '#22d3ee';
      const ul = document.createElement('ul');
      zone.highlights.forEach((h) => {
        const li = document.createElement('li');
        li.textContent = h;
        ul.appendChild(li);
      });
      this.zcHighlights.innerHTML = '';
      this.zcHighlights.appendChild(ul);
    } else {
      this.zcHighlights.classList.add('hidden');
    }

    // Links
    this.zcLinks.innerHTML = '';
    (zone.links || []).forEach((lnk) => {
      const a = document.createElement('a');
      a.className = `zc-link-btn ${lnk.primary ? '' : 'secondary'}`;
      a.href = lnk.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `${lnk.label} ↗`;
      this.zcLinks.appendChild(a);
    });

    this.zoneCard.classList.remove('hidden');
  }

  hideZoneCard(force = false) {
    if (!force && this.pinnedByClick) return;
    this.pinnedByClick = false;
    this.currentZoneCard = null;
    this.zoneCard.classList.add('hidden');
  }

  openActivePrimaryLink() {
    if (!this.currentZoneCard || !this.currentZoneCard.links || !this.currentZoneCard.links.length) return;
    const primary = this.currentZoneCard.links.find((l) => l.primary) || this.currentZoneCard.links[0];
    if (primary && primary.url) {
      window.open(primary.url, '_blank', 'noopener,noreferrer');
    }
  }

  detectDistrict(x, z) {
    const distFromCenter = Math.hypot(x, z);
    if (distFromCenter < 20) return 'hub';
    if (x >= 0 && z < 0) return 'ecosystem';
    if (x < 0 && z < 0) return 'projects';
    if (x >= 0 && z >= 0) return 'social';
    return 'playground';
  }

  updateTelemetry(car, visitedSet) {
    this.speedEl.textContent = car.speedKmh;
    const nitroRound = Math.round(car.nitro);
    this.nitroPctEl.textContent = `${nitroRound}%`;
    this.nitroFillEl.style.width = `${nitroRound}%`;

    const pos = car.chassisMesh.position;
    this.coordsEl.textContent = `${Math.round(pos.x)}, ${Math.round(pos.z)}`;

    const districtKey = this.detectDistrict(pos.x, pos.z);
    const tp = TELEPORT_POINTS[districtKey];
    if (tp) {
      this.zoneNameEl.textContent = tp.name;
      this.setActiveTeleport(districtKey);
    }

    this.drawMinimap(pos, car.getForwardVector(), visitedSet);
  }

  drawMinimap(carPos, forwardVec, visitedSet) {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 0.92; // ±90 world units -> ±82px

    ctx.clearRect(0, 0, w, h);

    // Subtle radar rings
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    ctx.lineWidth = 1;
    [26, 52, 78].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Diagonal neon roads
    ctx.lineWidth = 2.2;
    const roads = [
      { dx: 1, dz: -1, color: 'rgba(56, 189, 248, 0.45)' },
      { dx: -1, dz: -1, color: 'rgba(168, 85, 247, 0.45)' },
      { dx: 1, dz: 1, color: 'rgba(244, 63, 142, 0.45)' },
      { dx: -1, dz: 1, color: 'rgba(245, 158, 11, 0.45)' },
    ];
    roads.forEach((r) => {
      ctx.strokeStyle = r.color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r.dx * 54, cy + r.dz * 54);
      ctx.stroke();
    });

    // Interactive zone dots
    INTERACTIVE_ZONES.forEach((z) => {
      const mx = cx + z.pos.x * scale;
      const my = cy + z.pos.z * scale;
      const visited = visitedSet && visitedSet.has(z.id);

      ctx.beginPath();
      ctx.arc(mx, my, visited ? 3.5 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = z.color || '#22d3ee';
      ctx.fill();

      if (visited) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Playground special marker
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - 34 * scale - 2, cy + 44 * scale - 2, 4, 4);

    // Player Car Heading Arrow
    const px = cx + carPos.x * scale;
    const py = cy + carPos.z * scale;
    const angle = Math.atan2(forwardVec.z, forwardVec.x);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-5, -4.5);
    ctx.lineTo(-2.5, 0);
    ctx.lineTo(-5, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
