// Enemy behaviour, bosses, enemy bullets and telegraphed hazards.
const MAX_ENEMIES = 330;

Object.assign(Game.prototype, {
  edgePoint(bias = 0.35) {
    const P = this.P, w = this.view.w / 2 + 22, h = this.view.h / 2 + 24;
    let a = this.rng.range(0, TAU);
    if (P.moving && this.rng.chance(bias)) a = P.face + this.rng.range(-0.8, 0.8);
    const c = Math.cos(a), s = Math.sin(a), k = Math.min(w / Math.abs(c || 1e-6), h / Math.abs(s || 1e-6));
    return [P.x + c * k, P.y + s * k];
  },
  spawn(type, x, y, o = {}) {
    if (this.enemies.length >= MAX_ENEMIES && !o.elite) return null;
    const el = !!o.elite;
    if (ENEMIES[type].shot && !el) { // too many ranged enemies at once is noise, not difficulty
      let n = 0; for (const e of this.enemies) if (!e.dead && e.d.shot) n++;
      if (n >= 3 + this.t / 75) { const rest = Object.entries(this.wave().mob).filter(m => !ENEMIES[m[0]].shot); type = this.rng.weighted(rest); }
    }
    const d = ENEMIES[type];
    const hp = d.hp * this.hpScale() * this.mul.hp * (el ? 11 : 1);
    const e = {
      id: this.nextId++, type, d, x, y, kx: 0, ky: 0, hp, max: hp, dmg: d.dmg * this.dmgScale() * (el ? 1.35 : 1),
      spd: d.spd * this.mul.spd * this.rng.range(0.92, 1.08) * (el ? 1.12 : 1) * (1 + Math.min(0.22, this.t / 2800)), r: d.r * (el ? 1.55 : 1),
      kbRes: el ? 0.8 : d.kbRes || 0, fly: d.fly, elite: el, flash: 0, slow: 0, freeze: 0, s: 0, st: this.rng.range(0, 2.5), ph: this.rng.range(0, TAU), flip: false, stream: o.stream,
    };
    this.enemies.push(e);
    return e;
  },
  spawnBoss(ev) {
    const d = BOSSES[ev.mob], [x, y] = this.edgePoint(0);
    const hp = d.hp * (ev.mul || 1) * this.mul.hp * (this.endless ? this.hpScale() / 6 : 1);
    const b = {
      id: this.nextId++, type: ev.mob, d, boss: true, born: this.t, final: !!ev.final, tint: ev.tint, name: ev.name || d.name, x, y, kx: 0, ky: 0, hp, max: hp,
      dmg: d.dmg * this.mul.dmg * (0.7 + this.t / 2000), spd: d.spd * this.mul.spd, r: d.r, kbRes: 1, flash: 0, slow: 0, freeze: 0, ph: 0, st: 1.6, mi: 0, mv: null, flip: false, fly: 1, z: 0,
    };
    this.enemies.push(b); this.bosses.push(b);
    this.emit('boss', x, y, b.name, b.final);
    return b;
  },
  wave() { let w = this.stage.waves[0]; for (const q of this.stage.waves) if (this.t >= q.t) w = q; return w; },

  // Decides what to spawn and when.
  direct(dt) {
    const R = this.rng, S = this.stage;
    while (this.eventIdx < S.events.length && this.t >= S.events[this.eventIdx].t) this.runEvent(S.events[this.eventIdx++]);
    if (this.endless) {
      this.endT = (this.endT ?? 20) - dt;
      if (this.endT <= 0) {
        this.endT = 32; const w = S.waves[R.int(5, 11)], mob = R.weighted(Object.entries(w.mob));
        this.runEvent(R.pick([{ k: 'elite', mob }, { k: 'ring', mob, n: 46 }, { k: 'stream', mob, n: 46 }]));
      }
      this.endB = (this.endB ?? 90) - dt;
      if (this.endB <= 0) { this.endB = 120; const b = R.pick(S.events.filter(e => e.k === 'boss')); this.runEvent(Object.assign({}, b, { final: 0, mul: 1 })); }
    }
    this.spawnT -= dt; if (this.spawnT > 0) return; this.spawnT = 0.25;
    const w = this.endless ? S.waves[11] : this.wave(), mobs = Object.entries(w.mob);
    let alive = 0; for (const e of this.enemies) if (!e.boss) alive++;
    const want = w.n * this.mul.count * (this.bosses.length ? 0.55 : 1), miss = want - alive;
    // Refill fast when the screen is empty; keep a small trickle even when it is full.
    let n = miss > 0 ? Math.ceil(miss / 14) : R.chance(0.3) ? 1 : 0;
    while (n-- > 0) { const [x, y] = this.edgePoint(); this.spawn(R.weighted(mobs), x + R.range(-12, 12), y + R.range(-12, 12)); }
  },
  runEvent(ev) {
    const P = this.P, R = this.rng;
    if (ev.k === 'boss') return this.spawnBoss(ev);
    if (ev.k === 'thief') { const a = R.range(0, TAU); const e = this.spawn('thief', P.x + Math.cos(a) * 120, P.y + Math.sin(a) * 100); if (e) this.emit('thief', e.x, e.y); }
    else if (ev.k === 'elite') for (let i = 0; i < this.mul.elite; i++) { const [x, y] = this.edgePoint(0); this.spawn(ev.mob, x, y, { elite: 1 }); this.emit('elite', x, y); }
    else if (ev.k === 'ring') {
      const rad = Math.min(this.view.w, this.view.h) / 2 + 36;
      for (let i = 0; i < ev.n; i++) { const a = i / ev.n * TAU; this.spawn(ev.mob, P.x + Math.cos(a) * rad, P.y + Math.sin(a) * rad); }
      this.emit('swarm');
    } else if (ev.k === 'stream') {
      const a = R.range(0, TAU), D = hyp(this.view.w, this.view.h) / 2 + 20;
      for (let i = 0; i < ev.n; i++) {
        const off = R.range(-60, 60), back = R.range(0, 150);
        this.spawn(ev.mob, P.x + Math.cos(a) * (D + back) - Math.sin(a) * off, P.y + Math.sin(a) * (D + back) + Math.cos(a) * off, { stream: { a: a + Math.PI, t: 7 } });
      }
      this.emit('swarm');
    }
  },

  stepEnemies(dt) {
    const P = this.P, far = hyp(this.view.w, this.view.h) / 2 + 130, list = this.enemies, grid = this.grid;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e.dead) continue;
      if (e.flash > 0) e.flash -= dt;
      if (e.slow > 0) e.slow -= dt;
      if (e.boss) { this.stepBoss(e, dt); continue; }
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > far) { // left behind: bring it back in at the edge of the view
        if (e.stream || e.type === 'thief') { e.dead = true; continue; }
        const [x, y] = this.edgePoint(0.6); e.x = x; e.y = y; continue;
      }
      e.x += e.kx * dt; e.y += e.ky * dt;
      const damp = Math.exp(-dt * 8); e.kx *= damp; e.ky *= damp;
      if (e.freeze > 0) { e.freeze -= dt; if (!e.fly) this.pushOut(e, e.r * 0.8); continue; }
      let vx = 0, vy = 0; if (e.frog > 0) e.frog -= dt;
      if (e.frog > 0) { e.ph += dt * 6; e.hop = Math.max(0, Math.sin(e.ph)); const a = e.id * 2.4 + Math.floor(e.ph / TAU) * 1.7; vx = Math.cos(a) * 40 * e.hop; vy = Math.sin(a) * 40 * e.hop; }
      else if (e.stream) { vx = Math.cos(e.stream.a) * e.spd * 1.35; vy = Math.sin(e.stream.a) * e.spd * 1.35; e.stream.t -= dt; if (e.stream.t <= 0) e.stream = null; }
      else { const v = ENEMY_AI[e.d.ai](this, e, dx / d, dy / d, d, dt); vx = v[0]; vy = v[1]; }
      const k = e.slow > 0 ? 0.5 : 1;
      e.x += vx * k * dt; e.y += vy * k * dt;
      if (Math.abs(dx) > 3) e.flip = dx < 0;
      // Crowd separation: only half of the pairs each step keeps this cheap.
      if ((i + this.stepN) & 1) grid.each(e.x, e.y, e.r, q => {
        if (q === e || q.dead) return;
        const ax = e.x - q.x, ay = e.y - q.y, m = (e.r + q.r) * 0.82, a2 = ax * ax + ay * ay;
        if (a2 < m * m) { const a = Math.sqrt(a2) || 0.01, push = (m - a) * 0.28 * (e.elite ? 0.2 : 1); e.x += (ax || 0.1) / a * push; e.y += ay / a * push; }
      });
      if (!e.fly) this.pushOut(e, e.r * 0.8);
      if (!e.d.harmless && !(e.frog > 0) && d < e.r + PLAYER_R - 1 && this.hurt(e.dmg, e.type)) { e.kx -= dx / d * 120; e.ky -= dy / d * 120; }
    }
    this.stepN = (this.stepN | 0) + 1;
  },

  fire(k, x, y, a, spd, dmg, o = {}) {
    if (this.bullets.length < 420) this.bullets.push(Object.assign({ k, x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 3.5, dmg, life: 5, t: 0 }, o));
  },
  stepBullets(dt) {
    const P = this.P;
    for (const b of this.bullets) {
      b.t += dt; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.life <= 0 || (!b.ghost && this.blocked(b.x, b.y))) { b.done = 1; this.emit('fizz', b.x, b.y, b.k); continue; }
      const dx = b.x - P.x, dy = b.y - P.y, q = b.r + PLAYER_R - 2;
      if (dx * dx + dy * dy < q * q && this.hurt(b.dmg, b.by)) { b.done = 1; if (b.slow) P.chill = 1.4; }
    }
    if (this.bullets.some(b => b.done)) this.bullets = this.bullets.filter(b => !b.done);
  },
  // hazard shapes: circle {x,y,r}, line {x,y,a,len,w}; web is a lingering slow pool
  stepHazards(dt) {
    const P = this.P;
    for (const h of this.haz) {
      h.t += dt; if (h.src && h.src.dead) { h.done = 1; continue; }
      if (h.k === 'web') { if (h.t > h.T) h.done = 1; else if (h.t > 0.4 && hyp(P.x - h.x, P.y - h.y) < h.r) P.web = 0.15; continue; }
      if (h.t < h.T) continue;
      h.done = 1;
      let inside;
      if (h.k === 'circle') { inside = hyp(P.x - h.x, P.y - h.y) < h.r + 2; this.emit('boom', h.x, h.y, h.r, h.fx || 'fire'); }
      else {
        const c = Math.cos(h.a), s = Math.sin(h.a), dx = P.x - h.x, dy = P.y - h.y, u = dx * c + dy * s, v = -dx * s + dy * c;
        inside = u > -4 && u < h.len && Math.abs(v) < h.w / 2 + 2; this.emit('beam', h.x, h.y, h.a, h.len, h.w, h.fx);
      }
      if (inside && h.dmg) this.hurt(h.dmg, h.by);
    }
    if (this.haz.some(h => h.done)) this.haz = this.haz.filter(h => !h.done);
  },

  // ---------- bosses ----------
  stepBoss(b, dt) {
    const P = this.P, dx = P.x - b.x, dy = P.y - b.y, d = hyp(dx, dy) || 1;
    b.ph += dt; b.rage = b.hp < b.max * 0.45;
    if (b.rage && !b.raged) { b.raged = 1; this.emit('rage', b.x, b.y); }
    if (Math.abs(dx) > 4 && !b.lock) b.flip = dx < 0;
    const slow = b.slow > 0 ? 0.75 : 1;
    if (d > 520) { const a = this.rng.range(0, TAU); b.x = P.x + Math.cos(a) * 220; b.y = P.y + Math.sin(a) * 220; b.mv = null; this.emit('blink', b.x, b.y); }
    if (b.stun > 0) { b.stun -= dt; if (!b.air) return; }
    if (b.mv) {
      b.mv.t += dt;
      if (BOSS_MOVES[b.mv.n](this, b, b.mv, dt, d, dx / d, dy / d)) { b.mv = null; b.lock = 0; b.air = 0; b.z = 0; b.st = b.d.gap * (b.rage ? 0.65 : 1); }
    } else {
      b.x += dx / d * b.spd * slow * dt * (d > 200 ? 2 : 1); b.y += dy / d * b.spd * slow * dt * (d > 200 ? 2 : 1);
      b.st -= dt;
      if (b.st <= 0) b.mv = { n: b.d.moves[b.mi++ % b.d.moves.length], t: 0, i: 0 };
    }
    if (!b.air && d < b.r + PLAYER_R - 2) this.hurt(b.dmg, b.type);
  },
});

