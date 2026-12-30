// Draws the world into a low resolution buffer, then scales it up by a whole number.
const THEMES = [
  { base: [66, 58, 80], gap: '#262033', accents: ['#4f6148', '#41533f'], dark: '10,6,22', amb: 0.62, torch: '#ff9a3c', motes: '#c9b8e8', solids: { pillar: 'pillar', tomb: 'tomb' } },
  { base: [82, 112, 142], gap: '#33506e', accents: ['#a8cadd', '#c9e2ee'], dark: '6,16,40', amb: 0.5, torch: '#6fd8ff', motes: '#ffffff', solids: { pillar: 'pillar', tomb: 'crystal' } },
  { base: [68, 50, 54], gap: '#1f1418', accents: ['#2c1d20', '#54393a'], dark: '20,4,6', amb: 0.6, torch: '#ff6a2a', motes: '#ffb04a', solids: { pillar: 'spike', tomb: 'pillar' } },
  { base: [58, 56, 104], gap: '#0a0716', accents: ['#6f58b8', '#4a86a8'], dark: '6,4,20', amb: 0.56, torch: '#a878ff', motes: '#bfe8ff', solids: { pillar: 'pillar', tomb: 'crystal' } },
];
const BULLET_COL = { arrow: '#ebe2c6', ice: '#8ae6f2', fireball: '#ff9a3c', goo: '#9cf06a', soul: '#c98cff', venom: '#d47cf0', void: '#5ce0d8' };
const BOOM_COL = { fire: ['#ffd85e', '#f2922e', '#b8551f'], meteor: ['#fff3c0', '#ff9a3c', '#c9402a'], arcane: ['#f6e8ff', '#b98cf0', '#5e3488'], soul: ['#e6ffff', '#8ae6f2', '#4aa7c4'], slam: ['#ffffff', '#c8c4d2', '#8d88a0'], ice: ['#ffffff', '#8ae6f2', '#4f8fe0'], fireball: ['#fff3c0', '#ff9a3c', '#c9402a'], goo: ['#e6ffc0', '#74cf4f', '#3a7a37'], venom: ['#ffe0ff', '#a764d8', '#5e3488'], void: ['#eafffb', '#5ce0d8', '#4a3aa0'] };
BOOM_COL.holy = ['#ffffff', '#ffe98a', '#c99a35'];
BOOM_COL.none = BOOM_COL.slam; // charges have no blast of their own
const KILL_COL = { bat: '#a764d8', slime: '#74cf4f', slimelet: '#74cf4f', skeleton: '#ebe2c6', archer: '#ebe2c6', zombie: '#74cf4f', ghost: '#f6f1e4', spider: '#93603a', wolf: '#c8c4d2', wisp: '#8ae6f2', yeti: '#f6f1e4', imp: '#de4a3c', bomber: '#f2922e', thief: '#ffd85e', cultist: '#de4a3c', armor: '#8d88a0' };

const FONT = {
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'],
  5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'], '+': ['000', '010', '111', '010', '000'], '-': ['000', '000', '111', '000', '000'],
};

