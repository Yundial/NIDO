/* Nido – musiche di sottofondo generate al momento (nessun file audio da scaricare) e piccoli suoni */
'use strict';

const TRACKS = {
  notte:    { label: 'Notte in casa',  desc: 'Accordi morbidi e arpeggio lento (base)' },
  carillon: { label: 'Carillon',       desc: 'Melodia da carillon, dolce' },
  lofi:     { label: 'Lo-fi cucina',   desc: 'Accordi caldi con un ritmo leggero' },
  pioggia:  { label: 'Pioggia sul tetto', desc: 'Pioggia e un tappeto di suono' },
  mattina:  { label: 'Mattina',        desc: 'Arpeggi luminosi e allegri' },
};

const note = (n) => 440 * Math.pow(2, (n - 69) / 12);

const Music = {
  ctx: null, master: null, musicGain: null, sfxGain: null, timer: null, playing: false, track: null, beat: 0, nextT: 0, noiseBuf: null, rain: null,

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain(); this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = .5; this.sfxGain.connect(this.master);
    // riverbero semplice con delay
    this.delay = this.ctx.createDelay(); this.delay.delayTime.value = .33;
    this.fb = this.ctx.createGain(); this.fb.gain.value = .32;
    this.wet = this.ctx.createGain(); this.wet.gain.value = .28;
    this.delay.connect(this.fb); this.fb.connect(this.delay); this.delay.connect(this.wet); this.wet.connect(this.musicGain);
    const len = this.ctx.sampleRate * 2; this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.setVolume(Local.data.settings.volume);
  },
  setVolume(v) { if (this.musicGain) this.musicGain.gain.setTargetAtTime(v * .6, this.ctx.currentTime, .1); },

  tone(freq, t, dur, { type = 'sine', vol = .1, attack = .02, release = .4, filter = 0, to = this.musicGain, wet = true } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur - release)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    let last = g;
    o.connect(g);
    if (filter) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; g.connect(f); last = f; }
    last.connect(to); if (wet && to === this.musicGain) last.connect(this.delay);
    o.start(t); o.stop(t + dur + .05);
  },
  noise(t, dur, { vol = .05, freq = 6000, type = 'highpass', to = this.musicGain } = {}) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(to); s.start(t); s.stop(t + dur + .02);
  },
  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .18);
    g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
    o.connect(g); g.connect(this.musicGain); o.start(t); o.stop(t + .3);
  },

  /* ogni brano: bpm e una funzione che suona il passo n */
  patterns: {
    notte: { bpm: 66, step(n, t, sp) {
      const prog = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
      const ch = prog[Math.floor(n / 16) % 4];
      if (n % 16 === 0) ch.forEach(m => this.tone(note(m), t, sp * 16, { type: 'triangle', vol: .035, attack: 1.2, release: 2, filter: 1400 }));
      if (n % 2 === 0) { const arp = [0, 1, 2, 3, 2, 1, 3, 2][(n / 2) % 8]; this.tone(note(ch[arp] + 12), t, sp * 3, { vol: .045, attack: .01, release: .8 }); }
      if (n % 16 === 0) this.tone(note(ch[0] - 12), t, sp * 16, { vol: .06, attack: .3, release: 1.5, filter: 400 });
    } },
    carillon: { bpm: 84, step(n, t, sp) {
      const scale = [72, 74, 76, 79, 81, 84, 86, 88];
      this._w = this._w ?? 3;
      if (n % 2 === 0) { this._w = Math.max(0, Math.min(scale.length - 1, this._w + [-1, 1, 1, -1, 2, -2, 0][Math.floor(Math.random() * 7)])); const f = note(scale[this._w]); this.tone(f, t, 1.6, { vol: .05, attack: .005, release: 1.4 }); this.tone(f * 4.2, t, .5, { vol: .008, attack: .003, release: .4 }); }
      if (n % 8 === 0) this.tone(note([48, 53, 55, 50][Math.floor(n / 8) % 4]), t, sp * 8, { type: 'triangle', vol: .04, attack: .4, release: 1, filter: 600 });
    } },
    lofi: { bpm: 78, step(n, t, sp) {
      const prog = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]];
      const ch = prog[Math.floor(n / 16) % 4];
      if (n % 16 === 0) ch.forEach(m => this.tone(note(m), t, sp * 15, { type: 'sawtooth', vol: .016, attack: .08, release: 1, filter: 900 }));
      if (n % 16 === 0 || n % 16 === 10) this.kick(t);
      if (n % 8 === 4) this.noise(t, .16, { vol: .06, freq: 1800, type: 'bandpass' });
      if (n % 2 === 0) this.noise(t + (n % 4 === 2 ? sp * .12 : 0), .04, { vol: .02, freq: 7000 });
      if (n % 4 === 0 && Math.random() < .55) this.tone(note(ch[Math.floor(Math.random() * 4)] + 12), t, sp * 2, { vol: .03, attack: .01, release: .3, filter: 2500 });
    } },
    pioggia: { bpm: 60, step(n, t, sp) {
      if (n % 2 === 0) this.noise(t, sp * 2.2, { vol: .035, freq: 1200, type: 'lowpass' });
      if (Math.random() < .5) this.noise(t + Math.random() * sp, .03, { vol: .025, freq: 5000 });
      const prog = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60]];
      if (n % 32 === 0) prog[Math.floor(n / 32) % 4].forEach(m => this.tone(note(m), t, sp * 32, { type: 'triangle', vol: .03, attack: 3, release: 3, filter: 900 }));
    } },
    mattina: { bpm: 96, step(n, t, sp) {
      const prog = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]];
      const ch = prog[Math.floor(n / 16) % 4];
      const seq = [0, 2, 1, 3, 2, 1, 3, 2];
      this.tone(note(ch[seq[n % 8]] + (n % 16 > 7 ? 12 : 0)), t, sp * 2, { type: 'triangle', vol: .04, attack: .005, release: .3 });
      if (n % 8 === 0) this.tone(note(ch[0] - 12), t, sp * 8, { vol: .06, attack: .05, release: .8, filter: 500 });
    } },
  },

  play(trackId) {
    this.ensure(); if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.track = TRACKS[trackId] ? trackId : 'notte';
    this._w = undefined;
    if (this.playing) return;
    this.playing = true; this.beat = 0; this.nextT = this.ctx.currentTime + .1;
    this.timer = setInterval(() => this.tick(), 50);
  },
  tick() {
    const p = this.patterns[this.track]; const sp = 60 / p.bpm / 2;
    while (this.nextT < this.ctx.currentTime + .25) { try { p.step.call(this, this.beat, this.nextT, sp); } catch (e) {} this.beat++; this.nextT += sp; }
  },
  stop() { this.playing = false; clearInterval(this.timer); },
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
  resume() { if (this.ctx && Local.data.settings.music && this.playing) this.ctx.resume(); },
};

const Sound = {
  ok() { return Local.data?.settings?.sfx && Music.ctx && Music.ctx.state === 'running'; },
  tap() { if (Local.data?.settings?.sfx && navigator.vibrate) navigator.vibrate(8); if (!this.ok()) return; Music.tone(880, Music.ctx.currentTime, .06, { vol: .05, attack: .002, release: .05, to: Music.sfxGain, wet: false }); },
  whoosh() { if (!this.ok()) return; Music.noise(Music.ctx.currentTime, .35, { vol: .05, freq: 1500, type: 'bandpass', to: Music.sfxGain }); },
  success() { if (!this.ok()) return; const t = Music.ctx.currentTime;[72, 76, 79].forEach((m, i) => Music.tone(note(m), t + i * .08, .3, { vol: .06, attack: .005, release: .25, to: Music.sfxGain, wet: false })); },
};