const V = [0, 0];
const chase = (e, nx, ny, k = 1) => { V[0] = nx * e.spd * k; V[1] = ny * e.spd * k; return V; };
const ENEMY_AI = {
  chase: (G, e, nx, ny) => chase(e, nx, ny),
  fly(G, e, nx, ny, d, dt) { e.ph += dt * 5; const s = Math.sin(e.ph) * 0.6; V[0] = (nx - ny * s) * e.spd; V[1] = (ny + nx * s) * e.spd; return V; },
  hop(G, e, nx, ny, d, dt) { e.ph += dt * 5; e.hop = Math.max(0, Math.sin(e.ph)); return chase(e, nx, ny, 0.25 + e.hop * 1.5); },
  flee(G, e, nx, ny, d, dt) { // keeps just out of reach, then slips away with the loot
    e.life = (e.life ?? 17) - dt; if (e.life <= 0) { e.dead = true; G.emit('thiefGone', e.x, e.y); return chase(e, 0, 0); }
    e.ph += dt * 1.3; const s = Math.sin(e.ph) > 0 ? 1 : -1, k = d < 85 ? -1 : d > 150 ? 0.7 : 0; V[0] = (nx * k - ny * s * 0.7) * e.spd; V[1] = (ny * k + nx * s * 0.7) * e.spd; return V;
  },
  zigzag(G, e, nx, ny, d, dt) { e.ph += dt * 3.4; const s = d > 40 ? Math.sin(e.ph) * 0.95 : 0; V[0] = (nx - ny * s) * e.spd; V[1] = (ny + nx * s) * e.spd; return V; },
  burst(G, e, nx, ny, d, dt) {
    e.st -= dt;
    if (e.s === 0) { if (e.st <= 0) { e.s = 1; e.st = 0.55; e.bx = nx; e.by = ny; } return chase(e, nx, ny, 0.55); }
    if (e.st <= 0) { e.s = 0; e.st = G.rng.range(0.7, 1.3); }
    return chase(e, e.bx, e.by, 2.7);
  },
  lunge(G, e, nx, ny, d, dt) {
    e.st -= dt;
    if (e.s === 0) { if (d < 80 && e.st <= 0) { e.s = 1; e.st = 0.4; } return chase(e, nx, ny); }
    if (e.s === 1) { if (e.st <= 0) { e.s = 2; e.st = 0.38; e.bx = nx; e.by = ny; } return chase(e, nx, ny, -0.25); }
    if (e.st <= 0) { e.s = 0; e.st = G.rng.range(1.4, 2.4); }
    return chase(e, e.bx, e.by, 3.6);
  },
  shooter(G, e, nx, ny, d, dt) {
    const q = e.d.shot; e.st -= dt;
    if (e.s === 1) {
      if (e.st <= 0) {
        e.s = 0; e.st = q.cd * G.rng.range(0.85, 1.2);
        const a = Math.atan2(ny, nx), n = q.n + (e.elite ? 2 : 0);
        for (let i = 0; i < n; i++) G.fire(q.k, e.x, e.y - 3, a + (i - (n - 1) / 2) * 0.28, q.spd, e.dmg, { slow: q.slow, by: e.type });
        G.emit('eshoot', e.x, e.y);
      }
      return chase(e, 0, 0);
    }
    if (e.st <= 0 && G.bullets.length < 45 && d < q.range + 20 && G.inView(e.x, e.y, -8)) { e.s = 1; e.st = 0.55; return chase(e, 0, 0); }
    return d < q.range * 0.6 ? chase(e, nx, ny, -0.6) : d < q.range * 0.9 ? chase(e, -ny, nx, 0.5) : chase(e, nx, ny);
  },
  bomber(G, e, nx, ny, d, dt) {
    if (e.s === 1) { e.st -= dt; if (e.st <= 0) { e.noDrop = true; G.kill(e); } return chase(e, nx, ny, 0.3); }
    if (d < 30) { e.s = 1; e.st = 0.75; G.emit('fuse', e.x, e.y); }
    return chase(e, nx, ny);
  },
  blinker(G, e, nx, ny, d, dt) { // fades, reappears beside the hero, then rushes
    e.st -= dt;
    if (e.s === 1) {
      if (e.st <= 0) { const a = G.rng.range(0, TAU); G.emit('blinkS', e.x, e.y); e.x = G.P.x + Math.cos(a) * 58; e.y = G.P.y + Math.sin(a) * 58; G.emit('blinkS', e.x, e.y); e.s = 2; e.st = 0.45; }
      return chase(e, 0, 0);
    }
    if (e.s === 2) { if (e.st <= 0) { e.s = 0; e.st = G.rng.range(3.5, 6); } return chase(e, nx, ny, 0.15); }
    if (e.st <= 0 && d > 75 && d < 170) { e.s = 1; e.st = 0.5; }
    return chase(e, nx, ny);
  },
  gazer(G, e, nx, ny, d, dt) { // stops, marks a line, then fires a beam along it
    e.st -= dt;
    if (e.s === 1) { if (e.st <= 0) { e.s = 0; e.st = G.rng.range(3.2, 4.8); } return chase(e, 0, 0); }
    if (e.st <= 0 && d < 165 && G.haz.length < 14 && G.inView(e.x, e.y, -8)) { e.s = 1; e.st = 1.05; G.haz.push({ k: 'line', x: e.x, y: e.y, a: Math.atan2(ny, nx), len: 200, w: 11, t: 0, T: 0.95, dmg: e.dmg, fx: 'void', by: e.type, src: e }); return chase(e, 0, 0); }
    return d < 95 ? chase(e, nx, ny, -0.6) : d < 135 ? chase(e, -ny, nx, 0.6) : chase(e, nx, ny);
  },
  charger(G, e, nx, ny, d, dt) {
    e.st -= dt;
    if (e.s === 0) {
      if (d < 130 && e.st <= 0 && G.inView(e.x, e.y, 0)) { e.s = 1; e.st = 0.7; e.bx = nx; e.by = ny; G.haz.push({ k: 'line', x: e.x, y: e.y, a: Math.atan2(ny, nx), len: 120, w: 14, t: 0, T: 0.7, dmg: 0, fx: 'none', by: e.type }); }
      return chase(e, nx, ny);
    }
    if (e.s === 1) { if (e.st <= 0) { e.s = 2; e.st = 0.55; } return chase(e, 0, 0); }
    if (e.st <= 0) { e.s = 0; e.st = G.rng.range(2.5, 4); }
    return chase(e, e.bx, e.by, 6);
  },
};

