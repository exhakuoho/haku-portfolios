import './style.css';
import {
  BUSINESS_ENTITIES,
  EVOLUTION_LAPS,
  PORTFOLIO_WORKS,
  SOCIAL_CHANNELS,
} from './data/portfolioData.js';
import { SpeedContourStage } from './visuals/SpeedContourStage.js';
import { HeroAero3D } from './visuals/HeroAero3D.js';
import { RaceAudio } from './audio/RaceAudio.js';

/**
 * Generates sharp F1 telemetry graphic artwork for each Portfolio Work poster card
 */
function buildPosterSvg(motif, accent) {
  const c = accent || '#d2ff00';
  const gridLines = `
    <defs>
      <pattern id="g-${motif}" width="28" height="28" patternUnits="userSpaceOnUse">
        <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(243,244,238,0.08)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="600" height="260" fill="#0b0d09"/>
    <rect width="600" height="260" fill="url(#g-${motif})"/>
  `;

  let art = '';
  switch (motif) {
    case 'rings':
      art = `
        <circle cx="240" cy="130" r="95" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="14 8"/>
        <circle cx="240" cy="130" r="62" fill="none" stroke="#f3f4ee" stroke-width="1.5" opacity="0.5"/>
        <circle cx="240" cy="130" r="26" fill="${c}" opacity="0.22"/>
        <line x1="110" y1="130" x2="370" y2="130" stroke="${c}" stroke-width="1" opacity="0.5"/>
        <line x1="240" y1="20" x2="240" y2="240" stroke="${c}" stroke-width="1" opacity="0.5"/>
      `;
      break;
    case 'radar':
      art = `
        <polygon points="220,30 330,90 330,190 220,240 110,190 110,90" fill="none" stroke="${c}" stroke-width="2"/>
        <polygon points="220,66 296,108 296,172 220,208 144,172 144,108" fill="${c}" fill-opacity="0.1" stroke="#f3f4ee" stroke-width="1"/>
        <line x1="220" y1="135" x2="330" y2="75" stroke="${c}" stroke-width="3"/>
      `;
      break;
    case 'spiral':
      art = `
        <ellipse cx="235" cy="130" rx="145" ry="52" transform="rotate(-18 235 130)" fill="none" stroke="${c}" stroke-width="2.5"/>
        <ellipse cx="235" cy="130" rx="108" ry="38" transform="rotate(14 235 130)" fill="none" stroke="#f3f4ee" stroke-width="1.5" opacity="0.65"/>
        <ellipse cx="235" cy="130" rx="68" ry="24" transform="rotate(-8 235 130)" fill="${c}" fill-opacity="0.16" stroke="${c}" stroke-width="1.5"/>
      `;
      break;
    case 'matrix':
      art = `
        <g stroke="${c}" stroke-width="1.5" fill="none">
          <rect x="85" y="45" width="90" height="90"/>
          <rect x="155" y="85" width="120" height="120" fill="${c}" fill-opacity="0.12"/>
          <rect x="255" y="55" width="85" height="85" stroke="#f3f4ee" opacity="0.6"/>
          <path d="M 40 210 L 155 145 L 275 145 L 390 70" stroke-width="2.5"/>
        </g>
      `;
      break;
    case 'waves':
      art = `
        <path d="M0,150 Q90,50 180,150 T360,150 T540,150" fill="none" stroke="${c}" stroke-width="3"/>
        <path d="M0,180 Q90,80 180,180 T360,180 T540,180" fill="none" stroke="#f3f4ee" stroke-width="1.5" opacity="0.45"/>
        <path d="M0,120 Q90,20 180,120 T360,120 T540,120" fill="none" stroke="${c}" stroke-width="1.2" opacity="0.55"/>
      `;
      break;
    default:
      art = `
        <path d="M 35 215 L 155 75 L 275 165 L 405 45 L 540 120" fill="none" stroke="${c}" stroke-width="3.5"/>
        <circle cx="155" cy="75" r="7" fill="${c}"/>
        <circle cx="275" cy="165" r="7" fill="#fff"/>
        <circle cx="405" cy="45" r="9" fill="${c}"/>
        <rect x="65" y="42" width="150" height="44" fill="${c}" fill-opacity="0.12" stroke="${c}" stroke-width="1"/>
      `;
      break;
  }

  return `<svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice">${gridLines}${art}</svg>`;
}

class HakuLandoApp {
  constructor() {
    this.audio = new RaceAudio();
    this.contour = new SpeedContourStage(document.getElementById('contour-canvas'));
    this.aero3d = new HeroAero3D(document.getElementById('aero-canvas'));

    this.activeFilter = 'all';
    this.drsEnergy = 0;
    this.lastScrollY = window.scrollY;
    this.scrollVelocity = 0;

    this.headerEl = document.getElementById('site-header');
    this.speedEl = document.getElementById('telem-speed');
    this.sectorEl = document.getElementById('telem-sector');
    this.worksGrid = document.getElementById('works-grid');
    this.speedWipeEl = document.getElementById('speed-wipe');

    this.renderPortfolio('all');
    this.renderEcosystemAndLaps();
    this.renderSocialChannels();

    this.runF1LightsPreloader();
    this.initFilters();
    this.initMenuAndModal();
    this.initDrsAndAudio();

    this.loop();
  }

