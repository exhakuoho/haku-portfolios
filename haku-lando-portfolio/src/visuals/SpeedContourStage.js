/**
 * Lando Norris–inspired Organic Topographic Racing Contour Lines + F1 DRS Slipstream Speed Lines
 */
export class SpeedContourStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mouseX = window.innerWidth * 0.5;
    this.mouseY = window.innerHeight * 0.5;
    this.scrollVelocity = 0;
    this.drsEnergy = 0;
    this.isLightTheme = false;

    this.streaks = Array.from({ length: 42 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      len: 80 + Math.random() * 240,
      speed: 22 + Math.random() * 44,
    }));

    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setState(scrollVel, drsEnergy, isLightTheme) {
    this.scrollVelocity = scrollVel;
    this.drsEnergy = drsEnergy;
    this.isLightTheme = isLightTheme;
  }

  draw(time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Signature Lando Norris Organic Topographic Contour Waves
    const lineCount = 13;
    const baseColor = this.isLightTheme ? '17, 19, 13' : '210, 255, 0';
    const baseAlpha = this.isLightTheme ? 0.08 : 0.085 + this.drsEnergy * 0.14;

    ctx.lineWidth = 1.25;
    for (let i = 0; i < lineCount; i++) {
      const yBase = ((i + 0.5) / lineCount) * this.h;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${baseColor}, ${baseAlpha + (i % 3 === 0 ? 0.04 : 0)})`;

      for (let x = 0; x <= this.w + 40; x += 36) {
        const nx = x / this.w;
        const dx = x - this.mouseX;
        const dy = yBase - this.mouseY;
        const dist = Math.hypot(dx, dy);
        const repulse = Math.max(0, 1 - dist / 280) * 42;

        const wave =
          Math.sin(nx * 5.2 + time * (0.45 + this.drsEnergy * 1.4) + i * 0.65) * 28 +
          Math.cos(nx * 9.0 - time * 0.35 + i * 1.1) * 14 +
          Math.sin(nx * 3.1 + i) * this.scrollVelocity * 0.35;

        const y = yBase + wave + (dy >= 0 ? repulse : -repulse);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 2. High-Speed Horizontal F1 DRS Slipstream Streaks (visible during DRS surge or fast scroll!)
    const speedIntensity = Math.min(1, this.drsEnergy + Math.abs(this.scrollVelocity) * 0.015);
    if (speedIntensity > 0.06) {
      for (const s of this.streaks) {
        s.x -= s.speed * (0.5 + speedIntensity * 2.2);
        if (s.x + s.len < 0) {
          s.x = this.w + Math.random() * 180;
          s.y = Math.random() * this.h;
        }
        const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.len, s.y);
        grad.addColorStop(0, `rgba(210, 255, 0, ${0.75 * speedIntensity})`);
        grad.addColorStop(1, 'rgba(210, 255, 0, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.len, s.y);
        ctx.stroke();
      }
    }
  }
}
