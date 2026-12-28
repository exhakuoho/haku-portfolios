/**
 * Active Theory–inspired Dark Sci-Fi Web Audio Synth + AnalyserNode for Live Oscilloscope
 */
export class CyberAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.analyser = null;
    this.waveData = null;
    this.masterGain = null;
    this.droneFilter = null;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.waveData = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;

    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = 260;
    this.droneFilter.Q.value = 4.5;

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sawtooth';
    this.droneOsc2.type = 'triangle';
    this.droneOsc1.frequency.value = 46.25; // F#1 dark cyber bass
    this.droneOsc2.frequency.value = 69.3;  // C#2 fifth harmonic

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    g1.gain.value = 0.14;
    g2.gain.value = 0.09;

    this.droneOsc1.connect(g1);
    this.droneOsc2.connect(g2);
    g1.connect(this.droneFilter);
    g2.connect(this.droneFilter);
    this.droneFilter.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.droneOsc1.start();
    this.droneOsc2.start();
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.3 : 0.0, now, 0.28);
    if (this.enabled) this.playShift();
    return this.enabled;
  }

  setWarp(active) {
    if (!this.enabled || !this.ctx || !this.droneFilter) return;
    const now = this.ctx.currentTime;
    this.droneFilter.frequency.setTargetAtTime(active ? 1150 : 260, now, 0.22);
    this.droneOsc1.frequency.setTargetAtTime(active ? 73.42 : 46.25, now, 0.25);
  }

  playTick() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
    g.gain.setValueAtTime(0.03, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(g);
    g.connect(this.analyser);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  playShift() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(g);
    g.connect(this.analyser);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  getWaveform() {
    if (!this.analyser || !this.waveData) return null;
    this.analyser.getByteTimeDomainData(this.waveData);
    return this.waveData;
  }
}