  /**
   * Iconic F1 5-Red-Lights-Out Starting Grid Sequence
   */
  runF1LightsPreloader() {
    const preloader = document.getElementById('f1-preloader');
    const lights = Array.from(document.querySelectorAll('.f1-light'));
    const status = document.getElementById('gantry-status');

    lights.forEach((light, idx) => {
      setTimeout(() => {
        light.classList.add('red');
        status.textContent = `GRID 0${idx + 1} / 05`;
      }, 110 * (idx + 1));
    });

    setTimeout(() => {
      lights.forEach((l) => {
        l.classList.remove('red');
        l.classList.add('go');
      });
      status.textContent = 'LIGHTS OUT!';
    }, 760);

    setTimeout(() => {
      preloader.classList.add('lights-out');
      this.drsEnergy = 0.85;
    }, 1020);
  }

  /**
   * High-Speed Diagonal Acid-Volt Curtain Wipe Transition
   */
  runSpeedWipe(onMidpoint) {
    this.audio.playWipe();
    this.speedWipeEl.classList.remove('out');
    this.speedWipeEl.classList.add('in');
    setTimeout(() => {
      if (onMidpoint) onMidpoint();
      this.speedWipeEl.classList.remove('in');
      this.speedWipeEl.classList.add('out');
      setTimeout(() => {
        this.speedWipeEl.classList.remove('out');
      }, 420);
    }, 240);
  }

  renderPortfolio(filterKey) {
    this.worksGrid.innerHTML = '';
    const items =
      filterKey === 'all'
        ? PORTFOLIO_WORKS
        : PORTFOLIO_WORKS.filter((w) => w.filter === filterKey);

    items.forEach((work) => {
      const card = document.createElement('article');
      card.className = 'work-poster';
      card.style.setProperty('--card-accent', work.accent);
      card.innerHTML = `
        <div class="wp-art">
          ${buildPosterSvg(work.motif, work.accent)}
          <span class="wp-year">${work.year}</span>
          <span class="wp-num">${work.num}</span>
        </div>
        <div class="wp-body">
          <div class="wp-cat">${work.category}</div>
          <h3 class="wp-title">${work.title}</h3>
          <p class="wp-zh">${work.zhTitle}</p>
          <p class="wp-tag">${work.tagline}</p>
          <div class="wp-foot">
            <span>OPEN TELEMETRY SHEET</span>
            <span>↗</span>
          </div>
        </div>
      `;

      card.addEventListener('pointerenter', () => this.audio.playRadioBlip());
      card.addEventListener('click', () => {
        this.runSpeedWipe(() => this.openCaseSheet(work));
      });
      this.worksGrid.appendChild(card);
    });
  }

  renderEcosystemAndLaps() {
    const ecoGrid = document.getElementById('ecosystem-grid');
    BUSINESS_ENTITIES.forEach((biz) => {
      const card = document.createElement('article');
      card.className = 'team-card';
      card.innerHTML = `
        <div>
          <span class="tc-code">${biz.code} · ${biz.pillar}</span>
          <h3>${biz.name}</h3>
          <span class="tc-en">${biz.en}</span>
          <p class="tc-desc">${biz.desc}</p>
        </div>
        <div class="tc-links">
          ${biz.links
            .map(
              (l) =>
                `<a class="tc-link ${l.primary ? '' : 'sec'}" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label} ↗</a>`
            )
            .join('')}
        </div>
      `;
      ecoGrid.appendChild(card);
    });

