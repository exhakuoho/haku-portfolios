import './style.css';
import {
  BUSINESS_ENTITIES,
  EVOLUTION_STAGES,
  FEATURED_WORKS,
  SOCIAL_MATRIX,
} from './data/studioData.js';
import { AmbientAudio } from './audio/AmbientAudio.js';
import { LusionScene } from './webgl/LusionScene.js';

class HakuLusionApp {
  constructor() {
    this.audio = new AmbientAudio();
    this.canvas = document.getElementById('lusion-canvas');
    this.scene3d = new LusionScene(this.canvas, this.audio);

    this.smoothScrollY = window.scrollY;
    this.scrollVelocity = 0;

    this.renderDynamicContent();
    this.initPreloader();
    this.initCursorAndMagnetics();
    this.initMenuAndDrawer();
    this.initHeaderControls();
    this.initRevealObserver();
    this.initAnchorScrolling();

    this.loop();
  }

  /**
   * Populate Evolution Stages, 5 Business Entities, 6 Featured Works & Social Matrix
   */
  renderDynamicContent() {
    // 1. 5-Stage Evolution Matrix
    const evoGrid = document.getElementById('evolution-grid');
    EVOLUTION_STAGES.forEach((stage) => {
      const card = document.createElement('div');
      card.className = `evo-card reveal-up ${stage.active ? 'active' : ''}`;
      card.innerHTML = `
        <div class="evo-top">
          <span class="evo-num">${stage.num}</span>
          <span class="evo-status">${stage.status}</span>
        </div>
        <h3 class="evo-role">${stage.role}</h3>
        <span class="evo-en">${stage.en}</span>
        <p class="evo-desc">${stage.desc}</p>
      `;
      evoGrid.appendChild(card);
    });

    // 2. Five Business Entities
    const ecoList = document.getElementById('ecosystem-list');
    BUSINESS_ENTITIES.forEach((biz) => {
      const row = document.createElement('div');
      row.className = 'biz-row reveal-up';
      row.style.setProperty('--row-accent', biz.accent);
      row.dataset.cursor = 'VIEW ↗';
      row.innerHTML = `
        <span class="biz-idx">${biz.index}</span>
        <div class="biz-title-group">
          <h3>${biz.name}</h3>
          <span class="biz-en">${biz.enName}</span>
        </div>
        <div class="biz-meta">
          <span class="biz-pillar">${biz.pillar}</span>
          <span class="biz-tagline">${biz.tagline}</span>
        </div>
        <div class="biz-arrow">↗</div>
      `;

      row.addEventListener('pointerenter', () => {
        this.scene3d.setAccentColor(biz.accent);
        this.audio.playHover();
      });
      row.addEventListener('pointerleave', () => {
        this.scene3d.setAccentColor('#1a2ffb');
      });
      row.addEventListener('click', () => {
        this.openCaseDrawer({
          kicker: `ECOSYSTEM ${biz.index} // ${biz.pillar}`,
          title: biz.name,
          subtitle: biz.tagline,
          summary: biz.summary,
          metrics: biz.metrics,
          tags: biz.tags,
          links: biz.links,
          accent: biz.accent,
        });
      });

      ecoList.appendChild(row);
    });

    // 3. Featured Works Gallery
    const worksGrid = document.getElementById('works-grid');
    FEATURED_WORKS.forEach((work, idx) => {
      const card = document.createElement('article');
      card.className = 'work-card reveal-up';
      card.style.setProperty('--card-accent', work.accent);
      card.dataset.cursor = 'CASE ↗';
      const [c1, c2, c3] = work.gradient;

      card.innerHTML = `
        <div class="work-visual">
          <div class="work-visual-bg" style="background: radial-gradient(circle at 24% 25%, ${c3}55, transparent 52%), linear-gradient(135deg, ${c1}, ${c2} 75%, #07080f);"></div>
          <div class="work-visual-orb">0${idx + 1}</div>
          <span class="work-year-badge">${work.year}</span>
        </div>
        <div class="work-body">
          <div class="work-cat">${work.category}</div>
          <h3 class="work-title">${work.title}</h3>
          <p class="work-zh">${work.zhTitle}</p>
          <p class="work-summary">${work.summary}</p>
          <div class="work-tags">
            ${work.tags.map((t) => `<span class="work-tag">#${t}</span>`).join('')}
          </div>
        </div>
      `;

      card.addEventListener('pointerenter', () => {
        this.scene3d.setAccentColor(work.accent);
        this.audio.playHover();
      });
      card.addEventListener('pointerleave', () => {
        this.scene3d.setAccentColor('#1a2ffb');
      });
      card.addEventListener('click', () => {
        this.openCaseDrawer({
          kicker: `${work.category} · ${work.year}`,
          title: work.title,
          subtitle: work.zhTitle,
          summary: work.summary,
          highlights: work.highlights,
          tags: work.tags,
          links: work.links,
          accent: work.accent,
        });
      });

      worksGrid.appendChild(card);
    });

    // 4. Social Media Portfolio Matrix
    const socialList = document.getElementById('social-list');
    SOCIAL_MATRIX.forEach((item) => {
      const a = document.createElement('a');
      a.className = 'social-row reveal-up';
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.setProperty('--row-accent', item.accent);
      a.dataset.cursor = 'OPEN ↗';
      a.innerHTML = `
        <span class="social-plat">${item.platform}</span>
        <span class="social-handle">${item.handle}</span>
        <span class="social-desc">${item.desc}</span>
        <span class="social-arrow">↗</span>
      `;
      a.addEventListener('pointerenter', () => {
        this.scene3d.setAccentColor(item.accent);
        this.audio.playHover();
      });
      a.addEventListener('pointerleave', () => {
        this.scene3d.setAccentColor('#1a2ffb');
      });
      socialList.appendChild(a);
    });
  }

  /**
   * Lusion-style Smooth Counter & Vertical Curtain Wipe Preloader
   */
  initPreloader() {
    const preloader = document.getElementById('preloader');
    const countEl = document.getElementById('preloader-count');
    const fillEl = document.getElementById('preloader-fill');

    let pct = 0;
    const step = () => {
      pct += Math.max(4, (100 - pct) * 0.22);
      if (pct >= 99.4) {
        pct = 100;
        countEl.textContent = '100';
        fillEl.style.width = '100%';
        setTimeout(() => {
          preloader.classList.add('done');
          document.body.classList.add('page-ready');
          this.scene3d.triggerPulse();
        }, 180);
        return;
      }
      const display = String(Math.floor(pct)).padStart(2, '0');
      countEl.textContent = display;
      fillEl.style.width = `${pct}%`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /**
   * Custom Dual-Ring Magnetic Cursor + Magnetic Button Pull + Canvas Pulse Click
   */
  initCursorAndMagnetics() {
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    const labelEl = document.getElementById('cursor-label');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.classList.add('visible');
      ring.classList.add('visible');
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;

      const target = e.target.closest('[data-cursor]');
      if (target) {
        labelEl.textContent = target.dataset.cursor;
        ring.classList.add('has-label');
      } else {
        ring.classList.remove('has-label');
      }
    });

    // Click empty background / hero canvas to release a 3D physics shockwave pulse!
    window.addEventListener('click', (e) => {
      if (
        document.body.classList.contains('menu-open') ||
        document.body.classList.contains('drawer-open')
      ) {
        return;
      }
      const interactive = e.target.closest('a, button, .biz-row, .work-card, .evo-card');
      if (!interactive) {
        this.scene3d.triggerPulse();
      }
    });

    // Subtle magnetic hover offset on pills/buttons
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    const animateRing = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(animateRing);
    };
    animateRing();
  }

  /**
   * Full-Screen Curtain Menu & Case-Study Detail Drawer
   */
  initMenuAndDrawer() {
    this.menuOverlay = document.getElementById('menu-overlay');
    this.menuBtn = document.getElementById('btn-menu');
    this.menuBtnText = document.getElementById('menu-btn-text');

    this.menuBtn.addEventListener('click', () => {
      const opening = !this.menuOverlay.classList.contains('open');
      this.setMenuOpen(opening);
    });

    this.menuOverlay.querySelectorAll('.menu-link').forEach((lnk) => {
      lnk.addEventListener('click', () => {
        this.setMenuOpen(false);
      });
    });

    // Case Drawer
    this.drawer = document.getElementById('case-drawer');
    this.cdKicker = document.getElementById('cd-kicker');
    this.cdTitle = document.getElementById('cd-title');
    this.cdSubtitle = document.getElementById('cd-subtitle');
    this.cdSummary = document.getElementById('cd-summary');
    this.cdMetrics = document.getElementById('cd-metrics');
    this.cdHighlights = document.getElementById('cd-highlights');
    this.cdTags = document.getElementById('cd-tags');
    this.cdLinks = document.getElementById('cd-links');

    document.getElementById('cd-close').addEventListener('click', () => this.closeCaseDrawer());
    document.getElementById('case-backdrop').addEventListener('click', () => this.closeCaseDrawer());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        this.setMenuOpen(false);
        this.closeCaseDrawer();
      } else if (
        e.code === 'Space' &&
        !document.body.classList.contains('menu-open') &&
        !document.body.classList.contains('drawer-open') &&
        e.target === document.body
      ) {
        e.preventDefault();
        this.scene3d.triggerPulse();
      }
    });
  }

  setMenuOpen(open) {
    this.menuOverlay.classList.toggle('open', open);
    this.menuOverlay.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    this.menuBtnText.textContent = open ? 'CLOSE' : 'MENU';
    if (open) this.audio.playOpen();
  }

  openCaseDrawer(data) {
    this.cdKicker.textContent = data.kicker || 'CASE STUDY';
    this.cdKicker.style.color = data.accent || '#818cf8';
    this.cdTitle.textContent = data.title || '';
    this.cdSubtitle.textContent = data.subtitle || '';
    this.cdSummary.textContent = data.summary || '';

    // Metrics
    if (data.metrics && data.metrics.length) {
      this.cdMetrics.style.display = 'grid';
      this.cdMetrics.innerHTML = data.metrics
        .map((m) => `<div class="cd-metric-row"><span>${m.k}</span><strong>${m.v}</strong></div>`)
        .join('');
    } else {
      this.cdMetrics.style.display = 'none';
      this.cdMetrics.innerHTML = '';
    }

    // Highlights
    if (data.highlights && data.highlights.length) {
      this.cdHighlights.style.display = 'block';
      this.cdHighlights.style.borderLeftColor = data.accent || '#1a2ffb';
      this.cdHighlights.innerHTML = `<ul>${data.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>`;
    } else {
      this.cdHighlights.style.display = 'none';
      this.cdHighlights.innerHTML = '';
    }

    // Tags
    this.cdTags.innerHTML = (data.tags || []).map((t) => `<span class="cd-tag">#${t}</span>`).join('');

    // External Links
    this.cdLinks.innerHTML = (data.links || [])
      .map(
        (lnk) =>
          `<a class="cd-link-btn ${lnk.primary ? '' : 'secondary'}" href="${lnk.url}" target="_blank" rel="noopener noreferrer">${lnk.label} ↗</a>`
      )
      .join('');

    this.drawer.classList.add('open');
    this.drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    this.audio.playOpen();
  }

  closeCaseDrawer() {
    this.drawer.classList.remove('open');
    this.drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  initHeaderControls() {
    const soundBtn = document.getElementById('btn-sound');
    const soundText = document.getElementById('sound-text');
    soundBtn.addEventListener('click', () => {
      const isOn = this.audio.toggle();
      soundBtn.classList.toggle('sound-on', isOn);
      soundText.textContent = isOn ? 'SOUND ON' : 'SOUND OFF';
    });

    document.getElementById('btn-pulse').addEventListener('click', () => {
      this.scene3d.triggerPulse();
    });
  }

  initRevealObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal-up').forEach((el) => observer.observe(el));
  }

  initAnchorScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  loop() {
    requestAnimationFrame(() => this.loop());

    // Silky smoothed scroll state driving 3D scene choreography & theme crossfade
    const rawY = window.scrollY;
    const prevSmooth = this.smoothScrollY;
    this.smoothScrollY += (rawY - this.smoothScrollY) * 0.12;
    this.scrollVelocity = this.smoothScrollY - prevSmooth;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(Math.max(this.smoothScrollY / maxScroll, 0), 1);

    // Update right-edge scroll rail
    const pct = Math.round(progress * 100);
    document.getElementById('scroll-rail-fill').style.height = `${pct}%`;
    document.getElementById('scroll-pct').textContent = `${String(pct).padStart(2, '0')}%`;

    // Crossfade Light Porcelain ↔ Deep Obsidian when scrolling into Featured Works
    const worksEl = document.getElementById('works');
    const worksTop = worksEl.offsetTop - window.innerHeight * 0.45;
    document.body.classList.toggle('is-dark', this.smoothScrollY >= worksTop);

    // Drive real-time 3D WebGL scene
    this.scene3d.setScrollState(progress, this.scrollVelocity);
    this.scene3d.update();
  }
}

new HakuLusionApp();
