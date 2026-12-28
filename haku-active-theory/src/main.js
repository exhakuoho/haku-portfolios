import './style.css';
import {
  ARCHIVE_WORKS,
  CHAPTERS,
  ECOSYSTEM_ENTITIES,
  EVOLUTION_DATA,
  TRANSMISSIONS,
} from './data/activeData.js';
import { ActiveStage } from './webgl/ActiveStage.js';
import { CyberAudio } from './audio/CyberAudio.js';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#ΔΦ';

function scrambleText(el, targetText) {
  if (!el) return;
  const finalStr = targetText || el.dataset.text || el.textContent;
  let frame = 0;
  const totalFrames = 22;

  if (el._scrambleRaf) cancelAnimationFrame(el._scrambleRaf);

  const step = () => {
    frame++;
    const progress = frame / totalFrames;
    const revealed = Math.floor(progress * finalStr.length);
    let out = '';
    for (let i = 0; i < finalStr.length; i++) {
      if (finalStr[i] === ' ') {
        out += ' ';
      } else if (i < revealed) {
        out += finalStr[i];
      } else {
        out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
    }
    el.textContent = out;
    if (frame < totalFrames) {
      el._scrambleRaf = requestAnimationFrame(step);
    } else {
      el.textContent = finalStr;
    }
  };
  el._scrambleRaf = requestAnimationFrame(step);
}

class HakuActiveApp {
  constructor() {
    this.canvas = document.getElementById('active-canvas');
    this.stage = new ActiveStage(this.canvas);
    this.audio = new CyberAudio();

    this.activeChapter = 0;
    this.lastWheelTime = 0;
    this.isWarping = false;

    this.oscCanvas = document.getElementById('osc-canvas');
    this.oscCtx = this.oscCanvas.getContext('2d');
    this.mouseCoordsEl = document.getElementById('mouse-coords');
    this.chapterPillEl = document.getElementById('hud-chapter-code');

    this.renderChaptersUI();
    this.initBootSequence();
    this.initCursor();
    this.initNavigation();
    this.initModals();
    this.initAudioAndWarp();

    this.loop();
  }

  renderChaptersUI() {
    // Side Rail & Bottom Timeline & Index Modal Cards
    const sideRail = document.getElementById('side-rail');
    const timeline = document.getElementById('chapter-timeline');
    const indexCards = document.getElementById('index-cards');

    CHAPTERS.forEach((ch, idx) => {
      // Left rail dot
      const rBtn = document.createElement('button');
      rBtn.className = `rail-dot ${idx === 0 ? 'active' : ''}`;
      rBtn.dataset.chapterIdx = idx;
      rBtn.dataset.cursor = ch.en;
      rBtn.innerHTML = `<i></i><span>${ch.code}</span>`;
      rBtn.addEventListener('click', () => this.goToChapter(idx));
      sideRail.appendChild(rBtn);

      // Bottom timeline button
      const tBtn = document.createElement('button');
      tBtn.className = `tl-btn ${idx === 0 ? 'active' : ''}`;
      tBtn.dataset.chapterIdx = idx;
      tBtn.dataset.cursor = ch.zh;
      tBtn.textContent = `${ch.code} ${ch.en}`;
      tBtn.addEventListener('click', () => this.goToChapter(idx));
      timeline.appendChild(tBtn);

      // Index modal card
      const iCard = document.createElement('button');
      iCard.className = `idx-card ${idx === 0 ? 'active' : ''}`;
      iCard.dataset.chapterIdx = idx;
      iCard.innerHTML = `<span>${ch.code} // ${ch.en}</span><strong>${ch.zh}</strong><small>JUMP NODE →</small>`;
      iCard.addEventListener('click', () => {
        this.setIndexOpen(false);
        this.goToChapter(idx);
      });
      indexCards.appendChild(iCard);
    });

    // Chapter 01: Evolution Matrix
    const evoEl = document.getElementById('evolution-matrix');
    EVOLUTION_DATA.forEach((ev) => {
      const div = document.createElement('div');
      div.className = `evo-node ${ev.active ? 'active' : ''}`;
      div.innerHTML = `
        <div class="evo-head">
          <span class="evo-code">${ev.code}</span>
          <span class="evo-stat">${ev.status}</span>
        </div>
        <h3>${ev.title}</h3>
        <span class="evo-en">${ev.en}</span>
        <p>${ev.detail}</p>
      `;
      div.addEventListener('pointerenter', () => this.audio.playTick());
      evoEl.appendChild(div);
    });

    // Chapter 02: 5 Business Entities
    const ecoEl = document.getElementById('ecosystem-grid');
    ECOSYSTEM_ENTITIES.forEach((ent) => {
      const card = document.createElement('article');
      card.className = 'eco-card';
      card.style.setProperty('--node-accent', ent.accent);
      card.dataset.cursor = 'OPEN DOSSIER';
      card.innerHTML = `
        <div>
          <div class="eco-code">${ent.code}</div>
          <h3>${ent.title}</h3>
          <span class="eco-en">${ent.en}</span>
          <p class="eco-tag">${ent.tagline}</p>
        </div>
        <div class="eco-foot">
          <span>INSPECT NODE</span>
          <span>↗</span>
        </div>
      `;
      card.addEventListener('pointerenter', () => {
        this.stage.setAccent(ent.accent, CHAPTERS[2].secondary);
        this.audio.playTick();
      });
      card.addEventListener('click', () => {
        this.openDossier({
          code: `DOSSIER // ${ent.code} · ${ent.en}`,
          title: ent.title,
          sub: ent.tagline,
          summary: ent.summary,
          specs: ent.specs,
          tags: ent.tags,
          links: ent.links,
          accent: ent.accent,
        });
      });
      ecoEl.appendChild(card);
    });

    // Chapter 03: 6 Archive Works
    const arcEl = document.getElementById('archive-grid');
    ARCHIVE_WORKS.forEach((work) => {
      const card = document.createElement('article');
      card.className = 'arc-card';
      card.style.setProperty('--node-accent', work.accent);
      card.dataset.cursor = 'INSPECT';
      card.innerHTML = `
        <div class="arc-top">
          <span>${work.code} // ${work.category}</span>
          <span>${work.year}</span>
        </div>
        <h3>${work.title}</h3>
        <p class="arc-zh">${work.zh}</p>
        <p class="arc-desc">${work.summary}</p>
        <div class="arc-tags">
          ${work.tags.map((t) => `<span>#${t}</span>`).join('')}
        </div>
      `;
      card.addEventListener('pointerenter', () => {
        this.stage.setAccent(work.accent, CHAPTERS[3].secondary);
        this.audio.playTick();
      });
      card.addEventListener('click', () => {
        this.openDossier({
          code: `ARCHIVE // ${work.code} · ${work.category}`,
          title: work.title,
          sub: work.zh,
          summary: work.summary,
          highlights: work.highlights,
          tags: work.tags,
          links: work.links,
          accent: work.accent,
        });
      });
      arcEl.appendChild(card);
    });

    // Chapter 04: 7 Social & Contact Transmissions
    const txEl = document.getElementById('transmission-list');
    TRANSMISSIONS.forEach((tx) => {
      const a = document.createElement('a');
      a.className = 'tx-row';
      a.href = tx.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.setProperty('--node-accent', tx.accent);
      a.dataset.cursor = 'UPLINK ↗';
      a.innerHTML = `
        <span class="tx-freq">${tx.freq}</span>
        <span class="tx-label">${tx.label}</span>
        <span class="tx-desc">${tx.desc}</span>
        <span class="tx-arrow">↗</span>
      `;
      a.addEventListener('pointerenter', () => {
        this.stage.setAccent(tx.accent, CHAPTERS[4].secondary);
        this.audio.playTick();
      });
      txEl.appendChild(a);
    });
  }

  initBootSequence() {
    const boot = document.getElementById('boot-screen');
    const pctEl = document.getElementById('boot-pct');
    const fillEl = document.getElementById('boot-fill');

    let p = 0;
    const step = () => {
      p += Math.max(5, (100 - p) * 0.24);
      if (p >= 99.3) {
        pctEl.textContent = '100%';
        fillEl.style.width = '100%';
        setTimeout(() => {
          boot.classList.add('done');
          const firstTitle = document.querySelector('.chapter[data-chapter="0"] .scramble-target');
          scrambleText(firstTitle);
        }, 160);
        return;
      }
      pctEl.textContent = `${String(Math.floor(p)).padStart(3, '0')}%`;
      fillEl.style.width = `${p}%`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  initCursor() {
    const ch = document.getElementById('crosshair');
    const tag = document.getElementById('ch-tag');

    window.addEventListener('pointermove', (e) => {
      ch.classList.add('visible');
      ch.style.left = `${e.clientX}px`;
      ch.style.top = `${e.clientY}px`;

      const nx = ((e.clientX / window.innerWidth) * 2 - 1).toFixed(2);
      const ny = (-(e.clientY / window.innerHeight) * 2 + 1).toFixed(2);
      this.mouseCoordsEl.textContent = `X:${nx >= 0 ? '+' : ''}${nx} Y:${ny >= 0 ? '+' : ''}${ny}`;

      const target = e.target.closest('[data-cursor]');
      if (target) {
        tag.textContent = target.dataset.cursor;
        ch.classList.add('active');
      } else {
        ch.classList.remove('active');
      }
    });
  }

  initNavigation() {
    this.chapterEls = Array.from(document.querySelectorAll('.chapter'));

    document.getElementById('brand-home').addEventListener('click', () => this.goToChapter(0));
    document.getElementById('btn-enter-eco').addEventListener('click', () => this.goToChapter(2));
    document.getElementById('btn-origin-works').addEventListener('click', () => this.goToChapter(3));
    document.getElementById('btn-prev').addEventListener('click', () =>
      this.goToChapter((this.activeChapter - 1 + CHAPTERS.length) % CHAPTERS.length)
    );
    document.getElementById('btn-next').addEventListener('click', () =>
      this.goToChapter((this.activeChapter + 1) % CHAPTERS.length)
    );

    // Debounced mouse wheel chapter flight
    window.addEventListener(
      'wheel',
      (e) => {
        if (this.isModalOpen()) return;
        const now = performance.now();
        if (now - this.lastWheelTime < 560) return;
        if (Math.abs(e.deltaY) < 18) return;

        this.lastWheelTime = now;
        if (e.deltaY > 0 && this.activeChapter < CHAPTERS.length - 1) {
          this.goToChapter(this.activeChapter + 1);
        } else if (e.deltaY < 0 && this.activeChapter > 0) {
          this.goToChapter(this.activeChapter - 1);
        }
      },
      { passive: true }
    );

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        this.setIndexOpen(false);
        this.closeDossier();
        return;
      }
      if (this.isModalOpen()) return;

      if (e.code === 'ArrowDown' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (this.activeChapter < CHAPTERS.length - 1) this.goToChapter(this.activeChapter + 1);
      } else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') {
        e.preventDefault();
        if (this.activeChapter > 0) this.goToChapter(this.activeChapter - 1);
      } else if (e.code >= 'Digit1' && e.code <= 'Digit5') {
        this.goToChapter(Number(e.code.replace('Digit', '')) - 1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.setWarpState(true);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        this.setWarpState(false);
      }
    });
  }

  goToChapter(idx) {
    if (idx < 0 || idx >= CHAPTERS.length || idx === this.activeChapter) return;
    const prevIdx = this.activeChapter;
    this.activeChapter = idx;
    const ch = CHAPTERS[idx];

    // Update chapter DOM states
    this.chapterEls.forEach((el, i) => {
      el.classList.remove('active', 'exiting-up');
      if (i === idx) {
        el.classList.add('active');
        el.scrollTop = 0;
        const heading = el.querySelector('.scramble-target');
        scrambleText(heading);
      } else if (i === prevIdx && idx > prevIdx) {
        el.classList.add('exiting-up');
      }
    });

    // Update active accents & nav indicators
    document.documentElement.style.setProperty('--accent', ch.accent);
    this.chapterPillEl.textContent = `SYS.${ch.code} // ${ch.en}`;

    document.querySelectorAll('[data-chapter-idx]').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.chapterIdx) === idx);
    });

    // Trigger GPU particle manifold morph & RGB glitch transition
    this.stage.setChapter(idx, ch.accent, ch.secondary);
    this.audio.playShift();
  }

  initModals() {
    this.indexOverlay = document.getElementById('index-overlay');
    this.indexLabel = document.getElementById('index-label');
    this.dossierModal = document.getElementById('dossier-modal');

    document.getElementById('btn-index').addEventListener('click', () => {
      const open = !this.indexOverlay.classList.contains('open');
      this.setIndexOpen(open);
    });
    document.getElementById('index-close').addEventListener('click', () => this.setIndexOpen(false));
    this.indexOverlay.addEventListener('click', (e) => {
      if (e.target === this.indexOverlay) this.setIndexOpen(false);
    });

    document.getElementById('dos-close').addEventListener('click', () => this.closeDossier());
    this.dossierModal.addEventListener('click', (e) => {
      if (e.target === this.dossierModal) this.closeDossier();
    });
  }

  isModalOpen() {
    return (
      this.indexOverlay.classList.contains('open') ||
      this.dossierModal.classList.contains('open')
    );
  }

  setIndexOpen(open) {
    this.indexOverlay.classList.toggle('open', open);
    this.indexOverlay.setAttribute('aria-hidden', String(!open));
    this.indexLabel.textContent = open ? 'CLOSE' : 'INDEX';
    if (open) this.audio.playShift();
  }

  openDossier(data) {
    const accent = data.accent || '#38bdf8';
    const box = this.dossierModal.querySelector('.dossier-box');
    box.style.borderColor = accent;

    const codeEl = document.getElementById('dos-code');
    codeEl.textContent = data.code;
    codeEl.style.color = accent;

    const titleEl = document.getElementById('dos-title');
    titleEl.textContent = data.title;
    scrambleText(titleEl, data.title);

    document.getElementById('dos-sub').textContent = data.sub || '';
    document.getElementById('dos-summary').textContent = data.summary || '';

    const specsEl = document.getElementById('dos-specs');
    if (data.specs && data.specs.length) {
      specsEl.style.display = 'grid';
      specsEl.innerHTML = data.specs
        .map((s) => `<div class="dos-spec-row"><span>${s.k}</span><strong>${s.v}</strong></div>`)
        .join('');
    } else {
      specsEl.style.display = 'none';
      specsEl.innerHTML = '';
    }

    const hlEl = document.getElementById('dos-highlights');
    if (data.highlights && data.highlights.length) {
      hlEl.style.display = 'block';
      hlEl.style.borderLeftColor = accent;
      hlEl.innerHTML = `<ul>${data.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>`;
    } else {
      hlEl.style.display = 'none';
      hlEl.innerHTML = '';
    }

    document.getElementById('dos-tags').innerHTML = (data.tags || [])
      .map((t) => `<span>#${t}</span>`)
      .join('');

    document.getElementById('dos-links').innerHTML = (data.links || [])
      .map(
        (lnk) =>
          `<a class="dos-link ${lnk.primary ? '' : 'secondary'}" href="${lnk.url}" target="_blank" rel="noopener noreferrer">${lnk.label} ↗</a>`
      )
      .join('');

    this.dossierModal.classList.add('open');
    this.dossierModal.setAttribute('aria-hidden', 'false');
    this.stage.setAccent(accent, null);
    this.audio.playShift();
  }

  closeDossier() {
    this.dossierModal.classList.remove('open');
    this.dossierModal.setAttribute('aria-hidden', 'true');
  }

  initAudioAndWarp() {
    const audioBtn = document.getElementById('btn-audio');
    const audioLabel = document.getElementById('audio-label');
    audioBtn.addEventListener('click', () => {
      const on = this.audio.toggle();
      audioBtn.classList.toggle('active', on);
      audioLabel.textContent = on ? 'AUDIO ON' : 'AUDIO OFF';
    });

    const warpBtn = document.getElementById('btn-warp');
    warpBtn.addEventListener('pointerdown', () => this.setWarpState(true));
    warpBtn.addEventListener('pointerup', () => this.setWarpState(false));
    warpBtn.addEventListener('pointerleave', () => this.setWarpState(false));

    // Holding pointer on empty void background also triggers Hyperspace Warp!
    window.addEventListener('pointerdown', (e) => {
      if (this.isModalOpen()) return;
      if (!e.target.closest('button, a, .eco-card, .arc-card, .evo-node')) {
        this.setWarpState(true);
      }
    });
    window.addEventListener('pointerup', () => this.setWarpState(false));
  }

  setWarpState(active) {
    if (this.isWarping === active) return;
    this.isWarping = active;
    this.stage.setWarp(active);
    this.audio.setWarp(active);
    document.getElementById('btn-warp').classList.toggle('active', active);
    document.getElementById('crosshair').classList.toggle('warping', active);
  }

  drawOscilloscope(time) {
    const ctx = this.oscCtx;
    const w = this.oscCanvas.width;
    const h = this.oscCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#38bdf8';
    ctx.strokeStyle = this.audio.enabled ? accent : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    const wave = this.audio.enabled ? this.audio.getWaveform() : null;
    if (wave) {
      const slice = w / wave.length;
      for (let i = 0; i < wave.length; i++) {
        const v = (wave[i] - 128) / 128;
        const y = h / 2 + v * (h * 0.45) * (this.isWarping ? 2.2 : 1.3);
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * slice, y);
      }
    } else {
      for (let x = 0; x <= w; x += 2) {
        const y = h / 2 + Math.sin(x * 0.25 + time * 4) * (this.isWarping ? 4.5 : 1.2);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    this.stage.update();
    this.drawOscilloscope(performance.now() * 0.001);
  }
}

new HakuActiveApp();