// Each move returns true when it is finished. m.t is time since start, m.i a step counter.
const BOSS_MOVES = {
  slam(G, b, m, dt) {
    if (m.i === 0) { b.lock = 1; if (m.t > 0.4) { m.i = 1; m.x0 = b.x; m.y0 = b.y; m.tx = G.P.x + G.P.vx * 0.25; m.ty = G.P.y + G.P.vy * 0.25; G.haz.push({ k: 'circle', x: m.tx, y: m.ty, r: b.r + 30, t: 0, T: 0.85, dmg: b.dmg * 1.2, fx: 'slam', by: b.type }); G.emit('jump', b.x, b.y); } return false; }
    const q = clamp((m.t - 0.4) / 0.85, 0, 1);
    b.air = 1; b.z = Math.sin(q * Math.PI) * 60; b.x = lerp(m.x0, m.tx, q); b.y = lerp(m.y0, m.ty, q);
    if (q < 1) return false;
    const n = b.rage ? 14 : 10; for (let i = 0; i < n; i++) G.fire(b.d.bullet, b.x, b.y, i / n * TAU, 80, b.dmg * 0.7, { by: b.type });
    return true;
  },
  ring(G, b, m) {
    const waves = b.rage ? 3 : 2;
    if (m.t > 0.5 + m.i * 0.5) { const n = 14; for (let i = 0; i < n; i++) G.fire(b.d.bullet, b.x, b.y, (i + (m.i % 2) / 2) / n * TAU, 74, b.dmg * 0.7, { by: b.type }); m.i++; G.emit('eshoot', b.x, b.y); }
    return m.i >= waves;
  },
  spread(G, b, m, dt, d, nx, ny) {
    const shots = b.rage ? 4 : 3;
    if (m.t > 0.45 + m.i * 0.38) { const a = Math.atan2(ny, nx), n = 5; for (let i = 0; i < n; i++) G.fire(b.d.bullet, b.x, b.y, a + (i - 2) * 0.24, 112, b.dmg * 0.7, { by: b.type }); m.i++; G.emit('eshoot', b.x, b.y); }
    return m.i >= shots;
  },
  spiral(G, b, m) {
    if (m.t > 0.5 + m.i * 0.085) { const arms = b.rage ? 3 : 2; for (let k = 0; k < arms; k++) G.fire(b.d.bullet, b.x, b.y, m.i * 0.27 + k / arms * TAU, 76, b.dmg * 0.65, { by: b.type }); if (m.i % 4 === 0) G.emit('eshoot', b.x, b.y); m.i++; }
    return m.i >= (b.rage ? 40 : 30);
  },
  summon(G, b, m) {
    if (m.t < 0.6) return false;
    const n = b.rage ? 11 : 7;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, x = b.x + Math.cos(a) * 34, y = b.y + Math.sin(a) * 34; G.spawn(b.d.adds, x, y); G.emit('puff', x, y); }
    return true;
  },
  charge(G, b, m, dt, d, nx, ny) {
    const reps = b.rage ? 3 : 2, T = b.rage ? 0.5 : 0.65;
    if (m.s === undefined) { m.s = 0; m.t0 = m.t; m.bx = nx; m.by = ny; b.lock = 1; G.haz.push({ k: 'line', x: b.x, y: b.y, a: Math.atan2(ny, nx), len: 215, w: b.r * 1.9, t: 0, T, dmg: 0, fx: 'none', by: b.type }); }
    const t = m.t - m.t0;
    if (t > T) { b.x += m.bx * 400 * dt; b.y += m.by * 400 * dt; if (!m.snd) { m.snd = 1; G.emit('charge', b.x, b.y); } }
    if (t > T + 0.5) { m.i++; m.s = undefined; m.snd = 0; b.lock = 0; }
    return m.i >= reps;
  },
  meteors(G, b, m) {
    if (m.t > 0.3 + m.i * 0.2) {
      const P = G.P, near = m.i % 3 === 0, a = G.rng.range(0, TAU), r = near ? 6 : G.rng.range(35, 115);
      G.haz.push({ k: 'circle', x: P.x + P.vx * 0.4 + Math.cos(a) * r, y: P.y + P.vy * 0.4 + Math.sin(a) * r, r: 25, t: 0, T: 0.95, dmg: b.dmg, fx: b.d.bullet, by: b.type }); m.i++;
    }
    return m.i >= (b.rage ? 20 : 13);
  },
  webs(G, b, m) {
    if (m.t < 0.4) return false;
    const P = G.P; for (let i = 0; i < 6; i++) { const a = G.rng.range(0, TAU), r = i ? G.rng.range(30, 110) : 0; G.haz.push({ k: 'web', x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, r: 26, t: 0, T: 7 }); }
    G.emit('web', b.x, b.y); return true;
  },
  blink(G, b, m) {
    b.lock = 1;
    if (m.i === 0 && m.t > 0.35) { G.emit('blink', b.x, b.y); const a = G.rng.range(0, TAU); b.x = G.P.x + Math.cos(a) * 105; b.y = G.P.y + Math.sin(a) * 90; G.emit('blink', b.x, b.y); m.i = 1; }
    if (m.i === 1 && m.t > 0.85) { for (let i = 0; i < 12; i++) G.fire(b.d.bullet, b.x, b.y, i / 12 * TAU, 88, b.dmg * 0.65, { by: b.type }); G.emit('eshoot', b.x, b.y); return true; }
    return false;
  },
  wall(G, b, m) { // rows of bullets cross the room; each row has one gap
    const reps = b.rage ? 4 : 3;
    if (m.t > 0.4 + m.i * 1.05) {
      if (m.i === 0) m.a = G.rng.int(0, 3) * Math.PI / 2;
      const a = m.a + (m.i % 2) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), n = 17, gap = G.rng.int(5, 10), P = G.P;
      for (let i = 0; i < n; i++) { if (i >= gap && i < gap + 3) continue; const o = (i - (n - 1) / 2) * 17; G.fire(b.d.bullet, P.x - c * 175 - s * o, P.y - s * 175 + c * o, a, 92, b.dmg * 0.7, { life: 3.9, ghost: 1, by: b.type }); }
      m.i++; G.emit('eshoot', b.x, b.y);
    }
    return m.i >= reps;
  },
  gaze(G, b, m, dt, d, nx, ny) { // a fan of beams sweeps past the hero
    b.lock = 1; const n = b.rage ? 13 : 9;
    if (m.a === undefined) { m.dir = G.rng.chance(0.5) ? 1 : -1; m.a = Math.atan2(ny, nx) - m.dir * 0.75; }
    if (m.t > 0.35 + m.i * 0.17) { G.haz.push({ k: 'line', x: b.x, y: b.y, a: m.a + m.dir * m.i * 0.26, len: 260, w: 17, t: 0, T: 0.8, dmg: b.dmg, fx: 'void', by: b.type }); m.i++; }
    return m.i >= n;
  },
  collapse(G, b, m) { // a ring closes around the hero, then the middle falls in
    const P = G.P, reps = b.rage ? 2 : 1;
    if (m.t > 0.3 + m.i * 1.5) {
      m.x = P.x; m.y = P.y; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; G.haz.push({ k: 'circle', x: m.x + Math.cos(a) * 66, y: m.y + Math.sin(a) * 66, r: 25, t: 0, T: 0.95, dmg: b.dmg, fx: 'void', by: b.type }); }
      G.haz.push({ k: 'circle', x: m.x, y: m.y, r: 38, t: -0.75, T: 0.95, dmg: b.dmg, fx: 'void', by: b.type }); m.i++;
    }
    return m.i >= reps && m.t > 0.3 + reps * 1.5;
  },
  breath(G, b, m, dt, d, nx, ny) {
    b.lock = 1;
    if (m.a === undefined) { m.a = Math.atan2(ny, nx); G.haz.push({ k: 'line', x: b.x, y: b.y, a: m.a, len: 190, w: 60, t: 0, T: 0.7, dmg: 0, fx: 'none' }); }
    if (m.t < 0.7) return false;
    m.a += clamp(angDiff(Math.atan2(ny, nx), m.a), -0.6 * dt, 0.6 * dt);
    if (m.t > 0.7 + m.i * 0.045) { G.fire('fireball', b.x + Math.cos(m.a) * 14, b.y + Math.sin(m.a) * 14, m.a + G.rng.range(-0.3, 0.3), G.rng.range(120, 170), b.dmg * 0.6, { life: 1.5, by: b.type }); if (m.i % 5 === 0) G.emit('breath', b.x, b.y); m.i++; }
    return m.t > (b.rage ? 2.6 : 2.0);
  },
  cross(G, b, m, dt, d, nx, ny) {
    const reps = b.rage ? 3 : 2;
    if (m.t > 0.15 + m.i * 0.7) {
      const a0 = Math.atan2(ny, nx) + (m.i % 2 ? Math.PI / 4 : 0);
      for (let i = 0; i < 4; i++) G.haz.push({ k: 'line', x: b.x, y: b.y, a: a0 + i * Math.PI / 2, len: 240, w: 20, t: 0, T: 0.85, dmg: b.dmg, fx: b.d.bullet, by: b.type });
      m.i++;
    }
    return m.i >= reps;
  },
};
