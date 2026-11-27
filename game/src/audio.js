// Sound effects for Gobble Dash: tiny Web Audio beeps and thuds, no assets.
// Everything is synthesized at play time so the game loads with zero
// network and zero audio files.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.enabled = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = !!this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.enabled || this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol) {
    if (!this.enabled || this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
  }

  jump() {
    this._tone(340, 0.16, 'sine', 0.16, 620);
  }

  doubleJump() {
    this._tone(480, 0.14, 'sine', 0.14, 760);
  }

  slide() {
    this._noise(0.12, 0.08);
  }

  corn() {
    this._tone(880, 0.09, 'triangle', 0.14);
    setTimeout(() => this._tone(1320, 0.1, 'triangle', 0.12), 55);
  }

  stumble() {
    this._noise(0.18, 0.22);
    this._tone(160, 0.22, 'sawtooth', 0.14, 70);
  }

  nearMiss() {
    this._tone(1200, 0.06, 'sine', 0.1, 1600);
  }

  caught() {
    this._tone(220, 0.5, 'sawtooth', 0.2, 55);
    this._noise(0.4, 0.12);
  }

  escaped() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.22, 'triangle', 0.16), i * 110);
    });
  }

  click() {
    this._tone(700, 0.05, 'square', 0.08);
  }
}
