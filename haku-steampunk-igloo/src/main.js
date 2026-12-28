import './style.css';
import {
  CHRONO_STAGES,
  FOUNDRY_WORKS,
  STRATA,
  TELEGRAPH_CHANNELS,
  VAULT_CUBES,
} from './data/foundryData.js';
import { SteampunkWorld } from './webgl/SteampunkWorld.js';
import { SteampunkAudio } from './audio/SteampunkAudio.js';

class HakuSteampunkApp {
  constructor() {
    this.canvas = document.getElementById('foundry-canvas');
    this.audio = new SteampunkAudio();
    this.activeStratum = 0;
    this.lastWheel = 0;
    this.psi = 142;

    this.tooltip = document.getElementById('cube-tooltip');
    this.ctNum = document.getElementById('ct-num');
    this.ctTitle = document.getElementById('ct-title');

    this.world = new SteampunkWorld(this.canvas, {
      onCubeHover: (cubeData) => this.handleCubeHover(cubeData),
      onCubeSelect: (cubeData) => this.openBlueprintFromCube(cubeData),
    });

    this.renderUI();
    this.initLoader();
    this.initNavigation();
    this.initModals();
    this.initSteamAndSound();
    this.loop();
  }

  renderUI() {
    // Bottom Stratum Navigation Buttons
    const nav = document.getElementById('stratum-nav');
    STRATA.forEach((s) => {
      const btn = document.createElement('button');
      btn.className = `s-btn ${s.index === 0 ? 'active' : ''}`;
      btn.dataset.stratumBtn = s.index;
      btn.textContent = `${s.code} ${s.en}`;
      btn.addEventListener('click', () => this.goToStratum(s.index));
      nav.appendChild(btn);
    });

    // Stratum 01: 5-Stage Mechanical Chronograph
    const chronoGrid = document.getElementById('chrono-grid');
    CHRONO_STAGES.forEach((st) => {
      const card = document.createElement('div');
      card.className = `chrono-card ${st.active ? 'active' : ''}`;
      card.innerHTML = `
        <div class="ch-top">
          <span class="ch-num">${st.num}</span>
          <span class="ch-state">${st.state}</span>
        </div>
        <h3>${st.title}</h3>
        <span class="ch-en">${st.en}</span>
        <p>${st.desc}</p>
      `;
      chronoGrid.appendChild(card);
    });

    // Stratum 02: Quick-select Vault Dock for the 5 Floating 3D Cubes
    const dock = document.getElementById('vault-dock');
    VAULT_CUBES.forEach((cube) => {
      const btn = document.createElement('button');
      btn.className = 'vault-pill';
      btn.style.setProperty('--pill-accent', cube.accent);
      btn.dataset.cubeBtn = cube.id;
      btn.innerHTML = `<span>${cube.cubeNum} · ${cube.pillar}</span><strong>${cube.title}</strong>`;
      btn.addEventListener('click', () => this.openBlueprintFromCube(cube));
      dock.appendChild(btn);
    });

    // Stratum 03: 6 Foundry Works
    const worksList = document.getElementById('works-list');
    FOUNDRY_WORKS.forEach((w) => {
      const tile = document.createElement('article');
      tile.className = 'work-tile';
      tile.innerHTML = `
        <div class="wt-code">${w.code} // ${w.tags.join(' · ')}</div>
        <h4>${w.title}</h4>
        <div class="wt-zh">${w.zh}</div>
        <p>${w.desc}</p>
      `;
      tile.addEventListener('click', () => {
        this.audio.playBrassClick();
        this.openBlueprint({
          code: `FOUNDRY ARCHIVE // ${w.code}`,
          title: w.title,
          sub: w.zh,
          summary: w.desc,
          specs: [],
          tags: w.tags,
          links: w.links,
        });
      });
      worksList.appendChild(tile);
    });

    // Stratum 03: 7 Telegraph Social & Contact Channels
    const telList = document.getElementById('telegraph-list');
    TELEGRAPH_CHANNELS.forEach((ch) => {
      const a = document.createElement('a');
      a.className = 'wire-row';
      a.href = ch.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.innerHTML = `
        <span class="wire-ch">${ch.ch}</span>
        <span class="wire-lbl">${ch.label}</span>
        <span class="wire-desc">${ch.desc}</span>
        <span class="wire-arr">↗</span>
      `;
      a.addEventListener('pointerenter', () => this.audio.playBrassClick());
      telList.appendChild(a);
    });
  }

