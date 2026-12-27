// DEADWEIGHT — fully procedural WebAudio soundscape.
// No external samples: every groan, hiss, clank and rebreather breath is synthesized.

export class SoundScape {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.volume = 0.72;
    this.noiseBuf = null;
    this.weld = null;
    this.beds = {};
    this.profile = 'none';
    this.breathHeld = false;
    this.echoTimer = null;
  }

  async init() {
    if (this.ready) {
      if (this.ctx.state === 'suspended') { try { await this.ctx.resume(); } catch (_) {} }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      const ctx = this.ctx;

      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -15;
      this.comp.knee.value = 22;
      this.comp.ratio.value = 5;
      this.comp.attack.value = 0.008;
      this.comp.release.value = 0.22;

      this.master = ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.comp);
      this.comp.connect(ctx.destination);

      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.sfx.connect(this.master);

      // 2 seconds of white noise, reused everywhere.
      const len = ctx.sampleRate * 2;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this._buildBeds();
      this.ready = true;
      if (ctx.state === 'suspended') await ctx.resume();
    } catch (err) {
      console.warn('Audio unavailable:', err);
      this.ready = false;
    }
  }

  _buildBeds() {
    const ctx = this.ctx;

    // ----- Ambient pressure bed -------------------------------------------
    this.beds.ambient = ctx.createGain(); this.beds.ambient.gain.value = 0.7; this.beds.ambient.connect(this.master);
    const drone1 = ctx.createOscillator(); drone1.type = 'sine'; drone1.frequency.value = 41;
    const dg1 = ctx.createGain(); dg1.gain.value = 0.032; drone1.connect(dg1); dg1.connect(this.beds.ambient); drone1.start();
    const drone2 = ctx.createOscillator(); drone2.type = 'sine'; drone2.frequency.value = 58.4;
    const dg2 = ctx.createGain(); dg2.gain.value = 0.018; drone2.connect(dg2); dg2.connect(this.beds.ambient); drone2.start();
    const droneLfo = ctx.createOscillator(); droneLfo.frequency.value = 0.07;
    const dlfoG = ctx.createGain(); dlfoG.gain.value = 8; droneLfo.connect(dlfoG); dlfoG.connect(drone1.frequency); droneLfo.start();
    const ambNoise = ctx.createBufferSource(); ambNoise.buffer = this.noiseBuf; ambNoise.loop = true;
    const ambF = ctx.createBiquadFilter(); ambF.type = 'lowpass'; ambF.frequency.value = 170; ambF.Q.value = 0.7;
    const ambNG = ctx.createGain(); ambNG.gain.value = 0.09;
    ambNoise.connect(ambF); ambF.connect(ambNG); ambNG.connect(this.beds.ambient); ambNoise.start();

    // ----- Water movement --------------------------------------------------
    this.beds.water = ctx.createGain(); this.beds.water.gain.value = 0.2; this.beds.water.connect(this.master);
    const wNoise = ctx.createBufferSource(); wNoise.buffer = this.noiseBuf; wNoise.loop = true; wNoise.playbackRate.value = 0.8;
    const wF = ctx.createBiquadFilter(); wF.type = 'bandpass'; wF.frequency.value = 420; wF.Q.value = 0.55;
    const wNG = ctx.createGain(); wNG.gain.value = 0.09;
    const wLfo = ctx.createOscillator(); wLfo.frequency.value = 0.17;
    const wLfoG = ctx.createGain(); wLfoG.gain.value = 0.035;
    wLfo.connect(wLfoG); wLfoG.connect(wNG.gain); wLfo.start();
    wNoise.connect(wF); wF.connect(wNG); wNG.connect(this.beds.water); wNoise.start();

    // ----- Turbine machinery ----------------------------------------------
    this.beds.turbine = ctx.createGain(); this.beds.turbine.gain.value = 0; this.beds.turbine.connect(this.master);
    const tSaw = ctx.createOscillator(); tSaw.type = 'sawtooth'; tSaw.frequency.value = 46;
    const tLp = ctx.createBiquadFilter(); tLp.type = 'lowpass'; tLp.frequency.value = 260; tLp.Q.value = 2;
    const tG = ctx.createGain(); tG.gain.value = 0.065;
    tSaw.connect(tLp); tLp.connect(tG); tG.connect(this.beds.turbine); tSaw.start();
    const tSaw2 = ctx.createOscillator(); tSaw2.type = 'sawtooth'; tSaw2.frequency.value = 92.5;
    const tG2 = ctx.createGain(); tG2.gain.value = 0.025; tSaw2.connect(tLp); tG2.connect(this.beds.turbine); tG2.gain.value = 0.0001; tSaw2.start();
    // tSaw2 routed through tLp; adjust its own gain via connect chain
    tSaw2.disconnect(); tSaw2.connect(tG2); tG2.connect(this.beds.turbine);
    const tNoise = ctx.createBufferSource(); tNoise.buffer = this.noiseBuf; tNoise.loop = true;
    const tBp = ctx.createBiquadFilter(); tBp.type = 'bandpass'; tBp.frequency.value = 230; tBp.Q.value = 0.6;
    const tNG = ctx.createGain(); tNG.gain.value = 0.2;
    const tLfo = ctx.createOscillator(); tLfo.frequency.value = 3.2;
    const tLfoG = ctx.createGain(); tLfoG.gain.value = 0.06;
    tLfo.connect(tLfoG); tLfoG.connect(tNG.gain); tLfo.start();
    tNoise.connect(tBp); tBp.connect(tNG); tNG.connect(this.beds.turbine); tNoise.start();

    // ----- Abyssal trench pressure ----------------------------------------
    this.beds.trench = ctx.createGain(); this.beds.trench.gain.value = 0; this.beds.trench.connect(this.master);
    const trOsc = ctx.createOscillator(); trOsc.type = 'sine'; trOsc.frequency.value = 31;
    const trG = ctx.createGain(); trG.gain.value = 0.085; trOsc.connect(trG); trG.connect(this.beds.trench); trOsc.start();
    const trNoise = ctx.createBufferSource(); trNoise.buffer = this.noiseBuf; trNoise.loop = true; trNoise.playbackRate.value = 0.55;
    const trLp = ctx.createBiquadFilter(); trLp.type = 'lowpass'; trLp.frequency.value = 115;
    const trNG = ctx.createGain(); trNG.gain.value = 0.28;
    trNoise.connect(trLp); trLp.connect(trNG); trNG.connect(this.beds.trench); trNoise.start();
    const whine = ctx.createOscillator(); whine.type = 'sine'; whine.frequency.value = 187;
    const whineG = ctx.createGain(); whineG.gain.value = 0.005;
    const whineLfo = ctx.createOscillator(); whineLfo.frequency.value = 0.11;
    const whineLfoG = ctx.createGain(); whineLfoG.gain.value = 9;
    whineLfo.connect(whineLfoG); whineLfoG.connect(whine.frequency); whineLfo.start();
    whine.connect(whineG); whineG.connect(this.beds.trench); whine.start();

    // ----- Rebreather (breath-coupled) ------------------------------------
    this.beds.breath = ctx.createGain(); this.beds.breath.gain.value = 0.038; this.beds.breath.connect(this.master);
    const bNoise = ctx.createBufferSource(); bNoise.buffer = this.noiseBuf; bNoise.loop = true;
    const bBp = ctx.createBiquadFilter(); bBp.type = 'bandpass'; bBp.frequency.value = 470; bBp.Q.value = 0.85;
    const bG = ctx.createGain(); bG.gain.value = 0.55;
    bNoise.connect(bBp); bBp.connect(bG); bG.connect(this.beds.breath); bNoise.start();
    const bLow = ctx.createBufferSource(); bLow.buffer = this.noiseBuf; bLow.loop = true; bLow.playbackRate.value = 0.5;
    const bLowF = ctx.createBiquadFilter(); bLowF.type = 'bandpass'; bLowF.frequency.value = 190; bLowF.Q.value = 1.2;
    const bLowG = ctx.createGain(); bLowG.gain.value = 0.38;
    bLow.connect(bLowF); bLowF.connect(bLowG); bLowG.connect(this.beds.breath); bLow.start();
    // Slow breathing LFO on filter cutoff for an inhale/exhale cadence.
    const brLfo = ctx.createOscillator(); brLfo.frequency.value = 0.27;
    const brLfoG = ctx.createGain(); brLfoG.gain.value = 170;
    brLfo.connect(brLfoG); brLfoG.connect(bBp.frequency); brLfo.start();
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
  }

  _t() { return this.ctx.currentTime; }

  setAmbient(profile) {
    if (!this.ready) { this.profile = profile; return; }
    this.profile = profile;
    const p = {
      none:    { amb: 0.0,  wet: 0.0,  tur: 0.0,  tr: 0.0 },
      menu:    { amb: 0.75, wet: 0.16, tur: 0.0,  tr: 0.0 },
      bell:    { amb: 0.85, wet: 0.10, tur: 0.0,  tr: 0.0 },
      moonpool:{ amb: 0.9,  wet: 0.32, tur: 0.0,  tr: 0.0 },
      ballast: { amb: 0.95, wet: 0.62, tur: 0.0,  tr: 0.0 },
      living:  { amb: 0.6,  wet: 0.06, tur: 0.0,  tr: 0.0 },
      turbine: { amb: 1.1,  wet: 0.04, tur: 0.9,  tr: 0.0 },
      trench:  { amb: 1.25, wet: 0.14, tur: 0.0,  tr: 1.0 },
    }[profile] || { amb: 0.6, wet: 0.1, tur: 0, tr: 0 };
    const t = this._t();
    this.beds.ambient.gain.setTargetAtTime(p.amb, t, 0.4);
    this.beds.water.gain.setTargetAtTime(p.wet, t, 0.4);
    this.beds.turbine.gain.setTargetAtTime(p.tur, t, 0.5);
    this.beds.trench.gain.setTargetAtTime(p.tr, t, 0.6);
  }

  setTurbineSpeed(v) {
    if (!this.ready) return;
    // The turbine beds are a fixed cluster; scale level to suggest spin-down.
    this.beds.turbine.gain.setTargetAtTime(v * 0.9, this.ctx.currentTime, 1.2);
  }

  setBreath(held, exertion = 0) {
    this.breathHeld = held;
    if (!this.ready) return;
    const target = held ? 0.0001 : 0.038 + Math.min(0.025, exertion * 0.03);
    this.beds.breath.gain.setTargetAtTime(target, this._t(), held ? 0.06 : 0.28);
  }

  // ------------------------------------------------------------------ helpers
  _noise({ dur = 0.2, gain = 0.1, type = 'lowpass', freq = 800, freqEnd = null, q = 0.8, attack = 0.005, when = 0, rate = 1, pan = 0, bus = null }) {
    if (!this.ready) return;
    const ctx = this.ctx, t = this._t() + when;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true; src.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(Math.max(20, freq), t); f.Q.value = q;
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g);
    let out = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); out = p; }
    out.connect(bus || this.sfx);
    src.start(t); src.stop(t + dur + 0.06);
  }

  _tone({ type = 'sine', freq = 440, freqEnd = null, dur = 0.2, gain = 0.08, when = 0, attack = 0.008, pan = 0, filter = null, filterEnd = null, q = 0.8, bus = null }) {
    if (!this.ready) return;
    const ctx = this.ctx, t = this._t() + when;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(Math.max(10, freq), t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(10, freqEnd), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (filter) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(filter, t); f.Q.value = q;
      if (filterEnd) f.frequency.exponentialRampToValueAtTime(filterEnd, t + dur);
      node.connect(f); node = f;
    }
    node.connect(g);
    let out = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); out = p; }
    out.connect(bus || this.sfx);
    o.start(t); o.stop(t + dur + 0.06);
  }

  // ------------------------------------------------------------------ UI
  uiHover() { this._tone({ type: 'square', freq: 1320, dur: 0.035, gain: 0.018 }); }
  uiClick() {
    this._tone({ type: 'square', freq: 620, freqEnd: 920, dur: 0.07, gain: 0.045 });
    this._noise({ dur: 0.08, gain: 0.05, type: 'highpass', freq: 1800 });
  }
  uiBack() { this._tone({ type: 'square', freq: 440, freqEnd: 260, dur: 0.09, gain: 0.04 }); }

  // ------------------------------------------------------------------ movement
  step(surface = 'metal', big = false, pan = 0) {
    if (!this.ready) return;
    const g = big ? 1.4 : 1.0;
    if (surface === 'sand') {
      this._noise({ dur: 0.16, gain: 0.045 * g, type: 'lowpass', freq: 380, freqEnd: 160, rate: 0.7, pan });
      this._tone({ type: 'sine', freq: 62, freqEnd: 44, dur: 0.13, gain: 0.045 * g, pan });
      return;
    }
    if (surface === 'wet') {
      this._noise({ dur: 0.2, gain: 0.075 * g, type: 'bandpass', freq: 640, freqEnd: 260, q: 0.8, pan });
      this._tone({ type: 'sine', freq: 78, freqEnd: 46, dur: 0.14, gain: 0.07 * g, pan });
      return;
    }
    // Heavy magnetic boot on steel decking.
    this._noise({ dur: 0.11, gain: 0.085 * g, type: 'lowpass', freq: 260, freqEnd: 110, rate: 0.85, pan });
    this._tone({ type: 'sine', freq: 84, freqEnd: 43, dur: 0.15, gain: 0.085 * g, pan });
    this._noise({ dur: 0.055, gain: (surface === 'grate' ? 0.055 : 0.034) * g, type: 'bandpass', freq: surface === 'grate' ? 1150 : 1750, q: 2.2, when: 0.012, pan });
    this._tone({ type: 'triangle', freq: surface === 'grate' ? 311 : 236, freqEnd: 208, dur: 0.09, gain: 0.028 * g, when: 0.012, pan });
  }

  clank(pan = 0, gainMul = 1) {
    if (!this.ready) return;
    this._tone({ type: 'triangle', freq: 783, freqEnd: 766, dur: 0.42, gain: 0.06 * gainMul, pan });
    this._tone({ type: 'sine', freq: 1244, dur: 0.28, gain: 0.035 * gainMul, pan });
    this._tone({ type: 'sine', freq: 313, dur: 0.2, gain: 0.075 * gainMul, pan });
    this._noise({ dur: 0.09, gain: 0.085 * gainMul, type: 'bandpass', freq: 2100, q: 1.1, pan });
  }

  clangFloor() {
    this.clank(0, 1.3);
    this._tone({ type: 'sawtooth', freq: 98, freqEnd: 64, dur: 0.5, gain: 0.06, filter: 480 });
    this._noise({ dur: 0.5, gain: 0.1, type: 'bandpass', freq: 620, freqEnd: 240, q: 1.4 });
  }

  breaker() {
    this._noise({ dur: 0.05, gain: 0.14, type: 'bandpass', freq: 1900, q: 1.4 });
    this._tone({ type: 'sine', freq: 156, freqEnd: 92, dur: 0.16, gain: 0.13 });
    this._tone({ type: 'sawtooth', freq: 120, freqEnd: 60, dur: 0.25, gain: 0.035, when: 0.04, filter: 600 });
    this._noise({ dur: 0.35, gain: 0.035, type: 'highpass', freq: 3600, when: 0.03 });
  }

  valveCreak(dur = 1.2) {
    if (!this.ready) return;
    this._noise({ dur, gain: 0.04, type: 'bandpass', freq: 380, freqEnd: 210, q: 3.5, attack: 0.1 });
    this._tone({ type: 'sawtooth', freq: 177, freqEnd: 142, dur, gain: 0.024, filter: 900, attack: 0.1 });
    const ticks = Math.max(2, Math.round(dur * 5));
    for (let i = 0; i < ticks; i++) {
      this._tone({ type: 'triangle', freq: 560 + (i % 2) * 70, dur: 0.05, gain: 0.026, when: (i / ticks) * dur, pan: 0.2 });
    }
  }

  hiss(dur = 1.0, gain = 0.08, low = false) {
    this._noise({ dur, gain, type: low ? 'lowpass' : 'highpass', freq: low ? 900 : 1700, freqEnd: low ? 180 : 3200, q: 0.7, attack: 0.03 });
  }

  waterDrain(dur = 3) {
    this._noise({ dur, gain: 0.11, type: 'bandpass', freq: 900, freqEnd: 170, q: 1.4, attack: 0.2 });
    for (let i = 0; i < 6; i++) {
      this._tone({ type: 'sine', freq: 160 + Math.random() * 120, freqEnd: 70 + Math.random() * 40, dur: 0.16, gain: 0.04, when: 0.3 + i * (dur / 7.5) });
    }
    this._noise({ dur: dur * 0.7, gain: 0.06, type: 'lowpass', freq: 260, attack: 0.4 });
  }

  tug() {
    this._tone({ type: 'sawtooth', freq: 126, freqEnd: 58, dur: 0.34, gain: 0.11, filter: 720, q: 5 });
    this._noise({ dur: 0.22, gain: 0.12, type: 'bandpass', freq: 1600, freqEnd: 500, q: 2 });
    this._tone({ type: 'sine', freq: 52, freqEnd: 35, dur: 0.5, gain: 0.15, when: 0.05 });
  }

  mucus() {
    this._noise({ dur: 0.35, gain: 0.08, type: 'bandpass', freq: 260, freqEnd: 560, q: 4, attack: 0.04 });
    this._tone({ type: 'sine', freq: 94, freqEnd: 122, dur: 0.3, gain: 0.045, when: 0.05 });
  }

  tape() {
    this._noise({ dur: 0.55, gain: 0.07, type: 'highpass', freq: 2200, freqEnd: 900, attack: 0.03 });
    this._noise({ dur: 0.12, gain: 0.06, type: 'lowpass', freq: 420, when: 0.42 });
  }

  pickup() {
    this._noise({ dur: 0.06, gain: 0.1, type: 'bandpass', freq: 1500, q: 1.2 });
    this._tone({ type: 'triangle', freq: 264, freqEnd: 180, dur: 0.14, gain: 0.08 });
    this._tone({ type: 'sine', freq: 86, dur: 0.2, gain: 0.08, when: 0.03 });
  }

  radioOpen() { this._noise({ dur: 0.18, gain: 0.07, type: 'bandpass', freq: 2300, q: 2.4, attack: 0.005 }); this._tone({ type: 'square', freq: 880, dur: 0.05, gain: 0.022 }); }
  radioClose() { this._noise({ dur: 0.12, gain: 0.055, type: 'bandpass', freq: 1800, q: 2.2 }); }
  radioStatic(dur = 0.9, gain = 0.07) {
    this._noise({ dur, gain, type: 'bandpass', freq: 2400, q: 0.9, attack: 0.02 });
    this._tone({ type: 'square', freq: 110 + Math.random() * 80, freqEnd: 70, dur, gain: gain * 0.18, when: 0.02 });
    for (let i = 0; i < 5; i++) this._noise({ dur: 0.04 + Math.random() * 0.05, gain: gain * 0.9, type: 'highpass', freq: 2800, when: Math.random() * dur * 0.8 });
  }

  gasp() {
    this._noise({ dur: 0.42, gain: 0.065, type: 'bandpass', freq: 680, freqEnd: 1180, q: 2.2, attack: 0.09 });
  }

  // ------------------------------------------------------------------ welding
  startWeld() {
    if (!this.ready || this.weld) return;
    const ctx = this.ctx;
    const out = ctx.createGain(); out.gain.value = 0.0001; out.connect(this.sfx);
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 113;
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 227;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1650; f.Q.value = 1.1;
    const g1 = ctx.createGain(); g1.gain.value = 0.035;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2700; nf.Q.value = 0.8;
    const ng = ctx.createGain(); ng.gain.value = 0.11;
    o1.connect(f); o2.connect(g1); g1.connect(f); f.connect(out);
    n.connect(nf); nf.connect(ng); ng.connect(out);
    const trem = ctx.createOscillator(); trem.frequency.value = 23;
    const tg = ctx.createGain(); tg.gain.value = 0.018; trem.connect(tg); tg.connect(out.gain);
    o1.start(); o2.start(); n.start(); trem.start();
    out.gain.setTargetAtTime(0.085, ctx.currentTime, 0.06);
    this.weld = { out, o1, o2, n, trem };
    this.spark();
  }
  spark() {
    for (let i = 0; i < 3; i++) {
      this._noise({ dur: 0.028 + Math.random() * 0.035, gain: 0.06 + Math.random() * 0.05, type: 'highpass', freq: 2400 + Math.random() * 2000, when: Math.random() * 0.05 });
    }
    this._tone({ type: 'sawtooth', freq: 340 + Math.random() * 500, dur: 0.035, gain: 0.02 });
  }
  stopWeld() {
    if (!this.weld) return;
    const w = this.weld, t = this._t();
    try {
      w.out.gain.cancelScheduledValues(t); w.out.gain.setTargetAtTime(0.0001, t, 0.04);
      w.o1.stop(t + 0.25); w.o2.stop(t + 0.25); w.n.stop(t + 0.25); w.trem.stop(t + 0.25);
    } catch (_) {}
    this.weld = null;
    this._noise({ dur: 0.3, gain: 0.07, type: 'highpass', freq: 2800, freqEnd: 700 });
  }

  // ------------------------------------------------------------------ The Bent
  wetStand(pan = 0) {
    this._noise({ dur: 0.55, gain: 0.08, type: 'bandpass', freq: 190, freqEnd: 620, q: 2.6, attack: 0.12, pan });
    this._tone({ type: 'sawtooth', freq: 64, freqEnd: 48, dur: 0.7, gain: 0.055, filter: 330, pan });
    this._noise({ dur: 0.3, gain: 0.05, type: 'bandpass', freq: 340, freqEnd: 210, q: 3.2, when: 0.32, pan });
  }
  bentHiss(pan = 0, intensity = 1) {
    this._noise({ dur: 0.55, gain: 0.065 * intensity, type: 'highpass', freq: 2300, freqEnd: 4200, q: 4.5, attack: 0.04, pan });
    this._tone({ type: 'sawtooth', freq: 1480, freqEnd: 2140, dur: 0.4, gain: 0.024 * intensity, filter: 3200, pan });
    this._tone({ type: 'sine', freq: 2420, freqEnd: 1980, dur: 0.36, gain: 0.017 * intensity, pan });
  }
  bentStep(pan = 0, prox = 0.5) {
    this._tone({ type: 'sine', freq: 67, freqEnd: 37, dur: 0.34, gain: 0.14 * (0.3 + prox), pan });
    this._noise({ dur: 0.16, gain: 0.06 * (0.3 + prox), type: 'lowpass', freq: 200, freqEnd: 96, pan });
    this._noise({ dur: 0.18, gain: 0.035 * (0.3 + prox), type: 'bandpass', freq: 510, freqEnd: 290, q: 3.4, pan });
  }
  thump(prox = 0.5, pan = 0) {
    this._tone({ type: 'sine', freq: 60, freqEnd: 35, dur: 0.36, gain: 0.06 + 0.2 * prox, pan });
    this._noise({ dur: 0.22, gain: 0.025 + 0.06 * prox, type: 'lowpass', freq: 140, pan });
  }
  burst() {
    if (!this.ready) return;
    this._tone({ type: 'sine', freq: 118, freqEnd: 28, dur: 0.65, gain: 0.32 });
    this._tone({ type: 'sawtooth', freq: 74, freqEnd: 32, dur: 0.45, gain: 0.1, filter: 420 });
    this._noise({ dur: 0.7, gain: 0.3, type: 'bandpass', freq: 1500, freqEnd: 230, q: 0.8 });
    this._noise({ dur: 0.16, gain: 0.24, type: 'highpass', freq: 2600 });
    this._noise({ dur: 1.1, gain: 0.12, type: 'bandpass', freq: 600, freqEnd: 250, q: 1.7, when: 0.14 });
    this._tone({ type: 'sine', freq: 64, freqEnd: 40, dur: 0.5, gain: 0.11, when: 0.18 });
  }
  pop(pan = 0) {
    this._tone({ type: 'sine', freq: 920, freqEnd: 190, dur: 0.11, gain: 0.13, pan });
    this._noise({ dur: 0.06, gain: 0.12, type: 'highpass', freq: 1900, pan });
    this._noise({ dur: 0.22, gain: 0.06, type: 'bandpass', freq: 480, freqEnd: 220, q: 2.5, when: 0.04, pan });
  }
  grabStart() {
    this._tone({ type: 'sawtooth', freq: 52, freqEnd: 38, dur: 1.1, gain: 0.16, filter: 280 });
    this._noise({ dur: 0.75, gain: 0.12, type: 'bandpass', freq: 330, freqEnd: 150, q: 2.2, attack: 0.05 });
    this._tone({ type: 'square', freq: 148, freqEnd: 112, dur: 0.5, gain: 0.035, filter: 620 });
  }
  grabBreak() {
    this._noise({ dur: 0.35, gain: 0.2, type: 'bandpass', freq: 1900, freqEnd: 400, q: 1.2 });
    this._tone({ type: 'sawtooth', freq: 196, freqEnd: 52, dur: 0.45, gain: 0.12, filter: 900 });
    this._tone({ type: 'sine', freq: 74, freqEnd: 42, dur: 0.45, gain: 0.16, when: 0.03 });
  }
  purge() {
    this._noise({ dur: 0.95, gain: 0.2, type: 'highpass', freq: 2600, freqEnd: 700, attack: 0.01 });
    this._noise({ dur: 0.7, gain: 0.13, type: 'bandpass', freq: 820, freqEnd: 350, q: 1.2 });
    this._tone({ type: 'square', freq: 176, freqEnd: 92, dur: 0.3, gain: 0.06, filter: 720 });
  }
  heartbeat(intensity = 1) {
    this._tone({ type: 'sine', freq: 64, freqEnd: 42, dur: 0.16, gain: 0.11 * intensity });
    this._tone({ type: 'sine', freq: 58, freqEnd: 38, dur: 0.2, gain: 0.085 * intensity, when: 0.19 });
  }
  sting() {
    if (!this.ready) return;
    [58, 61.4, 87.1, 123.6].forEach((f, i) => this._tone({ type: 'sawtooth', freq: f, freqEnd: f * 0.82, dur: 2.6, gain: 0.055, filter: 560, when: i * 0.04, attack: 0.02 }));
    this._noise({ dur: 2.2, gain: 0.06, type: 'lowpass', freq: 310, freqEnd: 90, attack: 0.02 });
    this._tone({ type: 'sine', freq: 1760, freqEnd: 420, dur: 1.4, gain: 0.022, when: 0.08 });
  }
  alarm(dur = 0.8) {
    this._tone({ type: 'square', freq: 720, freqEnd: 610, dur: dur * 0.45, gain: 0.04, filter: 1400 });
    this._tone({ type: 'square', freq: 610, freqEnd: 720, dur: dur * 0.45, gain: 0.04, filter: 1400, when: dur * 0.5 });
  }
  powerUp() {
    this._tone({ type: 'sawtooth', freq: 42, freqEnd: 126, dur: 1.3, gain: 0.07, filter: 600, attack: 0.2 });
    this._noise({ dur: 1.1, gain: 0.05, type: 'bandpass', freq: 400, freqEnd: 1500, q: 1.8, attack: 0.3 });
    this._tone({ type: 'triangle', freq: 880, dur: 0.12, gain: 0.035, when: 1.28 });
  }
  powerDown() {
    this._tone({ type: 'sawtooth', freq: 130, freqEnd: 33, dur: 1.2, gain: 0.075, filter: 700 });
    this._noise({ dur: 0.9, gain: 0.045, type: 'bandpass', freq: 1100, freqEnd: 240, q: 1.6 });
  }
  doorSlam() {
    this._noise({ dur: 0.42, gain: 0.24, type: 'lowpass', freq: 360, freqEnd: 85 });
    this._tone({ type: 'sine', freq: 72, freqEnd: 34, dur: 0.6, gain: 0.24 });
    this._tone({ type: 'triangle', freq: 233, freqEnd: 188, dur: 0.5, gain: 0.065 });
    this._noise({ dur: 0.1, gain: 0.16, type: 'bandpass', freq: 1400, q: 1.1 });
  }
  flare() {
    this._noise({ dur: 1.8, gain: 0.1, type: 'highpass', freq: 2600, freqEnd: 1400, attack: 0.03 });
    this._tone({ type: 'sine', freq: 1340, freqEnd: 1180, dur: 0.22, gain: 0.035 });
    this._noise({ dur: 0.25, gain: 0.15, type: 'bandpass', freq: 900, freqEnd: 200, q: 1.6 });
  }
  beep(high = false) { this._tone({ type: 'square', freq: high ? 1320 : 880, dur: 0.085, gain: 0.045, filter: 2400 }); }
  chargeArm() {
    for (let i = 0; i < 6; i++) this._tone({ type: 'square', freq: 620 + i * 70, dur: 0.08, gain: 0.04, when: i * 0.25, filter: 2400 });
    this._noise({ dur: 0.8, gain: 0.08, type: 'highpass', freq: 2800, attack: 0.1 });
  }
  chargeDone() {
    this._tone({ type: 'square', freq: 880, dur: 0.12, gain: 0.05, when: 0 });
    this._tone({ type: 'square', freq: 1320, dur: 0.22, gain: 0.055, when: 0.16 });
    this._tone({ type: 'sine', freq: 70, freqEnd: 42, dur: 1.2, gain: 0.12 });
  }

  // ------------------------------------------------------------------ delayed echo system
  // Replays a timed buffer of the diver's own recent noises over the corroded PA
  // from an adjacent speaker. Each event is synthesized again, band-limited and panned.
  playEcho(events = []) {
    if (!this.ready) return;
    this.stopEcho();
    const bus = this.ctx.createGain(); bus.gain.value = 0.0001; bus.connect(this.sfx);
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1350; bp.Q.value = 0.65;
    const dist = this.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = (i / 128) - 1; curve[i] = Math.tanh(x * 2.6); }
    dist.curve = curve;
    bp.connect(dist); dist.connect(bus);
    const out = Math.max(0.22, Math.min(0.46, 0.11 + events.length * 0.045));
    const t = this._t();
    bus.gain.setValueAtTime(0.0001, t); bus.gain.linearRampToValueAtTime(out, t + 0.05);
    // PA switching crackle
    this._noise({ dur: 0.22, gain: 0.075, type: 'bandpass', freq: 2500, q: 2, when: 0 });
    this._noise({ dur: 0.05, gain: 0.08, type: 'highpass', freq: 3000, when: 0.03 });
    const clip = events.slice(0, 7);
    if (!clip.length) clip.push({ type: 'step', heavy: true });
    clip.forEach((ev, i) => {
      const delay = 0.28 + i * 0.43 + (i === 1 ? 0.06 : 0);
      const pan = -0.75 + (i % 3) * 0.34;
      if (ev.type === 'step') {
        this._noise({ dur: 0.14, gain: 0.16, type: 'lowpass', freq: 300, freqEnd: 130, when: delay, pan, bus: bp });
        this._tone({ type: 'triangle', freq: 244, freqEnd: 188, dur: 0.1, gain: 0.07, when: delay, pan, bus: bp });
      } else if (ev.type === 'clank') {
        this._tone({ type: 'triangle', freq: 812, freqEnd: 790, dur: 0.4, gain: 0.11, when: delay, pan, bus: bp });
        this._tone({ type: 'sine', freq: 1288, dur: 0.25, gain: 0.06, when: delay, pan, bus: bp });
      } else if (ev.type === 'weld') {
        this._tone({ type: 'sawtooth', freq: 114, dur: 0.35, gain: 0.1, when: delay, pan, filter: 1600, bus: bp });
        this._noise({ dur: 0.3, gain: 0.14, type: 'bandpass', freq: 2300, q: 1.2, when: delay, pan, bus: bp });
      } else if (ev.type === 'valve') {
        this._tone({ type: 'sawtooth', freq: 170, freqEnd: 128, dur: 0.35, gain: 0.09, when: delay, pan, filter: 800, bus: bp });
        this._noise({ dur: 0.32, gain: 0.1, type: 'bandpass', freq: 390, freqEnd: 240, q: 3, when: delay, pan, bus: bp });
      } else if (ev.type === 'gasp') {
        this._noise({ dur: 0.34, gain: 0.15, type: 'bandpass', freq: 720, freqEnd: 1150, q: 2, when: delay, pan, bus: bp });
      } else if (ev.type === 'slam') {
        this._tone({ type: 'triangle', freq: 96, freqEnd: 58, dur: 0.45, gain: 0.16, when: delay, pan, bus: bp });
        this._noise({ dur: 0.24, gain: 0.15, type: 'lowpass', freq: 380, when: delay, pan, bus: bp });
      }
    });
    const total = 0.5 + clip.length * 0.43;
    bus.gain.setValueAtTime(out, t + total - 0.1);
    bus.gain.exponentialRampToValueAtTime(0.0001, t + total + 0.25);
    this._noise({ dur: 0.08, gain: 0.06, type: 'highpass', freq: 2200, when: total + 0.05 });
    this.echoTimer = window.setTimeout(() => { try { bus.disconnect(); bp.disconnect(); dist.disconnect(); } catch (_) {} }, (total + 1) * 1000);
  }
  stopEcho() {
    if (this.echoTimer) { clearTimeout(this.echoTimer); this.echoTimer = null; }
  }

  // Short acoustic cue the Bent uses to answer light: vent through its seams.
  creak(pan = 0) {
    this._tone({ type: 'sawtooth', freq: 146, freqEnd: 88, dur: 0.6, gain: 0.035, filter: 680, pan, attack: 0.08 });
    this._noise({ dur: 0.5, gain: 0.035, type: 'bandpass', freq: 520, freqEnd: 310, q: 4, pan });
  }
}