class Renderer {
  constructor(canvas) {
    this.cv = canvas; this.g2 = canvas.getContext('2d', { alpha: false });
    this.buf = mkCanvas(10, 10); this.g = this.buf.getContext('2d', { alpha: false });
    this.light = mkCanvas(4, 4); this.lg = this.light.getContext('2d');
    this.parts = []; this.fx = []; this.nums = []; this.glyphs = {}; this.glows = {}; this.floors = new Map();
    this.shake = 0; this.t = 0; this.flash = 0; this.flashC = '#fff'; this.cam = { x: 0, y: 0 }; this.opts = { shake: true, numbers: true };
    this.motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random(), p: Math.random() * TAU }));
    this.resize();
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), W = Math.max(64, Math.round(innerWidth * dpr)), H = Math.max(64, Math.round(innerHeight * dpr));
    this.cv.width = W; this.cv.height = H;
    const s = this.scale = Math.max(1, Math.round(Math.min(H / 290, W / 235)));
    this.w = Math.ceil(W / s); this.h = Math.ceil(H / s);
    this.buf.width = this.w; this.buf.height = this.h;
    this.light.width = Math.ceil(this.w / 4) + 1; this.light.height = Math.ceil(this.h / 4) + 1;
    this.vig = null;
  }
  reset(G) { this.G = G; this.th = THEMES[G.stageIdx]; this.parts.length = this.fx.length = this.nums.length = 0; this.floors.clear(); this.shake = 0; this.cam.x = G.P.x; this.cam.y = G.P.y; this.slow = 0; }

  glow(col, r) {
    const k = col + r; let c = this.glows[k];
    if (!c) {
      c = mkCanvas(r * 2, r * 2); const g = c.getContext('2d'), [R, G, B] = hexRgb(col), q = g.createRadialGradient(r, r, 0, r, r, r);
      q.addColorStop(0, `rgba(${R},${G},${B},1)`); q.addColorStop(0.35, `rgba(${R},${G},${B},.5)`); q.addColorStop(1, `rgba(${R},${G},${B},0)`);
      g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); this.glows[k] = c;
    }
    return c;
  }
  addGlow(x, y, r, col, a) { const g = this.g; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(this.glow(col, 32), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }

  // ---------- floor ----------
  floor(c) {
    const key = c.cx * 100003 + c.cy; let f = this.floors.get(key);
    if (f) return f;
    if (this.floors.size > 40) this.floors.delete(this.floors.keys().next().value);
    const T = this.th, R = makeRng(c.seed), st = this.G.stageIdx, N = CHUNK / 16;
    f = mkCanvas(CHUNK, CHUNK); const g = f.getContext('2d'); g.fillStyle = T.gap; g.fillRect(0, 0, CHUNK, CHUNK);
    const occ = new Uint8Array(N * N), px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const noise = (x, y) => { const s = 96, i = Math.floor(x / s), j = Math.floor(y / s), u = x / s - i, v = y / s - j, q = (a, b) => (hash2(a, b, this.G.seed) % 1000) / 1000; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
    const rgb = (k, a = [0, 0, 0]) => `rgb(${T.base.map((v, i) => clamp(v * k + a[i], 0, 255) | 0).join()})`;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (occ[j * N + i]) continue;
      let w = 1, h = 1; const r = R();
      if (r < 0.3 && i + 1 < N && !occ[j * N + i + 1]) { w = 2; if (r < 0.17 && j + 1 < N) h = 2; } else if (r < 0.42 && j + 1 < N) h = 2;
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) occ[(j + b) * N + i + a] = 1;
      const n = noise(c.cx * CHUNK + i * 16, c.cy * CHUNK + j * 16), k = 0.72 + n * 0.34 + R.range(-0.05, 0.05), X = i * 16, Y = j * 16, W = w * 16 - 1, H = h * 16 - 1;
      if (st === 3 && n < 0.36 && R.chance(0.6)) { // missing slab: stars below
        px(X, Y, W, H, '#07040f'); px(X, Y, W, 2, '#1d1838'); for (let q = 0; q < w * h * 4; q++) px(X + R.int(1, W - 2), Y + R.int(3, H - 2), 1, 1, R.pick(['#ffffff', '#8ae6f2', '#c98cff', '#5a4a90', '#5a4a90'])); continue;
      }
      px(X, Y, W, H, rgb(k)); px(X, Y, W, 1, rgb(k * 1.16)); px(X, Y, 1, H, rgb(k * 1.1)); px(X, Y + H - 1, W, 1, rgb(k * 0.84)); px(X + W - 1, Y, 1, H, rgb(k * 0.88));
      for (let q = 0; q < w * h * 3; q++) px(X + R.int(1, W - 3), Y + R.int(1, H - 3), R.int(1, 2), 1, rgb(k * R.pick([0.88, 1.08])));
      if (R.chance(0.13)) { // crack
        let x = X + R.int(3, W - 4), y = Y + 1; const hot = st === 2 && R.chance(0.6);
        for (; y < Y + H - 2; y++) { px(x, y, 1, 1, hot ? R.pick(['#ff7a2a', '#e0501e', '#ffb04a']) : rgb(k * 0.6)); if (hot && R.chance(0.5)) px(x + R.pick([-1, 1]), y, 1, 1, '#8a2f18'); if (R.chance(0.6)) x = clamp(x + R.pick([-1, 1]), X + 1, X + W - 2); }
      }
      if (n > (st === 1 ? 0.5 : 0.66) && st !== 2) for (let q = 0; q < (n - 0.4) * 34 * w * h; q++) px(X + R.int(0, W - 2), Y + R.int(0, H - 2), R.int(1, 3), R.int(1, 2), R.pick(T.accents));
      if (st === 2 && n < 0.3) for (let q = 0; q < 8 * w * h; q++) px(X + R.int(0, W - 2), Y + R.int(0, H - 1), R.int(1, 3), 1, R.pick(T.accents));
    }
    for (let i = R.int(0, 3); i > 0; i--) { const s = spr(R.pick(st === 1 ? ['bones', 'skull'] : ['skull', 'bones', 'bones'])); g.globalAlpha = 0.75; g.drawImage(s, R.int(4, 240), R.int(4, 240)); g.globalAlpha = 1; }
    this.floors.set(key, f); return f;
  }

  // ---------- particles and event driven effects ----------
  part(x, y, vx, vy, life, c, s = 1, o) { if (this.parts.length < 700) this.parts.push(Object.assign({ x, y, vx, vy, life, max: life, c, s, g: 0, d: 2.5 }, o)); }
  burst(x, y, n, sp, cols, life = 0.5, s = 2, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.8); this.part(x, y, Math.cos(a) * v, Math.sin(a) * v, life * (0.5 + Math.random() * 0.7), cols[(Math.random() * cols.length) | 0], 1 + ((Math.random() * s) | 0), o); } }
  num(x, y, txt, c, big) { if (this.nums.length > 90) this.nums.shift(); this.nums.push({ x: x + (Math.random() - 0.5) * 8, y, txt: String(txt), c, big, t: 0 }); }
  kick(v) { if (this.opts.shake) this.shake = Math.max(this.shake, v); }
  on(e) {
    const [k, x, y] = e;
    switch (k) {
      case 'hit': if (this.opts.numbers && Math.random() < (e[4] ? 1 : e[5] ? 0.5 : 1) * clamp(1.6 - this.nums.length / 40, 0.15, 1)) this.num(x, y - 4, e[3], e[4] ? 'crit' : 'white', e[4]); if (!e[5]) this.burst(x, y, e[4] ? 5 : 2, 70, ['#fff', '#ffe9a8'], 0.22, 1); break;
      case 'kill': {
        const c = KILL_COL[e[3]] || '#c98cff';
        if (e[5]) { this.kick(9); this.flash = 0.35; this.flashC = '#fff'; this.slow = 0.9; for (let i = 0; i < 5; i++) this.fx.push({ k: 'boom', x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 50, r: 40, t: -i * 0.12, T: 0.45, cols: BOOM_COL.meteor }); this.burst(x, y, 90, 190, [c, '#fff', '#ffd85e'], 1.1, 3); }
        else { this.burst(x, y, e[4] ? 34 : 7, e[4] ? 130 : 65, [c, c, '#fff'], 0.45, 2); if (e[4]) this.kick(3); }
        break;
      }
      case 'slash': this.fx.push({ k: 'slash', a: e[3], r: e[4], half: e[5], evo: e[6], dir: e[7] % 2 ? -1 : 1, t: 0, T: 0.2 }); break;
      case 'boom': if (e[4] === 'none') break; this.fx.push({ k: 'boom', x, y, r: e[3], t: 0, T: 0.32, cols: BOOM_COL[e[4]] || BOOM_COL.fire }); this.burst(x, y, Math.min(16, 4 + e[3] / 4), e[3] * 3, BOOM_COL[e[4]] || BOOM_COL.fire, 0.45, 2); if (e[4] === 'meteor' || e[4] === 'slam') this.kick(4); break;
      case 'beam': if (e[6] === 'none') break; this.fx.push({ k: 'beam', x, y, a: e[3], len: e[4], w: e[5], t: 0, T: 0.28, cols: BOOM_COL[e[6]] || BOOM_COL.fire }); this.kick(3); break;
      case 'strike': this.fx.push({ k: 'bolt', x, y, x0: x + (Math.random() - 0.5) * 50, y0: y - 190, t: 0, T: 0.2, s: Math.random() * 1e6 | 0 }); this.burst(x, y, 6, 90, ['#fff', '#ffe98a', '#8ae6f2'], 0.3, 1); break;
      case 'arc': this.fx.push({ k: 'bolt', x: e[3], y: e[4], x0: x, y0: y, t: 0, T: 0.2, s: Math.random() * 1e6 | 0 }); break;
      case 'nova': this.fx.push({ k: 'nova', r: e[3], evo: e[4], t: 0, T: 0.5 }); break;
      case 'claw': this.burst(x, y, 3, 50, ['#8ae6f2', '#fff'], 0.25, 1); break;
      case 'leech': this.burst(x, y, 3, 30, ['#de4a3c', '#ff8a7a'], 0.5, 1, { g: -60 }); break;
      case 'gem': this.part(x, y, 0, -20, 0.2, '#fff', 2); break;
      case 'coin': this.burst(x, y, 3, 40, ['#ffd85e'], 0.3, 1); this.num(x, y - 8, '+' + e[3], 'gold'); break;
      case 'heart': this.burst(x, y, 12, 50, ['#ff8a7a', '#de4a3c'], 0.6, 2, { g: -50 }); if (e[3] > 0) this.num(x, y - 12, '+' + e[3], 'green', 1); break;
      case 'hurt': this.kick(5); this.flash = 0.22; this.flashC = '#c01818'; this.num(x, y - 14, '-' + e[3], 'red', 1); this.burst(x, y, 10, 90, ['#de4a3c', '#8e2638'], 0.4, 2); break;
      case 'level': this.fx.push({ k: 'level', t: 0, T: 0.7 }); this.burst(x, y, 24, 110, ['#ffd85e', '#fff', '#8ae6f2'], 0.7, 2); break;
      case 'dash': for (let i = 0; i < 5; i++) this.fx.push({ k: 'ghost', t: -i * 0.03, T: 0.28 }); this.burst(x, y, 8, 40, ['#c8c4d2', '#8d88a0'], 0.4, 2); break;
      case 'pot': this.burst(x, y, 10, 80, ['#b8551f', '#f2922e', '#573722'], 0.45, 2, { g: 160 }); break;
      case 'blinkS': this.burst(x, y, 7, 60, ['#5ce0d8', '#5e3488', '#a764d8'], 0.4, 2); break;
      case 'shellUp': this.burst(x, y, 14, 60, ['#8ab8f0', '#fff'], 0.5, 1); break;
      case 'shellBreak': this.burst(x, y - 6, 34, 150, ['#8ab8f0', '#fff', '#4f8fe0'], 0.6, 3); this.fx.push({ k: 'boom', x, y, r: 40, t: 0, T: 0.3, cols: BOOM_COL.ice }); this.kick(3); break;
      case 'shade': this.fx.push({ k: 'shade', x, y, t: 0, T: 0.45, flip: e[3], id: this.G.charId }); break;
      case 'rift': for (const [a, b] of [[x, y], [e[3], e[4]]]) { this.burst(a, b, 24, 130, BOOM_COL.void, 0.5, 2); this.fx.push({ k: 'boom', x: a, y: b, r: 34, t: 0, T: 0.35, cols: BOOM_COL.void }); } for (let i = 1; i < 14; i++) this.part(lerp(x, e[3], i / 14), lerp(y, e[4], i / 14) - 6, 0, 0, 0.45, '#5ce0d8', 2); break;
      case 'puff': case 'blink': this.burst(x, y, k === 'blink' ? 26 : 8, 80, ['#a764d8', '#5e3488', '#fff'], 0.5, 2); break;
      case 'bomb': this.flash = 0.5; this.flashC = '#fff'; this.kick(9); this.fx.push({ k: 'boom', x, y, r: 230, t: 0, T: 0.5, cols: BOOM_COL.meteor }); break;
      case 'magnet': this.fx.push({ k: 'boom', x, y, r: 130, t: 0, T: 0.4, cols: BOOM_COL.ice }); break;
      case 'boss': this.kick(6); this.flash = 0.25; this.flashC = '#5e1030'; break;
      case 'rage': this.kick(5); this.fx.push({ k: 'boom', x, y, r: 80, t: 0, T: 0.4, cols: BOOM_COL.meteor }); break;
      case 'altarDone': this.flash = 0.25; this.flashC = '#ffd85e'; this.burst(x, y, 50, 140, ['#ffd85e', '#fff', '#c98cff'], 1, 2, { g: -30 }); break;
      case 'revive': this.flash = 0.6; this.flashC = '#fff'; this.kick(8); this.fx.push({ k: 'boom', x, y, r: 150, t: 0, T: 0.6, cols: BOOM_COL.meteor }); break;
      case 'dead': this.kick(8); this.burst(x, y, 60, 130, ['#de4a3c', '#8e2638', '#fff'], 1.2, 3); this.slow = 1; break;
      case 'fizz': this.burst(x, y, 3, 40, [BULLET_COL[e[3]] || '#fff'], 0.2, 1); break;
      case 'ult': this.flash = 0.4; this.flashC = { knight: '#8ab8f0', mage: '#8ae6f2', ranger: '#8dea6a', priest: '#ffe98a', barbarian: '#ff5a3c', necro: '#74cf4f', star: '#5ce0d8', witch: '#9cf06a' }[e[3]]; this.kick(7); this.burst(x, y, 40, 180, [this.flashC, '#fff'], 0.8, 3); break;
      case 'ultWave': this.fx.push({ k: 'boom', x, y, r: e[3], t: 0, T: 0.55, cols: BOOM_COL[e[4]] || BOOM_COL.fire }); this.kick(4); break;
      case 'spin': this.fx.push({ k: 'slash', a: Math.random() * TAU, r: e[3], half: Math.PI * 0.9, dir: 1, t: 0, T: 0.22 }); break;
      case 'fall': this.fx.push({ k: 'fall', x, y, t: 0, T: 0.16 }); this.burst(x, y, 4, 60, ['#8dea6a', '#fff'], 0.3, 1); break;
      case 'ultReady': this.burst(this.G.P.x, this.G.P.y, 16, 80, ['#ffd85e', '#fff'], 0.6, 2); break;
      case 'vent': this.burst(x, y, 16, 90, BOOM_COL.fire, 0.8, 3, { g: -150 }); break;
      case 'thiefDead': this.burst(x, y, 40, 140, ['#ffd85e', '#fff'], 0.9, 2); break;
      case 'thiefGone': this.burst(x, y, 14, 60, ['#c8c4d2', '#8d88a0'], 0.5, 2); break;
      case 'chest': this.burst(x, y, 40, 130, ['#ffd85e', '#fff', '#f2922e'], 0.9, 2); break;
    }
  }
  update(dt) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 22); this.flash = Math.max(0, this.flash - dt * 1.6); this.slow = Math.max(0, (this.slow || 0) - dt);
    let j = 0; for (const p of this.parts) { p.life -= dt; if (p.life <= 0) continue; const k = Math.exp(-p.d * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; this.parts[j++] = p; } this.parts.length = j;
    j = 0; for (const f of this.fx) { f.t += dt; if (f.t < f.T) this.fx[j++] = f; } this.fx.length = j;
    j = 0; for (const n of this.nums) { n.t += dt; if (n.t < 0.65) this.nums[j++] = n; } this.nums.length = j;
  }

  glyph(ch, col) {
    const k = ch + col; let c = this.glyphs[k];
    if (!c) {
      const C = { white: '#ffffff', crit: '#ffd23a', gold: '#ffd85e', green: '#8dea6a', red: '#ff6a5a' }[col]; c = mkCanvas(5, 7); const g = c.getContext('2d'), F = FONT[ch] || FONT['-'];
      g.fillStyle = '#140e1a'; F.forEach((r, y) => [...r].forEach((b, x) => { if (b === '1') { g.fillRect(x + 1, y + 1, 2, 2); g.fillRect(x, y + 1, 1, 1); g.fillRect(x + 1, y, 1, 1); } }));
      g.fillStyle = C; F.forEach((r, y) => [...r].forEach((b, x) => { if (b === '1') g.fillRect(x + 1, y + 1, 1, 1); })); this.glyphs[k] = c;
    }
    return c;
  }

  // ---------- frame ----------
  draw() {
    const { g, G, w, h } = this, P = G.P, T = this.th;
    this.cam.x = P.x; this.cam.y = P.y;
    const sx = this.shake ? (Math.random() - 0.5) * this.shake : 0, sy = this.shake ? (Math.random() - 0.5) * this.shake : 0;
    const cx = Math.round(this.cam.x - w / 2 + sx), cy = Math.round(this.cam.y - h / 2 + sy);
    this.cx = cx; this.cy = cy; g.imageSmoothingEnabled = false;
    const X = x => Math.round(x) - cx, Y = y => Math.round(y) - cy, on = (x, y, p = 30) => x > cx - p && x < cx + w + p && y > cy - p && y < cy + h + p;
    const img = (s, x, y) => g.drawImage(s, X(x) - (s.width >> 1), Y(y) - s.height);
    const lights = [], solids = [];
    for (let j = Math.floor(cy / CHUNK); j <= Math.floor((cy + h) / CHUNK); j++) for (let i = Math.floor(cx / CHUNK); i <= Math.floor((cx + w) / CHUNK); i++) {
      const c = G.chunk(i, j); g.drawImage(this.floor(c), i * CHUNK - cx, j * CHUNK - cy);
    }
    for (let j = Math.floor((cy - 90) / CHUNK); j <= Math.floor((cy + h + 90) / CHUNK); j++) for (let i = Math.floor((cx - 90) / CHUNK); i <= Math.floor((cx + w + 90) / CHUNK); i++) {
      const c = G.chunk(i, j);
      for (const s of c.solids) { solids.push(s); if (s.k === 'brazier') lights.push([s.x, s.y - 14, 78 + Math.sin(this.t * 9 + s.x) * 4, T.torch, 0.34]); else if (this.G.stageIdx === 1 && s.k === 'tomb') lights.push([s.x, s.y - 8, 34, '#4aa7c4', 0.2]); }
      for (const p of c.pots) solids.push(p);
      for (const q of c.ice) if (on(q.x, q.y, 50)) this.icePatch(q, X, Y);
      for (const v of c.vents) if (on(v.x, v.y, 50)) this.vent(v, X, Y, lights);
      for (const q of c.rifts) if (on(q.x, q.y, 50)) this.rift(q, X, Y, lights);
    }

    for (const a of G.altars) this.altar(a, X, Y, lights);
    for (const z of G.zones) if (on(z.x, z.y, 60)) this.zone(z, X, Y, lights);
    const aura = G.weapons.find(q => q.id === 'aura');
    if (aura) this.drawAura(aura, X(P.x), Y(P.y), lights);
    if (G.hole) this.blackHole(G.hole, X, Y, lights);
    for (const q of G.haz) this.hazard(q, X, Y);

    // shadows
    const shadow = (x, y, r) => { g.fillStyle = 'rgba(8,4,14,.38)'; const q = Math.max(2, Math.round(r)); g.fillRect(X(x) - q, Y(y) - 1, q * 2, 3); g.fillRect(X(x) - q + 1, Y(y) - 2, q * 2 - 2, 5); };
    for (const e of G.enemies) if (on(e.x, e.y)) shadow(e.x, e.y + (e.fly && !e.boss ? 3 : 0), e.r * (e.z ? 1 - e.z / 130 : 1));
    shadow(P.x, P.y, 5);

    for (const q of G.gems) if (on(q.x, q.y, 6)) this.gem(q, X, Y);
    for (const o of G.items) if (on(o.x, o.y)) { const s = spr({ coin: 'coin', heart: 'heartp', magnet: 'magnet', bomb: 'bomb', chest: 'chest', relic: 'relic' }[o.k]), b = Math.round(Math.sin(this.t * 4 + o.x) * 1.5); shadow(o.x, o.y, s.width / 2 - 2); img(s, o.x, o.y - 1 + b); if (o.k !== 'coin') lights.push([o.x, o.y - 6, o.k === 'chest' || o.k === 'relic' ? 46 : 26, o.k === 'chest' ? '#ffd85e' : o.k === 'relic' ? '#c98cff' : '#ff9a8a', o.k === 'relic' ? 0.6 : 0.3]); if (o.k === 'relic' && Math.random() < 0.2) this.part(o.x + (Math.random() - 0.5) * 16, o.y, 0, -30, 0.7, '#c98cff', 2); }

    // depth sorted actors
    const L = []; for (const e of G.enemies) if (on(e.x, e.y, 50)) L.push(e); for (const s of solids) if (on(s.x, s.y, 40)) L.push(s); for (const m of G.allies) L.push(m); L.push(P);
    L.sort((a, b) => a.y - b.y);
    for (const f of this.fx) if (f.k === 'ghost' && f.t >= 0) { f.x ??= P.x; f.y ??= P.y; g.globalAlpha = 0.45 * (1 - f.t / f.T); img(spr(G.charId, { flip: P.flip, frozen: true }), f.x, f.y + 2); g.globalAlpha = 1; }
    for (const o of L) if (o === P) this.player(X, Y, img); else if (o.life) { shadow(o.x, o.y, 5); if (o.life > 1.5 || (this.t * 12 | 0) % 2) img(spr('skeleton', { flip: o.flip, tint: 'ally', outline: '#1d4a2a' }), o.x + (o.swing > 0 ? (o.flip ? -3 : 3) : 0), o.y + 2 - (Math.sin(this.t * 12 + o.a * 5) > 0 ? 1 : 0)); } else if (o.d) this.enemy(o, img, lights); else this.solid(o, img);

    // darkness with cut-out lights
    lights.push([P.x, P.y - 6, 118, '#ffe2b0', 0.1]);
    for (const s of G.shots) if (s.k !== 'nova') lights.push([s.x, s.y - (s.z || 0), s.k === 'bolt' ? 26 : 18, s.k === 'bolt' ? '#a764d8' : s.k === 'flask' ? '#ff9a3c' : '#8d88a0', s.k === 'dagger' ? 0 : 0.35]);
    for (const b of G.bullets) if (on(b.x, b.y)) lights.push([b.x, b.y, 20, BULLET_COL[b.k], 0.28]);
    for (const f of this.fx) if (f.t >= 0) { const q = 1 - f.t / f.T; if (f.k === 'boom') lights.push([f.x, f.y, f.r * 2 * q + 10, f.cols[1], 0.5 * q]); if (f.k === 'bolt') lights.push([f.x, f.y, 70 * q + 10, '#bfe8ff', 0.5 * q]); }
    const lg = this.lg, LW = this.light.width, LH = this.light.height;
    lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, LW, LH); lg.fillStyle = `rgba(${T.dark},${G.dark ? 0.94 : T.amb})`; lg.fillRect(0, 0, LW, LH); lg.globalCompositeOperation = 'destination-out';
    const mask = this.glow('#ffffff', 32);
    for (const l of lights) { const r = l[2] * 1.35 / 4; lg.drawImage(mask, (l[0] - cx) / 4 - r, (l[1] - cy) / 4 - r, r * 2, r * 2); }
    g.imageSmoothingEnabled = true; g.drawImage(this.light, 0, 0, LW * 4, LH * 4);
    for (const l of lights) if (l[4]) this.addGlow(l[0] - cx, l[1] - cy, l[2], l[3], l[4]);
    g.imageSmoothingEnabled = false;

    // bright things sit above the darkness
    this.weaponsFx(X, Y, lights);
    for (const f of this.fx) if (f.t >= 0) this.effect(f, X, Y);
    for (const p of this.parts) { g.globalAlpha = Math.min(1, p.life / p.max * 1.8); g.fillStyle = p.c; g.fillRect(X(p.x), Y(p.y), p.s, p.s); } g.globalAlpha = 1;
    this.ambient(cx, cy);
    this.veil = 0.6; this.player(X, Y, img); this.veil = 1; // the hero stays readable under any amount of effects
    for (const b of G.bullets) if (on(b.x, b.y)) this.bullet(b, X, Y);
    for (const n of this.nums) { const q = n.t / 0.65, y = Y(n.y - Math.sin(Math.min(1, q * 1.4) * Math.PI / 2) * 13), s = n.big ? (n.c === 'crit' ? (q < 0.2 ? 2 : 1) : q < 0.18 ? 3 : 2) : 1; g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; let x = X(n.x) - (n.txt.length * 4 * s) / 2 | 0; for (const ch of n.txt) { g.drawImage(this.glyph(ch, n.c), x, y - 4 * s, 5 * s, 7 * s); x += 4 * s; } } g.globalAlpha = 1;
    for (const b of G.bosses) if (!on(b.x, b.y, -6)) this.arrow(b.x, b.y, '#ff5a4a');
    for (const o of G.items) if ((o.k === 'chest' || o.k === 'relic') && !on(o.x, o.y, -4)) this.arrow(o.x, o.y, o.k === 'relic' ? '#c98cff' : '#ffd85e');
    for (const a of G.altars) if (!on(a.x, a.y, -10)) this.arrow(a.x, a.y, '#c98cff');

    // screen tints
    if (!this.vig) { this.vig = mkCanvas(w, h); const v = this.vig.getContext('2d'), q = v.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.56); q.addColorStop(0, 'rgba(8,3,14,0)'); q.addColorStop(1, 'rgba(8,3,14,.62)'); v.fillStyle = q; v.fillRect(0, 0, w, h); }
    g.drawImage(this.vig, 0, 0);
    const hpq = P.hp / G.S.maxHp; if (hpq < 0.3 && !G.demo) { g.globalAlpha = (0.3 - hpq) * (0.9 + Math.sin(this.t * 7) * 0.4); g.fillStyle = '#a01020'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    if (this.flash > 0) { g.globalAlpha = Math.min(0.7, this.flash); g.fillStyle = this.flashC; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    this.g2.imageSmoothingEnabled = false; this.g2.drawImage(this.buf, 0, 0, w * this.scale, h * this.scale);
  }

  arrow(x, y, col) {
    const g = this.g, w = this.w, h = this.h, a = Math.atan2(y - this.G.P.y, x - this.G.P.x), m = 16, k = Math.min((w / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (h / 2 - m - 14) / Math.abs(Math.sin(a) || 1e-6));
    g.save(); g.translate(Math.round(w / 2 + Math.cos(a) * k), Math.round(h / 2 + Math.sin(a) * k)); g.rotate(a); const p = Math.sin(this.t * 6) * 2; g.fillStyle = '#140e1a'; g.beginPath(); g.moveTo(9 + p, 0); g.lineTo(-6 + p, -8); g.lineTo(-6 + p, 8); g.fill(); g.fillStyle = col; g.beginPath(); g.moveTo(6 + p, 0); g.lineTo(-4 + p, -5); g.lineTo(-4 + p, 5); g.fill(); g.restore();
  }
  player(X, Y, img) {
    const G = this.G, P = G.P, g = this.g; if (G.mode === 'dead') return; g.globalAlpha = this.veil || 1; const over = this.veil < 1;
    if (P.inv > 0 && P.dash <= 0 && (this.t * 20 | 0) % 2 && G.mode === 'play' && !G.calm) g.globalAlpha = 0.45;
    const bob = P.moving ? Math.abs(Math.sin(this.t * 11)) * 2 : Math.sin(this.t * 3) > 0 ? 1 : 0;
    img(spr(G.charId, { flip: P.flip, white: P.inv > 0.42 && !G.calm && G.lastHurt > G.t - 0.1, frozen: P.chill > 0 }), P.x, P.y + 2 - Math.round(P.moving ? bob : 0));
    g.globalAlpha = 1; if (over) return;
    if (G.frenzy > 0) { this.addGlow(X(P.x), Y(P.y) - 7, 30, '#ff3a2a', 0.65); if (Math.random() < 0.6) this.part(P.x + (Math.random() - 0.5) * 14, P.y - 4, 0, -40, 0.5, '#ff6a4a', 2); }
    if (P.ult >= 1 && !G.demo) { g.globalAlpha = 0.5 + Math.sin(this.t * 6) * 0.25; g.strokeStyle = '#ffd85e'; g.lineWidth = 1; g.beginPath(); g.ellipse(X(P.x), Y(P.y), 12, 6, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    if (G.shell) { const x = X(P.x), y = Y(P.y) - 6; g.strokeStyle = '#8ae6f2'; g.lineWidth = 1; g.globalAlpha = 0.75; g.beginPath(); g.arc(x, y, 13, 0, TAU); g.stroke(); g.fillStyle = '#4f8fe0'; g.globalAlpha = 0.16; g.fill(); g.globalAlpha = 0.9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 13, this.t * 2, this.t * 2 + 0.8); g.stroke(); g.globalAlpha = 1; }
    if (G.sandOn) this.addGlow(X(P.x), Y(P.y) - 7, 46, '#ffd85e', 0.22);
    if (G.buff) this.addGlow(X(P.x), Y(P.y) - 7, 20, '#ff5a3c', 0.5);
    // dash readiness and health under the feet
    if (!G.demo) {
      const x = X(P.x) - 8, y = Y(P.y) + 5; g.fillStyle = '#140e1a'; g.fillRect(x - 1, y - 1, 18, 4); g.fillStyle = '#5a1522'; g.fillRect(x, y, 16, 2); g.fillStyle = P.hp / G.S.maxHp < 0.35 ? '#ff5a4a' : '#74cf4f'; g.fillRect(x, y, Math.ceil(16 * P.hp / G.S.maxHp), 2);
      if (P.dashCd > 0) { g.fillStyle = '#140e1a'; g.fillRect(x - 1, y + 3, 18, 2); g.fillStyle = '#8ae6f2'; g.fillRect(x, y + 3, Math.round(16 * (1 - P.dashCd / G.dashMax())), 1); }
    }
  }
  enemy(e, img, lights) {
    const g = this.g, o = { flip: e.flip };
    if (e.boss) {
      o.epx = true; if (e.tint) o.tint = e.tint;
      // under constant fire a full white flash would hide the boss: blink at most a few times a second
      if (e.flash > 0.04 && this.t - (e.fl || 0) > 0.28) e.fl = this.t; if (this.t - (e.fl ?? -9) < 0.05) o.white = true;
      const b = e.mv ? 0 : Math.round(Math.abs(Math.sin(e.ph * 4)) * 2); img(spr(e.type, o), e.x, e.y + 6 - (e.z || 0) - b);
      lights.push([e.x, e.y - 20 - (e.z || 0), 74, e.rage ? '#ff5a3c' : '#a764d8', e.rage ? 0.3 : 0.14]); return;
    }
    if (e.elite) { o.scale = 1.5; o.outline = '#ffd85e'; lights.push([e.x, e.y - 8, 44, '#ffb04a', 0.25]); }
    if (e.flash > 0) o.white = true; else if (e.freeze > 0 || (e.slow > 0 && e.slow < 5)) { if (e.freeze > 0 || (this.t * 8 | 0) % 3) o.frozen = true; }
    if (e.frog > 0) { if (e.frog < 1 && (this.t * 10 | 0) % 2) o.white = true; return img(spr('frog', o), e.x, e.y + 2 - Math.round((e.hop || 0) * 6)); }
    if (e.type === 'eye' && e.s === 1) lights.push([e.x, e.y - 8, 26, '#5ce0d8', 0.8]);
    if (e.type === 'bomber' && e.s === 1 && (this.t * 14 | 0) % 2) o.white = true;
    let y = e.y + 2; const T = this.t;
    if (e.freeze <= 0) {
      if (e.d.ai === 'hop') y -= Math.round((e.hop || 0) * 4); else if (e.fly) y -= 4 + Math.round(Math.sin(T * 6 + e.ph) * 2); else y -= Math.abs(Math.sin(T * (4 + e.spd / 12) + e.id)) > 0.6 ? 1 : 0;
      if (e.d.shot && e.s === 1) { lights.push([e.x, e.y - 6, 18, BULLET_COL[e.d.shot.k], 0.7]); }
    }
    if (e.d.ghost) g.globalAlpha = e.d.ai === 'blinker' ? (e.s === 1 ? clamp(e.st * 2, 0.1, 0.9) : 0.9) : 0.72; img(spr(e.type, o), e.x, y); g.globalAlpha = 1;
  }
  solid(s, img) {
    if (s.r === 6) return img(spr('pot' + s.k), s.x, s.y + 4);
    if (s.k === 'brazier') {
      img(spr('brazier'), s.x, s.y + 6); const g = this.g, x = Math.round(s.x) - this.cx, y = Math.round(s.y) - this.cy - 7, c = this.G.stageIdx === 3 ? ['#5a3ab0', '#a878ff', '#eafffb'] : this.G.stageIdx === 1 ? ['#4f8fe0', '#8ae6f2', '#fff'] : ['#c9402a', '#f2922e', '#ffd85e'];
      for (let i = 0; i < 9; i++) { const q = (this.t * 1.7 + i / 9) % 1, ww = Math.round((1 - q) * 5); g.fillStyle = c[q < 0.3 ? 2 : q < 0.6 ? 1 : 0]; g.fillRect(x + Math.round(Math.sin(this.t * 7 + i * 2) * 2) - (ww >> 1), y - Math.round(q * 13), ww, 2); } return;
    }
    let n = this.th.solids[s.k]; if (n === 'pillar' && s.v === 1) n = 'pillar1'; img(spr(n, n === 'pillar' || n === 'pillar1' ? {} : undefined), s.x, s.y + 7);
  }
  gem(q, X, Y) {
    const g = this.g, x = X(q.x), y = Y(q.y), c = q.v >= 20 ? ['#ff6a5a', '#8e2638', '#ffd0c8'] : q.v >= 4 ? ['#ffd85e', '#b8551f', '#fff6cf'] : q.v >= 2 ? ['#74cf4f', '#2f6a34', '#e0ffd0'] : ['#4f9ff0', '#2c4d96', '#d8f0ff'], s = q.v >= 20 ? 4 : q.v >= 4 ? 3 : 2;
    g.fillStyle = '#140e1a'; for (let i = -s - 1; i <= s + 1; i++) { const k = s + 1 - Math.abs(i); g.fillRect(x - Math.min(k, s), y + i, Math.min(k, s) * 2 + 1, 1); }
    for (let i = -s; i <= s; i++) { const k = Math.min(s - Math.abs(i), s - 1); g.fillStyle = i > 0 ? c[1] : c[0]; g.fillRect(x - k, y + i, k * 2 + 1, 1); } g.fillStyle = c[2]; g.fillRect(x - 1, y - 1, 1, 1);
    if (((this.t * 1.3 + Math.abs(q.x) * 0.013) % 1) < 0.08) { g.fillRect(x - 2, y - 2, 5, 1); g.fillRect(x, y - 4, 1, 5); }
  }
  icePatch(q, X, Y) {
    const g = this.g, x = X(q.x), y = Y(q.y); g.fillStyle = 'rgba(170,226,246,.34)'; g.beginPath(); g.ellipse(x, y, q.rx, q.ry, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(214,244,255,.3)'; g.beginPath(); g.ellipse(x - q.rx * 0.12, y - q.ry * 0.14, q.rx * 0.7, q.ry * 0.62, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, l] of [[-0.45, -0.35, 9], [-0.3, -0.1, 5], [0.2, 0.3, 11]]) for (let i = 0; i < l; i++) g.fillRect(x + a * q.rx + i | 0, y + b * q.ry - i * 0.5 | 0, 1, 1);
  }
  vent(v, X, Y, lights) {
    const g = this.g, x = X(v.x), y = Y(v.y), q = (this.G.t + v.ph) % VENT.cycle, hot = clamp((q - VENT.warn + 1.1) / 1.1, 0, 1) * (q < VENT.warn + VENT.burn ? 1 : 0), fire = q >= VENT.warn && q < VENT.warn + VENT.burn;
    g.fillStyle = '#120a0e'; g.beginPath(); g.ellipse(x, y, 15, 10, 0, 0, TAU); g.fill(); g.fillStyle = hot ? `rgba(255,${120 + hot * 90 | 0},40,${0.35 + hot * 0.65})` : '#6a2416'; for (let i = -2; i <= 2; i++) g.fillRect(x - 9 + Math.abs(i) * 2, y + i * 3 - 1, 18 - Math.abs(i) * 4, 1 + (hot > 0.4 ? 1 : 0));
    if (hot && !fire) { g.strokeStyle = '#ff6a4a'; g.globalAlpha = 0.4 + hot * 0.5; g.lineWidth = 1; g.beginPath(); g.arc(x, y, VENT.r, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    if (fire) { for (let i = 0; i < 22; i++) { const f = (this.t * 3 + i * 0.137) % 1, a = i * 2.4, r = (1 - f * 0.5) * VENT.r * Math.sqrt((i % 11) / 11), s = Math.max(1, Math.round((1 - f) * 7)); g.fillStyle = f < 0.3 ? '#fff3c0' : f < 0.6 ? '#ff9a3c' : '#c9402a'; g.fillRect(x + Math.cos(a) * r - s / 2 | 0, y + Math.sin(a) * r * 0.6 - f * 46 | 0, s, s + 1); } }
    lights.push([v.x, v.y - (fire ? 14 : 0), fire ? 90 : 26 + hot * 24, '#ff7a2e', fire ? 0.6 : 0.12 + hot * 0.3]);
  }
  rift(q, X, Y, lights) {
    const g = this.g, x = X(q.x), y = Y(q.y), on = this.G.t >= q.ready, k = on ? 1 : clamp(1 - (q.ready - this.G.t) / RIFT.cycle, 0.15, 0.7), t = this.t;
    g.save(); g.translate(x, y); g.scale(1, 0.72); g.globalAlpha = 0.9; g.fillStyle = '#07040f'; g.beginPath(); g.arc(0, 0, 15 * k + 2, 0, TAU); g.fill();
    for (let i = 0; i < 3; i++) { g.globalAlpha = on ? 0.9 : 0.35; g.strokeStyle = ['#5ce0d8', '#a878ff', '#eafffb'][i]; g.lineWidth = i === 2 ? 1 : 2; g.beginPath(); g.arc(0, 0, (16 - i * 4.5) * k, t * (2 + i) + i * 2, t * (2 + i) + i * 2 + 3.6); g.stroke(); }
    g.restore(); g.globalAlpha = 1; if (on) { lights.push([q.x, q.y, 52, '#5ce0d8', 0.3]); if (Math.random() < 0.12) this.part(q.x + (Math.random() - 0.5) * 22, q.y + 4, 0, -26, 0.8, '#5ce0d8', 1); }
  }
  blackHole(h, X, Y, lights) {
    const g = this.g, k = Math.min(1, h.t * 4), q = h.t / HOLE.T, r = (22 + Math.sin(this.t * 22) * 1.5) * k * (q > 0.88 ? (1 - q) / 0.12 : 1); g.save(); g.translate(X(h.x), Y(h.y));
    for (let i = 0; i < 4; i++) { g.globalAlpha = 0.16; g.strokeStyle = '#a878ff'; g.lineWidth = 2; g.beginPath(); const s = ((this.t * 0.9 + i / 4) % 1); g.arc(0, 0, (1 - s) * 120 * k + r, i, i + 4.4); g.stroke(); }
    g.scale(1, 0.8); g.globalAlpha = 1; for (const [m, c] of [[1.55, '#4a3aa0'], [1.32, '#5ce0d8'], [1.13, '#eafffb'], [1, '#05030a']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, Math.max(0, r * m), 0, TAU); g.fill(); } g.restore();
    lights.push([h.x, h.y, 120 * k, '#7a8cff', 0.6]); for (let i = 0; i < 2; i++) { const a = Math.random() * TAU, d = 60 + Math.random() * 70; this.part(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d, -Math.cos(a) * d * 2.4 - Math.sin(a) * 50, -Math.sin(a) * d * 2.4 + Math.cos(a) * 50, 0.4, i ? '#5ce0d8' : '#c98cff', 2, { d: 0 }); }
  }
  altar(a, X, Y, lights) {
    const g = this.g, x = X(a.x), y = Y(a.y), c = { fury: '#ff6a4a', wealth: '#ffd85e', life: '#8dea6a' }[a.k];
    g.save(); g.translate(x, y); g.globalAlpha = 0.16; g.fillStyle = c; g.beginPath(); g.arc(0, 0, a.r, 0, TAU); g.fill(); g.globalAlpha = 0.9; g.strokeStyle = c; g.lineWidth = 1; g.setLineDash([5, 4]); g.lineDashOffset = -this.t * 12; g.stroke(); g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, a.r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * a.p); g.stroke(); g.restore(); g.globalAlpha = 1;
    const s = spr({ fury: 'i_fist', wealth: 'i_gold', life: 'i_heart' }[a.k], { scale: 1 }); g.drawImage(s, x - 7, y - 10 + Math.round(Math.sin(this.t * 3) * 2)); lights.push([a.x, a.y, 90, c, 0.22]);
  }
  zone(z, X, Y, lights) {
    if (z.k === 'poison') {
      const g = this.g, x = X(z.x), y = Y(z.y), q = Math.min(1, z.life * 1.6, (z.max - z.life) * 5), evo = z.w.evo; g.globalAlpha = 0.26 * q; g.fillStyle = evo ? '#a764d8' : '#5fae3c'; g.beginPath(); g.ellipse(x, y, z.r, z.r * 0.8, 0, 0, TAU); g.fill();
      for (let i = 0; i < 9; i++) { const f = (this.t * 0.5 + i * 0.23 + Math.abs(z.x) * 0.01) % 1, a = i * 2.4 + z.y, r = z.r * 0.8 * Math.sqrt((i + 0.5) / 9), s = 2 + Math.round(Math.sin(f * Math.PI) * 4); g.globalAlpha = 0.55 * q * Math.sin(f * Math.PI); g.fillStyle = evo ? (i % 2 ? '#c98cff' : '#74cf4f') : (i % 2 ? '#9cf06a' : '#3a7a37'); g.fillRect(x + Math.cos(a) * r - s / 2 | 0, y + Math.sin(a) * r * 0.8 - f * 8 - s / 2 | 0, s, s); } g.globalAlpha = 1; return;
    }
    const g = this.g, x = X(z.x), y = Y(z.y), q = Math.min(1, z.life * 2, (z.max - z.life) * 6), evo = z.w && z.w.evo; g.globalAlpha = (evo ? 0.15 : 0.24) * q; g.fillStyle = '#f2922e'; g.beginPath(); g.ellipse(x, y, z.r, z.r * 0.8, 0, 0, TAU); g.fill(); g.globalAlpha = q;
    const n = Math.min(26, z.r * 0.6 | 0); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / n) * z.r, f = (this.t * 2 + i * 0.37) % 1, s = Math.round((1 - f) * 4); g.fillStyle = f < 0.35 ? '#ffd85e' : f < 0.7 ? '#f2922e' : '#b8401f'; g.fillRect(x + Math.cos(a) * r - s / 2 | 0, y + Math.sin(a) * r * 0.8 - f * 9 | 0, s, s); } g.globalAlpha = 1;
    lights.push([z.x, z.y, z.r * 1.5, '#ff8a2e', (evo ? 0.13 : 0.24) * q]);
  }
  drawAura(w, x, y, lights) {
    const g = this.g, r = w.s.area, c = w.evo ? '#ffe98a' : '#ffe2a0'; g.globalAlpha = 0.13 + Math.sin(this.t * 5) * 0.025; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 0.55; g.strokeStyle = c; g.lineWidth = 1; g.stroke();
    g.save(); g.translate(x, y); g.rotate(this.t * 0.7); g.globalAlpha = 0.4; const n = w.evo ? 8 : 6; for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.fillRect(r - 6, -1, 4, 2); g.fillRect(r - 5, -2, 2, 4); } if (w.evo) { g.beginPath(); g.arc(0, 0, r * 0.72, 0, TAU); g.stroke(); } g.restore(); g.globalAlpha = 1;
    lights.push([this.G.P.x, this.G.P.y, r * 1.5, '#ffdf90', 0.13]);
  }
  hazard(q, X, Y) {
    const g = this.g, x = X(q.x), y = Y(q.y), p = clamp(q.t / q.T, 0, 1);
    if (q.k === 'web') { const f = Math.min(1, q.t * 2.5, (q.T - q.t) * 2); g.globalAlpha = 0.55 * f; g.strokeStyle = '#e8e0f4'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + q.x; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * q.r, y + Math.sin(a) * q.r); } for (const k of [0.4, 0.7, 0.98]) for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU + q.x; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q.r * k, y + Math.sin(a) * q.r * k); } g.stroke(); g.globalAlpha = 1; return; }
    const pulse = 0.2 + 0.12 * Math.sin(this.t * 18); g.fillStyle = '#ff3a2a'; g.strokeStyle = '#ff6a4a'; g.lineWidth = 1;
    if (q.k === 'circle') { g.globalAlpha = pulse; g.beginPath(); g.arc(x, y, q.r, 0, TAU); g.fill(); g.globalAlpha = 0.9; g.stroke(); g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, q.r * p, 0, TAU); g.fill(); if (q.fx !== 'slam' && p > 0.55) { const z = (1 - p) / 0.45 * 150; g.globalAlpha = 1; const c = BOOM_COL[q.fx] || BOOM_COL.fire; g.fillStyle = c[1]; g.fillRect(x - 4, y - z - 5, 8, 9); g.fillStyle = c[0]; g.fillRect(x - 2, y - z - 3, 5, 6); g.fillStyle = c[2]; g.fillRect(x - 2, y - z - 14, 4, 8); } }
    else { g.save(); g.translate(x, y); g.rotate(q.a); g.globalAlpha = pulse; g.fillRect(0, -q.w / 2, q.len, q.w); g.globalAlpha = 0.35; g.fillRect(0, -q.w / 2, q.len * p, q.w); g.globalAlpha = 0.85; g.strokeRect(0, -q.w / 2, q.len, q.w); g.restore(); }
    g.globalAlpha = 1;
  }
  bullet(b, X, Y) {
    const g = this.g, x = X(b.x), y = Y(b.y), c = BULLET_COL[b.k];
    if (b.k === 'arrow') { g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx)); g.fillStyle = '#140e1a'; g.fillRect(-7, -2, 14, 4); g.fillStyle = '#93603a'; g.fillRect(-6, -1, 9, 2); g.fillStyle = '#ff8a7a'; g.fillRect(-6, -1, 3, 2); g.fillStyle = '#fff'; g.fillRect(3, -1, 3, 2); g.restore(); return; }
    const s = 3 + ((this.t * 12 + b.t) % 2 | 0); g.fillStyle = '#2a0f1e'; g.fillRect(x - s - 1, y - s + 1, s * 2 + 2, s * 2 - 2); g.fillRect(x - s + 1, y - s - 1, s * 2 - 2, s * 2 + 2); g.fillStyle = c; g.fillRect(x - s, y - s + 1, s * 2, s * 2 - 2); g.fillRect(x - s + 1, y - s, s * 2 - 2, s * 2); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2);
  }
  weaponsFx(X, Y) {
    const G = this.G, g = this.g, P = G.P;
    for (const s of G.shots) {
      const x = X(s.x), y = Y(s.y - (s.z || 0));
      if (s.k === 'bolt') { this.part(s.x, s.y, 0, 0, 0.22, s.burst ? '#ffd8ff' : '#a764d8', 2); g.fillStyle = s.burst ? '#ff9af0' : '#c98cff'; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x - 2, y - 3, 4, 6); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 3, 2); }
      else if (s.k === 'dagger') { g.save(); g.translate(x, y); g.rotate(s.a); g.fillStyle = '#140e1a'; g.fillRect(-6, -2, 13, 4); g.fillStyle = s.w.evo ? '#8ae6f2' : '#c8c4d2'; g.fillRect(-1, -1, 7, 2); g.fillStyle = '#fff'; g.fillRect(0, -1, 6, 1); g.fillStyle = '#c99a35'; g.fillRect(-5, -1, 3, 2); g.fillRect(-2, -2, 1, 4); g.globalAlpha = 0.3; g.fillStyle = '#fff'; g.fillRect(-16, 0, 10, 1); g.restore(); }
      else if (s.k === 'axe') { const k = s.titan ? 2 : 1, q = spr('i_axe', k > 1 ? { scale: 2 } : undefined); g.save(); g.translate(x, y); g.rotate(this.t * 16); g.drawImage(q, -q.width / 2, -q.height / 2); g.restore(); if (s.titan) this.part(s.x, s.y, 0, 0, 0.3, '#ff9a3c', 3); }
      else if (s.k === 'flask') { if (s.meteor) { g.fillStyle = '#c9402a'; g.fillRect(x - 6, y - 6, 12, 12); g.fillStyle = '#ff9a3c'; g.fillRect(x - 4, y - 5, 9, 9); g.fillStyle = '#fff3c0'; g.fillRect(x - 2, y - 2, 5, 5); this.part(s.x, s.y - s.z, 30, -60, 0.35, '#ff9a3c', 4); } else { g.save(); g.translate(x, y); g.rotate(s.t * 14); g.drawImage(spr('i_fire'), -7, -7); g.restore(); } }
    }
    for (const w of G.weapons) if (w.id === 'ray' && w.on > 0 && w.beams) for (const a of w.beams) {
      const f = w.evo ? 1 : Math.min(1, w.on * 6, (w.s.dur - w.on) * 8 + 0.2), h = (w.s.area * 2 + Math.sin(this.t * 40) * 2) * f; g.save(); g.translate(X(P.x), Y(P.y) - 5); g.rotate(a); g.globalCompositeOperation = 'lighter';
      const dim = w.evo ? 0.62 : 0.85; for (const [k, c, o] of [[1.15, '201,112,28', 0.32], [0.7, '255,180,62', 0.5], [0.22, '255,246,207', 0.95]]) { const q = g.createLinearGradient(6, 0, RAY_LEN, 0); q.addColorStop(0, `rgba(${c},${o * f * dim})`); q.addColorStop(0.7, `rgba(${c},${o * f * dim * 0.8})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(13, -h * k / 2, RAY_LEN - 13, h * k); } g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const e = Math.random() * RAY_LEN; this.part(P.x + Math.cos(a) * e, P.y - 5 + Math.sin(a) * e, 0, -20, 0.3, '#ffe98a', 1);
    }
    for (const w of G.weapons) {
      if (w.id === 'orbit' && w.grow > 0) for (let i = 0; i < w.s.amount; i++) { const a = w.a + i / w.s.amount * TAU, x = P.x + Math.cos(a) * w.s.area * w.grow, y = P.y + Math.sin(a) * w.s.area * w.grow; g.save(); g.translate(X(x), Y(y) - 4); g.rotate(a * 2.5); const s = spr('bones', w.evo ? { outline: '#ffd85e' } : undefined); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); if (Math.random() < 0.3) this.part(x, y - 4, 0, 0, 0.25, w.evo ? '#ffd85e' : '#b3a688', 1); }
      if (w.id === 'spirit') for (const m of w.minions) { g.globalAlpha = 0.9; const s = spr('spirit', { flip: m.vx < 0, outline: w.evo ? '#a764d8' : '#1f4a66' }); g.drawImage(s, X(m.x) - (s.width >> 1), Y(m.y) - 12 + Math.round(Math.sin(this.t * 6 + m.a) * 1.5)); g.globalAlpha = 1; this.addGlow(X(m.x), Y(m.y) - 6, 15, w.evo ? '#c98cff' : '#8ae6f2', 0.35); if (Math.random() < 0.4) this.part(m.x, m.y - 3, 0, 8, 0.3, '#8ae6f2', 1); }
    }
  }
  effect(f, X, Y) {
    const g = this.g, P = this.G.P, q = f.t / f.T;
    if (f.k === 'shade') { g.globalAlpha = 0.5 + 0.3 * Math.sin(f.t * 40); const s = spr(f.id, { flip: f.flip, tint: 'shade' }); g.drawImage(s, X(f.x) - (s.width >> 1), Y(f.y) + 2 - s.height); g.globalAlpha = 1; return; }
    if (f.k === 'slash') {
      const x = X(P.x), y = Y(P.y) - 3, sweep = f.half * 2, lead = f.a + f.dir * (-f.half + sweep * Math.min(1, q * 1.7)), tail = f.a + f.dir * (-f.half + sweep * Math.max(0, q * 1.7 - 0.7)); g.globalCompositeOperation = 'lighter';
      const cols = f.evo ? ['#7a0f22', '#e03a4a', '#ffd0d0'] : ['#3a5a9a', '#8ab8f0', '#ffffff'];
      for (let i = 0; i < 3; i++) { g.globalAlpha = (1 - q * q) * [0.55, 0.75, 1][i] * (f.evo ? 0.55 : 1); g.fillStyle = cols[i]; const ro = f.r - i * 1.5, ri = f.r * [0.45, 0.66, 0.86][i]; g.beginPath(); g.arc(x, y, ro, tail, lead, f.dir < 0); g.arc(x, y, ri, lead, tail, f.dir > 0); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    } else if (f.k === 'boom') {
      const x = X(f.x), y = Y(f.y), r = f.r * (0.45 + 0.55 * Math.sqrt(q)); g.globalAlpha = (1 - q) * (f.r > 60 ? 0.35 : 0.6); g.fillStyle = f.cols[q < 0.3 ? 0 : 1]; g.beginPath(); g.arc(x, y, r * (1 - q * 0.5), 0, TAU); g.fill(); g.strokeStyle = f.cols[1]; g.lineWidth = Math.max(1, 5 * (1 - q)); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 1;
    } else if (f.k === 'fall') {
      const x = X(f.x), y = Y(f.y) - (1 - q) * 120; g.fillStyle = 'rgba(141,234,106,.45)'; g.fillRect(x, y - 34, 1, 30); g.fillStyle = '#93603a'; g.fillRect(x - 1, y - 14, 2, 11); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 4, 3, 4); g.fillStyle = '#8dea6a'; g.fillRect(x - 2, y - 16, 4, 4);
    } else if (f.k === 'beam') {
      g.save(); g.translate(X(f.x), Y(f.y)); g.rotate(f.a); f.cols.slice().reverse().forEach((c, i) => { const w = f.w * (1 - q) * [1, 0.7, 0.35][i]; g.fillStyle = c; g.globalAlpha = 0.9; g.fillRect(0, -w / 2, f.len, w); }); g.restore(); g.globalAlpha = 1;
    } else if (f.k === 'bolt') {
      const R = makeRng(f.s + (f.t * 30 | 0)), n = Math.max(3, Math.hypot(f.x - f.x0, f.y - f.y0) / 14 | 0), pts = []; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? 7 : 0; pts.push([X(lerp(f.x0, f.x, u) + R.range(-j, j)), Y(lerp(f.y0, f.y, u) + R.range(-j, j) - 4)]); }
      for (const [w, c, a] of [[5, '#4f8fe0', 0.35], [3, '#8ae6f2', 0.8], [1, '#ffffff', 1]]) { g.globalAlpha = a * (1 - q * 0.8); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); } g.globalAlpha = 1;
    } else if (f.k === 'nova') {
      const x = X(P.x), y = Y(P.y), r = f.r * Math.min(1, q * 1.15); g.globalAlpha = (1 - q) * 0.25; g.fillStyle = '#8ae6f2'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1 - q; g.strokeStyle = f.evo ? '#ffffff' : '#8ae6f2'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; const n = 22; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; g.fillRect(x + Math.cos(a) * (r - 3) - 1, y + Math.sin(a) * (r - 3) - 1, 3, 3); } g.globalAlpha = 1;
    } else if (f.k === 'level') {
      const x = X(P.x), y = Y(P.y); g.globalAlpha = (1 - q) * 0.6; g.fillStyle = '#ffe98a'; const w = 16 * (1 - q); g.fillRect(x - w / 2, 0, w, y); g.strokeStyle = '#ffe98a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 50 * q, 30 * q, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
    }
  }
  ambient(cx, cy) { // drifting dust, snow or embers depending on the stage
    const g = this.g, st = this.G.stageIdx, T = this.th; g.fillStyle = T.motes;
    for (const m of this.motes) {
      const sp = st === 1 ? 26 : st === 2 ? -20 : st === 3 ? -9 : -5, x = ((m.x * 900 + this.t * (st === 1 ? -14 : 3) * (0.5 + m.s) - cx + Math.sin(this.t + m.p) * 8) % this.w + this.w) % this.w, y = ((m.y * 700 + this.t * sp * (0.5 + m.s) - cy) % this.h + this.h) % this.h;
      g.globalAlpha = (st ? 0.55 : 0.25) * (0.4 + 0.6 * Math.abs(Math.sin(this.t * 0.9 + m.p))); const s = m.s > 0.75 ? 2 : 1; g.fillRect(x | 0, y | 0, s, s);
    } g.globalAlpha = 1;
  }
}
