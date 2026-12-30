// All sound is synthesised: short effects plus a small step sequencer for music.
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const MINOR = [0, 2, 3, 5, 7, 8, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
// lead: one string per bar, 8 eighth notes, scale degree 0-9 (7 = octave), '-' holds, '.' rests.
const SONGS = {
  menu: { bpm: 76, root: 50, scale: DORIAN, chords: [0, 5, 3, 4], arp: '0247 4202', arpWave: 'triangle', bass: 'x.......', drums: 0, lead: ['4---2---', '7---6-4-', '5---3---', '4-------', '4---2-4-', '7-8-9---', '7-5-3---', '2-------'], leadWave: 'sine' },
  crypt: { bpm: 116, root: 50, scale: MINOR, chords: [0, 5, 2, 6, 0, 3, 5, 4], arp: '0424 7424', arpWave: 'square', bass: 'x.xx.x.x', drums: 1, lead: ['4-2-0-2-', '4---5-4-', '2-4-6---', '6-5-4-2-', '7---6-4-', '5-4-3---', '5-6-7-5-', '4-------'], leadWave: 'square' },
  frost: { bpm: 108, root: 54, scale: DORIAN, chords: [0, 3, 6, 4, 0, 5, 3, 4], arp: '0479 7472', arpWave: 'triangle', bass: 'x...x.x.', drums: 2, lead: ['7---9---', '8-7-5---', '6---8-6-', '4-------', '7-9-7-4-', '5---7---', '5-4-3-1-', '2---4---'], leadWave: 'triangle' },
  forge: { bpm: 132, root: 52, scale: PHRYG, chords: [0, 1, 0, 6, 0, 1, 3, 1], arp: '0040 2070', arpWave: 'sawtooth', bass: 'xxx.xx.x', drums: 3, lead: ['0-1-0---', '3-1-0---', '4-5-4-3-', '1-------', '7---5-4-', '5-4-3-1-', '3-4-5-7-', '8---7---'], leadWave: 'sawtooth' },
  throne: { bpm: 124, root: 49, scale: HARM, chords: [0, 5, 3, 4, 0, 2, 5, 4], arp: '0492 7294', arpWave: 'triangle', bass: 'x..xx.x.', drums: 3, lead: ['7---9-8-', '7---5---', '3-5-7---', '6---4---', '7-9-8-7-', '9---7-5-', '5-7-6-5-', '4---6---'], leadWave: 'square' },
  boss: { bpm: 150, root: 48, scale: HARM, chords: [0, 0, 5, 4, 0, 3, 5, 4], arp: '0724 7427', arpWave: 'square', bass: 'xxxxxxxx', drums: 4, lead: ['7-7-4-2-', '4-5-4---', '5-7-9-7-', '6---4---', '7-9-7-4-', '3-5-7-5-', '5-4-5-7-', '6-8-6-4-'], leadWave: 'sawtooth' },
};
const DRUMS = [null, { k: 'x...x...', s: '..x...x.', h: 'x.x.x.x.' }, { k: 'x.....x.', s: '....x...', h: '..x...x.' }, { k: 'x.x.x.x.', s: '..x...x.', h: 'xxxxxxxx' }, { k: 'x.xxx.x.', s: '..x...xx', h: 'xxxxxxxx' }];

class AudioSys {
  constructor() { this.ctx = null; this.vol = { sfx: 0.7, music: 0.5 }; this.last = {}; this.song = null; this.combo = 0; this.comboT = 0; this.level = 0; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { this.setup(new A()); } catch { this.ctx = null; return; }
    setInterval(() => this.tick(), 30);
  }
  setup(ctx) {
    this.ctx = ctx; const c = this.comp = ctx.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 6; c.release.value = 0.2;
    // soft clipper: however many sounds overlap, the output stays below full scale
    const sh = ctx.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 1.0; cv[i] = Math.tanh(x * 1.6) * 0.92; } sh.curve = cv; const pre = ctx.createGain(); pre.gain.value = 0.62; c.connect(pre); pre.connect(sh); sh.connect(ctx.destination);
    this.sfxG = ctx.createGain(); this.musG = ctx.createGain(); this.sfxG.connect(c); this.musG.connect(c);
    const d = ctx.createDelay(1), f = ctx.createGain(), w = ctx.createGain(); d.delayTime.value = 0.31; f.gain.value = 0.32; w.gain.value = 0.28; d.connect(f); f.connect(d); d.connect(w); w.connect(this.musG); this.echo = d;
    const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), D = n.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = Math.random() * 2 - 1; this.nb = n; this.setVol();
  }
  setVol() { if (!this.ctx) return; this.sfxG.gain.value = this.vol.sfx * 3; this.musG.gain.value = this.vol.music * 0.95; }

  tone(wave, f0, f1, dur, vol, at = 0, out) {
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = wave; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(out || this.sfxG); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol, f0, f1, at = 0, type = 'lowpass', out) {
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(out || this.sfxG); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  }
  play(name, a) {
    if (!this.ctx || this.vol.sfx <= 0 || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, gap = { hit: 0.045, kill: 0.05, gem: 0.04, bolt: 0.06, dagger: 0.06, strike: 0.07, boom: 0.08, eshoot: 0.1, spin: 0.12, fall: 0.07, vent: 0.4, claw: 0.06, slash: 0.08, coin: 0.05 }[name] || 0.02;
    if (now - (this.last[name] || -1) < gap) return; this.last[name] = now;
    const r = 0.94 + Math.random() * 0.12;
    switch (name) {
      case 'hit': this.noise(0.06, 0.26, 2600 * r, 700); this.tone('square', 190 * r, 90, 0.06, 0.12); break;
      case 'crit': this.tone('square', 520 * r, 180, 0.09, 0.13); break;
      case 'kill': this.tone('square', 260 * r, 60, 0.13, 0.22); this.noise(0.1, 0.26, 1500, 300); break;
      case 'gem': this.combo = now - this.comboT < 0.6 ? Math.min(this.combo + 1, 16) : 0; this.comboT = now; this.tone('triangle', midi(76 + [0, 2, 4, 7, 9][this.combo % 5] + 12 * Math.floor(this.combo / 5 / 2)), midi(83), 0.1, 0.3); break;
      case 'coin': this.tone('square', 1050, 1050, 0.05, 0.13); this.tone('square', 1570, 1570, 0.12, 0.13, 0.05); break;
      case 'slash': this.noise(0.16, 0.26, 900 * r, 4200, 0, 'bandpass'); break;
      case 'bolt': this.tone('sine', 780 * r, 330, 0.13, 0.12); break;
      case 'dagger': this.noise(0.07, 0.14, 5200 * r, 2600, 0, 'highpass'); break;
      case 'axe': this.noise(0.2, 0.18, 500 * r, 1400, 0, 'bandpass'); break;
      case 'orbit': this.tone('triangle', 260, 520, 0.18, 0.1); break;
      case 'flask': this.tone('sine', 300 * r, 620, 0.14, 0.09); break;
      case 'ray': this.tone('sawtooth', 880, 440, 0.5, 0.05); this.tone('sine', 1320, 990, 0.6, 0.08); break;
      case 'nova': this.noise(0.4, 0.2, 6000, 900, 0, 'highpass'); this.tone('sine', 1250, 420, 0.35, 0.09); break;
      case 'strike': this.noise(0.24, 0.32, 5200, 280); this.tone('sawtooth', 160 * r, 45, 0.18, 0.13); break;
      case 'boom': this.noise(0.32, 0.36, 1300 * r, 90); this.tone('sine', 130 * r, 38, 0.3, 0.3); break;
      case 'claw': this.tone('sine', 640 * r, 950, 0.08, 0.07); break;
      case 'eshoot': this.tone('sawtooth', 330 * r, 170, 0.12, 0.06); break;
      case 'hurt': this.tone('sawtooth', 210, 70, 0.24, 0.26); this.noise(0.16, 0.3, 1000, 200); break;
      case 'dash': this.noise(0.18, 0.24, 700, 3600, 0, 'bandpass'); break;
      case 'pot': this.noise(0.13, 0.26, 3400, 900, 0, 'bandpass'); this.tone('square', 420 * r, 140, 0.07, 0.07); break;
      case 'heart': [67, 72, 76].forEach((n, i) => this.tone('triangle', midi(n), midi(n), 0.16, 0.16, i * 0.06)); break;
      case 'level': [62, 66, 69, 74, 78].forEach((n, i) => this.tone('square', midi(n), midi(n), 0.22, 0.09, i * 0.06)); break;
      case 'chest': [57, 62, 66, 69, 74, 78, 81].forEach((n, i) => { this.tone('square', midi(n), midi(n), 0.26, 0.09, i * 0.085); this.tone('triangle', midi(n + 12), midi(n + 12), 0.3, 0.09, i * 0.085); }); break;
      case 'evolve': [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((n, i) => { this.tone('sawtooth', midi(n), midi(n), 0.5, 0.06, i * 0.07); this.tone('square', midi(n + 7), midi(n + 7), 0.4, 0.04, i * 0.07); }); this.noise(0.9, 0.14, 500, 8000, 0, 'bandpass'); break;
      case 'boss': [0, 0.42, 0.84].forEach(d => { this.tone('sawtooth', 82, 58, 0.4, 0.26, d); this.tone('square', 123, 87, 0.38, 0.1, d); }); this.noise(1.2, 0.2, 240, 90); break;
      case 'swarm': this.tone('sawtooth', 196, 147, 0.5, 0.13); this.tone('sawtooth', 208, 156, 0.5, 0.1); break;
      case 'altar': [69, 76, 81].forEach((n, i) => this.tone('sine', midi(n), midi(n), 0.6, 0.12, i * 0.13)); break;
      case 'altarDone': [62, 69, 74, 78, 81].forEach((n, i) => this.tone('triangle', midi(n), midi(n), 0.5, 0.15, i * 0.09)); break;
      case 'bosskill': this.noise(1.3, 0.5, 2200, 50); this.tone('sine', 150, 28, 1.1, 0.42); [50, 57, 62, 69].forEach((n, i) => this.tone('sawtooth', midi(n), midi(n), 0.8, 0.07, 0.35 + i * 0.1)); break;
      case 'bomb': this.noise(0.9, 0.5, 3200, 50); this.tone('sine', 110, 26, 0.8, 0.4); break;
      case 'magnet': this.tone('sine', 220, 990, 0.4, 0.17); break;
      case 'fuse': this.tone('square', 900, 1300, 0.16, 0.06); break;
      case 'jump': this.tone('sine', 120, 330, 0.3, 0.2); break;
      case 'dead': [62, 58, 55, 50, 43].forEach((n, i) => this.tone('sawtooth', midi(n), midi(n) * 0.98, 0.5, 0.12, i * 0.19)); break;
      case 'win': [62, 66, 69, 74, 69, 74, 78, 81, 86].forEach((n, i) => { this.tone('square', midi(n), midi(n), 0.34, 0.09, i * 0.13); this.tone('triangle', midi(n - 12), midi(n - 12), 0.4, 0.14, i * 0.13); }); break;
      case 'ult': [38, 50, 57, 62, 69, 74].forEach((n, i) => this.tone('sawtooth', midi(n), midi(n + 12), 0.55, 0.1, i * 0.035)); this.noise(0.8, 0.34, 300, 7000, 0, 'bandpass'); this.tone('sine', 90, 34, 0.7, 0.35); break;
      case 'ultReady': [81, 86, 93].forEach((n, i) => this.tone('triangle', midi(n), midi(n), 0.25, 0.13, i * 0.07)); break;
      case 'spin': this.noise(0.14, 0.2, 1200 * r, 3600, 0, 'bandpass'); break;
      case 'fall': this.noise(0.08, 0.15, 4200 * r, 1400, 0, 'bandpass'); break;
      case 'ultWave': this.noise(0.5, 0.3, 1800, 120); this.tone('sine', 220, 60, 0.45, 0.2); break;
      case 'shellUp': this.tone('sine', 660, 990, 0.25, 0.12); break;
      case 'shellBreak': this.noise(0.25, 0.3, 6000, 1500); this.tone('triangle', 1300, 500, 0.3, 0.16); break;
      case 'rift': this.tone('sine', 300, 1500, 0.28, 0.2); this.noise(0.25, 0.14, 600, 4000); break;
      case 'vent': this.noise(0.7, 0.12, 900, 200); break;
      case 'thief': [88, 91, 88, 93].forEach((n, i) => this.tone('square', midi(n), midi(n), 0.08, 0.07, i * 0.08)); break;
      case 'thiefDead': [74, 78, 81, 86, 90].forEach((n, i) => this.tone('square', midi(n), midi(n), 0.14, 0.08, i * 0.05)); break;
      case 'click': this.tone('square', 520, 640, 0.045, 0.07); break;
      case 'buy': [72, 79].forEach((n, i) => this.tone('square', midi(n), midi(n), 0.14, 0.09, i * 0.07)); break;
      case 'no': this.tone('square', 170, 130, 0.14, 0.09); break;
      case 'ach': [74, 78, 81, 86].forEach((n, i) => this.tone('triangle', midi(n), midi(n), 0.3, 0.14, i * 0.08)); break;
    }
  }
  on(e) {
    switch (e[0]) {
      case 'hit': if (!e[5]) this.play(e[4] ? 'crit' : 'hit'); break;
      case 'kill': this.play(e[5] ? 'bosskill' : 'kill'); break;
      case 'shoot': this.play(e[1]); break;
      case 'arc': case 'beam': this.play('strike'); break;
      case 'chest': this.play(e[3] ? 'evolve' : 'chest'); break;
      case 'elite': this.play('swarm'); break;
      case 'blink': this.play('dash'); break;
      case 'charge': case 'breath': this.play('axe'); break;
      case 'rage': case 'revive': this.play('bomb'); break;
      case 'won': this.play('win'); break;
      default: this.play(e[0]);
    }
  }

  // ---------- music ----------
  music(name) { if (this.song === name) return; this.song = name; this.stepI = 0; this.next = 0; }
  tick() {
    const c = this.ctx; if (!c || !this.song || this.vol.music <= 0 || c.state !== 'running' || document.hidden) { this.next = 0; return; }
    const S = SONGS[this.song], d = 30 / S.bpm / 2; // sixteenth notes
    if (!this.next || this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.16) { this.stepNote(S, this.stepI++, this.next, d); this.next += d; }
  }
  note(wave, n, t, dur, vol, cut, echo) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = wave; o.frequency.value = midi(n); f.type = 'lowpass'; f.frequency.value = cut;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2)); g.gain.setValueAtTime(vol * 0.8, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(f); f.connect(g); g.connect(this.musG); if (echo) g.connect(this.echo); o.start(t); o.stop(t + dur + 0.03);
  }
  stepNote(S, i, t, d) {
    const bar = Math.floor(i / 16), s = i % 16, e = s >> 1, chord = S.chords[bar % S.chords.length], deg = k => S.root + S.scale[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7), L = this.level, at = t - this.ctx.currentTime;
    if (s === 0) for (const k of [0, 2, 4]) this.note('sawtooth', deg(chord + k) , t, d * 15.5, 0.05, 520 + L * 160); // pad
    if (s % 2 === 0) {
      const a = S.arp.replace(' ', '')[e]; this.note(S.arpWave, deg(chord + +a) + 12, t, d * 1.7, S.arpWave === 'triangle' ? 0.15 : 0.055, 2300, true);
      if (S.bass[e] === 'x') this.note('triangle', deg(chord) - 24 + (e === 7 ? 12 : 0), t, d * 1.8, 0.4, 700);
      if (L > 0 || S.drums === 0) { // melody enters as the run heats up, eight bars on, eight bars off
        const row = S.lead[bar % 8], ch = row[e]; if (ch >= '0' && ch <= '9' && (bar % 16 < 8 || L > 1)) { let n = 1; while (row[e + n] === '-') n++; this.note(S.leadWave, deg(+ch) + 12, t, d * 2 * n * 0.95, S.leadWave === 'sine' || S.leadWave === 'triangle' ? 0.2 : 0.075, 1900, true); }
      }
    }
    const D = DRUMS[S.drums]; if (!D) return;
    if (s % 2 === 0) {
      if (D.k[e] === 'x') { this.tone('sine', 140, 42, 0.16, 0.6, Math.max(0, at), this.musG); }
      if (L > 0 && D.s[e] === 'x') this.noise(0.13, 0.26, 2600, 900, Math.max(0, at), 'bandpass', this.musG);
      if (D.h[e] === 'x') this.noise(0.04, 0.09, 8000, 8000, Math.max(0, at), 'highpass', this.musG);
    } else if (L > 1) this.noise(0.03, 0.05, 9000, 9000, Math.max(0, at), 'highpass', this.musG);
  }
}