  initLoader() {
    const loader = document.getElementById('pressure-loader');
    const psiEl = document.getElementById('loader-psi');
    const fill = document.getElementById('loader-fill');
    let p = 0;

    const tick = () => {
      p += Math.max(5, (142 - p) * 0.22);
      if (p >= 141.2) {
        psiEl.textContent = '142 PSI';
        fill.style.width = '100%';
        setTimeout(() => {
          loader.classList.add('done');
          this.world.triggerSteamVent();
        }, 160);
        return;
      }
      psiEl.textContent = `${String(Math.floor(p)).padStart(3, '0')} PSI`;
      fill.style.width = `${(p / 142) * 100}%`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  initNavigation() {
    this.stratumEls = Array.from(document.querySelectorAll('.stratum'));
    this.badgeEl = document.getElementById('stratum-badge');
    this.altEl = document.getElementById('alt-readout');

    document.getElementById('brand-citadel').addEventListener('click', () => this.goToStratum(0));
    document.getElementById('btn-descend-chrono').addEventListener('click', () => this.goToStratum(1));
    document.getElementById('btn-jump-vault').addEventListener('click', () => this.goToStratum(2));
    document.getElementById('btn-up').addEventListener('click', () =>
      this.goToStratum((this.activeStratum - 1 + STRATA.length) % STRATA.length)
    );
    document.getElementById('btn-down').addEventListener('click', () =>
      this.goToStratum((this.activeStratum + 1) % STRATA.length)
    );

    // Track pointer for 3D cube hover tooltip
    window.addEventListener('pointermove', (e) => {
      this.tooltip.style.left = `${e.clientX}px`;
      this.tooltip.style.top = `${e.clientY}px`;
    });

    // Debounced vertical scroll flight across strata
    window.addEventListener(
      'wheel',
      (e) => {
        if (this.modal.classList.contains('open')) return;
        const now = performance.now();
        if (now - this.lastWheel < 600) return;
        if (Math.abs(e.deltaY) < 18) return;
        this.lastWheel = now;

        if (e.deltaY > 0 && this.activeStratum < STRATA.length - 1) {
          this.goToStratum(this.activeStratum + 1);
        } else if (e.deltaY < 0 && this.activeStratum > 0) {
          this.goToStratum(this.activeStratum - 1);
        }
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        this.closeBlueprint();
        return;
      }
      if (this.modal.classList.contains('open')) return;

      if (e.code === 'ArrowDown') {
        e.preventDefault();
        if (this.activeStratum < STRATA.length - 1) this.goToStratum(this.activeStratum + 1);
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        if (this.activeStratum > 0) this.goToStratum(this.activeStratum - 1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.ventSteam();
      } else if (e.code >= 'Digit1' && e.code <= 'Digit4') {
        this.goToStratum(Number(e.code.replace('Digit', '')) - 1);
      }
    });
  }

  goToStratum(idx) {
    if (idx < 0 || idx >= STRATA.length || idx === this.activeStratum) return;
    this.activeStratum = idx;
    const s = STRATA[idx];

    this.stratumEls.forEach((el, i) => {
      el.classList.remove('active', 'above');
      if (i === idx) {
        el.classList.add('active');
        el.scrollTop = 0;
      } else if (i < idx) {
        el.classList.add('above');
      }
    });

    document.querySelectorAll('[data-stratum-btn]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.stratumBtn) === idx);
    });

    this.badgeEl.textContent = `${s.code} // ${s.en}`;
    this.altEl.textContent = `ALT: ${s.alt}`;
    this.tooltip.classList.add('hidden');
    document.body.style.cursor = 'default';

    this.world.setStratum(idx);
    this.audio.playSteamHiss(0.42);
  }

  handleCubeHover(cubeData) {
    if (cubeData && !this.modal.classList.contains('open')) {
      this.ctNum.textContent = `${cubeData.cubeNum} // ${cubeData.pillar}`;
      this.ctTitle.textContent = cubeData.title;
      this.tooltip.classList.remove('hidden');
      document.body.style.cursor = 'pointer';
      this.audio.playBrassClick();
    } else {
      this.tooltip.classList.add('hidden');
      document.body.style.cursor = 'default';
    }
  }

  initModals() {
    this.modal = document.getElementById('blueprint-modal');
    document.getElementById('bp-close').addEventListener('click', () => this.closeBlueprint());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.closeBlueprint();
    });
  }

  openBlueprintFromCube(cube) {
    this.audio.playBrassClick();
    this.openBlueprint({
      code: `BLUEPRINT // ${cube.cubeNum} · ${cube.en}`,
      title: cube.title,
      sub: cube.tagline,
      summary: cube.summary,
      specs: cube.specs,
      tags: cube.tags,
      links: cube.links,
    });
  }

  openBlueprint(data) {
    document.getElementById('bp-code').textContent = data.code;
    document.getElementById('bp-title').textContent = data.title;
    document.getElementById('bp-sub').textContent = data.sub;
    document.getElementById('bp-summary').textContent = data.summary;

    const specsEl = document.getElementById('bp-specs');
    if (data.specs && data.specs.length) {
      specsEl.style.display = 'grid';
      specsEl.innerHTML = data.specs
        .map((s) => `<div class="bp-spec-row"><span>${s.k}</span><strong>${s.v}</strong></div>`)
        .join('');
    } else {
      specsEl.style.display = 'none';
      specsEl.innerHTML = '';
    }

    document.getElementById('bp-tags').innerHTML = (data.tags || [])
      .map((t) => `<span>#${t}</span>`)
      .join('');

    document.getElementById('bp-links').innerHTML = (data.links || [])
      .map(
        (lnk) =>
          `<a class="bp-link ${lnk.primary ? '' : 'secondary'}" href="${lnk.url}" target="_blank" rel="noopener noreferrer">${lnk.label} ↗</a>`
      )
      .join('');

    this.tooltip.classList.add('hidden');
    this.modal.classList.add('open');
    this.modal.setAttribute('aria-hidden', 'false');
  }

  closeBlueprint() {
    this.modal.classList.remove('open');
    this.modal.setAttribute('aria-hidden', 'true');
  }

  initSteamAndSound() {
    const soundBtn = document.getElementById('btn-sound');
    const soundText = document.getElementById('sound-text');
    soundBtn.addEventListener('click', () => {
      const on = this.audio.toggle();
      soundBtn.classList.toggle('active', on);
      soundText.textContent = on ? 'SOUND: ON' : 'SOUND: OFF';
    });

    document.getElementById('btn-steam').addEventListener('click', () => this.ventSteam());
  }

  ventSteam() {
    this.world.triggerSteamVent();
    this.audio.playSteamHiss(0.95);
    this.psi = 218;
    const btn = document.getElementById('btn-steam');
    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 480);
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    this.world.update();

    // Smoothly settle boiler PSI gauge readout
    this.psi += (142 - this.psi) * 0.04;
    const psiEl = document.getElementById('psi-readout');
    if (psiEl) {
      psiEl.textContent = `BOILER: ${Math.round(this.psi)} PSI`;
    }
  }
}

new HakuSteampunkApp();