    const lapsGrid = document.getElementById('laps-grid');
    EVOLUTION_LAPS.forEach((lp) => {
      const card = document.createElement('div');
      card.className = `lap-card ${lp.active ? 'active' : ''}`;
      card.innerHTML = `
        <span class="lap-tag">${lp.lap}</span>
        <h4>${lp.role}</h4>
        <span class="lap-en">${lp.en}</span>
        <p>${lp.detail}</p>
      `;
      lapsGrid.appendChild(card);
    });
  }

  renderSocialChannels() {
    const grid = document.getElementById('social-grid');
    SOCIAL_CHANNELS.forEach((s) => {
      const a = document.createElement('a');
      a.className = 'social-row';
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.innerHTML = `
        <span class="sr-code">${s.code}</span>
        <span class="sr-plat">${s.platform}</span>
        <span class="sr-handle">${s.handle}</span>
        <span class="sr-desc">${s.desc}</span>
        <span class="sr-arr">↗</span>
      `;
      a.addEventListener('pointerenter', () => this.audio.playRadioBlip());
      grid.appendChild(a);
    });
  }

  initFilters() {
    const btns = Array.from(document.querySelectorAll('.filter-btn'));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.filter;
        if (key === this.activeFilter) return;
        this.activeFilter = key;
        btns.forEach((b) => b.classList.toggle('active', b === btn));
        this.audio.playRadioBlip();
        this.renderPortfolio(key);
      });
    });
  }

  initMenuAndModal() {
    this.menuOverlay = document.getElementById('menu-overlay');
    this.menuTxt = document.getElementById('menu-txt');
    const menuBtn = document.getElementById('btn-menu');

    menuBtn.addEventListener('click', () => {
      const open = !this.menuOverlay.classList.contains('open');
      this.setMenuOpen(open);
    });

    this.menuOverlay.querySelectorAll('.mega-nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        e.preventDefault();
        this.setMenuOpen(false);
        this.runSpeedWipe(() => {
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      });
    });

    // Case Telemetry Modal
    this.caseModal = document.getElementById('case-modal');
    document.getElementById('cs-close').addEventListener('click', () => this.closeCaseSheet());
    document.getElementById('case-backdrop').addEventListener('click', () => this.closeCaseSheet());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        this.setMenuOpen(false);
        this.closeCaseSheet();
      } else if (
        e.code === 'Space' &&
        !this.menuOverlay.classList.contains('open') &&
        !this.caseModal.classList.contains('open') &&
        e.target === document.body
      ) {
        e.preventDefault();
        this.engageDrs();
      }
    });
  }

  setMenuOpen(open) {
    this.menuOverlay.classList.toggle('open', open);
    this.menuOverlay.setAttribute('aria-hidden', String(!open));
    this.menuTxt.textContent = open ? 'CLOSE' : 'MENU';
    document.body.classList.toggle('modal-open', open);
    if (open) this.audio.playRadioBlip();
  }

  openCaseSheet(work) {
    document.getElementById('cs-cat').textContent = `${work.num} // ${work.category} · ${work.year}`;
    document.getElementById('cs-num').textContent = work.num;
    document.getElementById('cs-title').textContent = work.title;
    document.getElementById('cs-zh').textContent = work.zhTitle;
    document.getElementById('cs-summary').textContent = work.summary;

    document.getElementById('cs-specs').innerHTML = work.specs
      .map((s) => `<div class="cs-spec-row"><span>${s.k}</span><strong>${s.v}</strong></div>`)
      .join('');

    document.getElementById('cs-tags').innerHTML = work.tags
      .map((t) => `<span>#${t}</span>`)
      .join('');

    document.getElementById('cs-links').innerHTML = work.links
      .map(
        (l) =>
          `<a class="cs-link ${l.primary ? '' : 'secondary'}" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label} ↗</a>`
      )
      .join('');

    this.caseModal.classList.add('open');
    this.caseModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  closeCaseSheet() {
    this.caseModal.classList.remove('open');
    this.caseModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  initDrsAndAudio() {
    const soundBtn = document.getElementById('btn-sound');
    const soundLbl = document.getElementById('sound-label');
    soundBtn.addEventListener('click', () => {
      const on = this.audio.toggle();
      soundBtn.classList.toggle('active', on);
      soundLbl.textContent = on ? 'RADIO ON' : 'RADIO OFF';
    });

    document.getElementById('btn-drs').addEventListener('click', () => this.engageDrs());
    document.getElementById('btn-hero-drs').addEventListener('click', () => this.engageDrs());
  }

  engageDrs() {
    this.drsEnergy = 1.0;
    this.audio.playDrsSurge();
    const btn = document.getElementById('btn-drs');
    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 650);
  }

  updateScrollTelemetry() {
    const curY = window.scrollY;
    const rawVel = curY - this.lastScrollY;
    this.lastScrollY = curY;
    this.scrollVelocity += (rawVel - this.scrollVelocity) * 0.16;

    // Live F1 speed telemetry (286 baseline -> up to 356 KM/H on DRS or fast scroll!)
    const kmh = Math.min(
      358,
      Math.round(284 + Math.min(Math.abs(this.scrollVelocity) * 1.4, 42) + this.drsEnergy * 64)
    );
    this.speedEl.textContent = `${kmh} KM/H`;

    // Detect active section & contrast flip for chalk-white Ecosystem section
    const ecoEl = document.getElementById('ecosystem');
    const ecoRect = ecoEl.getBoundingClientRect();
    const onLight = ecoRect.top <= 76 && ecoRect.bottom >= 76;
    this.headerEl.classList.toggle('on-light', onLight);

    const sections = document.querySelectorAll('section[data-sector]');
    let currentSector = 'SECTOR 01 · GRID';
    sections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= window.innerHeight * 0.45) {
        currentSector = sec.dataset.sector;
      }
    });
    this.sectorEl.textContent = currentSector;

    // Subtle high-speed kinetic skew on portfolio grid while scrolling fast
    const skew = Math.max(-2.2, Math.min(2.2, this.scrollVelocity * 0.045));
    this.worksGrid.style.transform = `skewY(${skew.toFixed(2)}deg)`;

    return onLight;
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    const t = performance.now() * 0.001;
    this.drsEnergy *= 0.96;

    const onLight = this.updateScrollTelemetry();
    this.contour.setState(this.scrollVelocity, this.drsEnergy, onLight);
    this.contour.draw(t);

    this.aero3d.setDrs(this.drsEnergy);
    this.aero3d.update();
  }
}

new HakuLandoApp();
