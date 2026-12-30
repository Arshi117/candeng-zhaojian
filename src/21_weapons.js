// Player weapons and their projectiles.
Object.assign(Game.prototype, {
  stepWeapons(dt) {
    for (const w of this.weapons) WEAPON_AI[w.id](this, w, w.s, dt);
  },
  shoot(o) { if (this.shots.length < 260) this.shots.push(Object.assign({ hits: new Set(), r: 4, life: 1.6, t: 0, pierce: 0 }, o)); },

  stepShots(dt) {
    const P = this.P;
    for (const s of this.shots) {
      s.t += dt; s.life -= dt;
      if (s.life <= 0) s.done = 1;
      const w = s.w;
      if (s.k === 'bolt') {
        if (!s.tg || s.tg.dead) s.tg = this.nearest(s.x, s.y, 220, s.hits);
        if (s.tg) { const a = Math.atan2(s.tg.y - s.y, s.tg.x - s.x), d = angDiff(a, s.a); s.a += clamp(d, -8 * dt, 8 * dt); }
        s.x += Math.cos(s.a) * s.spd * dt; s.y += Math.sin(s.a) * s.spd * dt;
      } else if (s.k === 'dagger') {
        s.x += Math.cos(s.a) * s.spd * dt; s.y += Math.sin(s.a) * s.spd * dt;
      } else if (s.k === 'axe') {
        if (s.titan) { s.a += dt * 4.2; s.rad += s.spd * 0.42 * dt; s.x = P.x + Math.cos(s.a) * s.rad; s.y = P.y + Math.sin(s.a) * s.rad; if (s.t % 0.5 < dt) s.hits.clear(); }
        else {
          if (!s.back) { s.v -= s.spd * 1.9 * dt; if (s.v <= 0) { s.back = 1; s.hits.clear(); } s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; }
          else { s.v = Math.min(s.spd * 1.4, s.v + s.spd * 1.9 * dt); const a = Math.atan2(P.y - s.y, P.x - s.x); s.x += Math.cos(a) * s.v * dt; s.y += Math.sin(a) * s.v * dt; if (hyp(P.x - s.x, P.y - s.y) < 9) s.done = 1; }
        }
      } else if (s.k === 'flask') {
        const q = Math.min(1, s.t / s.fly);
        s.x = lerp(s.x0, s.tx, q); s.y = lerp(s.y0, s.ty, q); s.z = s.meteor ? (1 - q) * 170 : Math.sin(q * Math.PI) * 34;
        if (q >= 1) {
          s.done = 1;
          this.emit('boom', s.tx, s.ty, s.area, s.meteor ? 'meteor' : 'fire');
          this.hitArea(s.tx, s.ty, s.area, s.dmg * (s.meteor ? 3.5 : 2), w, 60);
          this.zones.push({ k: 'fire', x: s.tx, y: s.ty, r: s.area, life: s.dur, max: s.dur, tick: 0, dmg: s.dmg, w });
        }
        continue;
      } else if (s.k === 'nova') {
        s.x = P.x; s.y = P.y; s.r = s.area * Math.min(1, s.t / 0.42);
        this.inCircle(s.x, s.y, s.r, e => {
          if (s.hits.has(e.id)) return; s.hits.add(e.id);
          if (s.evo) this.freezeIt(e, 1.3); e.slow = Math.max(e.slow, s.dur);
          this.hit(e, s.dmg, w, s.kb, Math.atan2(e.y - s.y, e.x - s.x));
        });
        this.breakPots(s.x, s.y, s.r);
        continue;
      }
      // contact for travelling projectiles
      this.inCircle(s.x, s.y, s.r, e => {
        if (s.done || s.hits.has(e.id)) return;
        s.hits.add(e.id);
        this.hit(e, s.dmg, w, s.kb, s.k === 'axe' ? Math.atan2(e.y - P.y, e.x - P.x) : s.a);
        if (s.burst) { this.emit('boom', s.x, s.y, 20, 'arcane'); this.hitArea(s.x, s.y, 20 * this.S.area, s.dmg * 0.4, w, 20); }
        if (s.k !== 'axe' && s.pierce-- <= 0) s.done = 1;
        else if (s.k === 'bolt') s.tg = null;
      });
      this.breakPots(s.x, s.y, s.r);
    }
    if (this.shots.some(s => s.done)) this.shots = this.shots.filter(s => !s.done);

    for (const z of this.zones) {
      z.life -= dt; z.tick -= dt;
      if (z.tick <= 0) { z.tick += 0.4; this.inCircle(z.x, z.y, z.r, e => { if (z.slow) e.slow = Math.max(e.slow, z.slow); this.hit(e, z.dmg, z.w, 0, 0, true); }); }
    }
    if (this.zones.some(z => z.life <= 0)) this.zones = this.zones.filter(z => z.life > 0);
  },
});

const RAY_LEN = 190;
const WEAPON_AI = {
  sword(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return; w.t += s.cd;
    const P = G.P, near = G.nearest(P.x, P.y, s.area + 25);
    const a0 = near ? Math.atan2(near.y - P.y, near.x - P.x) : P.face, half = w.evo ? Math.PI : 1.25;
    const n = w.evo ? Math.min(4, s.amount) : s.amount;
    for (let i = 0; i < n; i++) G.later(i * 0.13, () => {
      // Alternate front/back, then fan out so extra slashes keep adding coverage.
      const a = a0 + (i % 2 ? Math.PI : 0) + (i >= 2 ? (i % 4 < 2 ? 0.6 : -0.6) : 0);
      G.emit('slash', P.x, P.y, a, s.area, half, w.evo, i);
      let hits = 0;
      G.inCircle(P.x, P.y, s.area, e => {
        const d = Math.atan2(e.y - P.y, e.x - P.x);
        if (w.evo || Math.abs(angDiff(d, a)) < half || hyp(e.x - P.x, e.y - P.y) < e.r + 8) { hits++; G.hit(e, s.dmg, w, s.kb, d); }
      });
      if (w.evo && hits) { const h = G.heal(Math.min(2.5, hits * 0.35)); if (h > 0.5) G.emit('leech', P.x, P.y); }
      G.breakPots(P.x + Math.cos(a) * s.area * 0.5, P.y + Math.sin(a) * s.area * 0.5, s.area * 0.6);
    });
  },
  bolt(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return;
    const P = G.P, used = new Set();
    if (!G.nearest(P.x, P.y, 240)) { w.t = 0.1; return; }
    w.t += s.cd;
    for (let i = 0; i < s.amount; i++) G.later(i * 0.07, () => {
      const tg = G.nearest(P.x, P.y, 240, used); if (tg) used.add(tg.id);
      const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : G.rng.range(0, TAU);
      G.shoot({ k: 'bolt', x: P.x, y: P.y - 4, a: a + (i - (s.amount - 1) / 2) * 0.35, spd: s.speed, dmg: s.dmg, pierce: s.pierce, kb: s.kb, w, tg, burst: w.evo, r: 4 });
      G.emit('shoot', 'bolt');
    });
  },
  dagger(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return;
    const P = G.P, tg = G.nearest(P.x, P.y, 230);
    if (!tg) { w.t = 0.1; return; }
    w.t += s.cd;
    const a = Math.atan2(tg.y - P.y, tg.x - P.x), n = s.amount;
    for (let i = 0; i < n; i++) G.shoot({ k: 'dagger', x: P.x, y: P.y - 3, a: a + (i - (n - 1) / 2) * 0.15, spd: s.speed, dmg: s.dmg, pierce: s.pierce, kb: s.kb, w, life: 0.95, r: 4 });
    G.emit('shoot', 'dagger');
  },
  aura(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return; w.t += s.cd;
    let n = 0;
    G.inCircle(G.P.x, G.P.y, s.area, e => { n++; if (w.evo) e.slow = Math.max(e.slow, 0.6); G.hit(e, s.dmg, w, s.kb, Math.atan2(e.y - G.P.y, e.x - G.P.x), true); });
    if (w.evo && n) G.heal(Math.min(1, n * 0.08));
  },
  orbit(G, w, s, dt) {
    const P = G.P;
    w.a += s.speed * dt;
    if (w.evo) w.on = 1;
    else if (w.on > 0) { w.on -= dt; if (w.on <= 0) w.t = s.cd; }
    else { w.t -= dt; if (w.t <= 0) { w.on = s.dur; G.emit('shoot', 'orbit'); } }
    w.grow = clamp((w.grow || 0) + (w.on > 0 ? dt * 5 : -dt * 5), 0, 1);
    if (w.on <= 0) return;
    const R = s.area * w.grow;
    for (let i = 0; i < s.amount; i++) {
      const a = w.a + i / s.amount * TAU, x = P.x + Math.cos(a) * R, y = P.y + Math.sin(a) * R;
      G.inCircle(x, y, 7, e => { if ((e.orbT || 0) > G.t) return; e.orbT = G.t + 0.3; G.hit(e, s.dmg, w, s.kb, Math.atan2(e.y - P.y, e.x - P.x)); });
      G.breakPots(x, y, 7);
    }
  },
  lightning(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return;
    const vis = G.visible(); if (!vis.length) { w.t = 0.15; return; }
    w.t += s.cd;
    for (let i = 0; i < s.amount; i++) G.later(i * 0.09, () => {
      const pool = vis.filter(e => !e.dead); if (!pool.length) return;
      const e = pool.find(q => q.boss) && G.rng.chance(0.4) ? pool.find(q => q.boss) : G.rng.pick(pool);
      let x = e.x, y = e.y;
      G.emit('strike', x, y); G.hitArea(x, y, s.area, s.dmg, w, s.kb);
      if (w.evo) {
        const seen = new Set([e.id]);
        for (let k = 0; k < 4; k++) { const n = G.nearest(x, y, 80, seen); if (!n) break; seen.add(n.id); G.emit('arc', x, y, n.x, n.y); x = n.x; y = n.y; G.hit(n, s.dmg * 0.6, w, s.kb); }
      }
    });
  },
  fire(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return; w.t += s.cd;
    const P = G.P;
    for (let i = 0; i < s.amount; i++) G.later(i * 0.12, () => {
      const pool = G.enemies.filter(e => !e.dead && hyp(e.x - P.x, e.y - P.y) < 170), e = pool.length ? G.rng.pick(pool) : null;
      const a = G.rng.range(0, TAU), tx = e ? e.x : P.x + Math.cos(a) * 80, ty = e ? e.y : P.y + Math.sin(a) * 80;
      G.shoot({ k: 'flask', meteor: w.evo, x0: w.evo ? tx + 60 : P.x, y0: w.evo ? ty : P.y, x: P.x, y: P.y, tx, ty, fly: 0.5, life: 2, area: s.area, dmg: s.dmg, dur: s.dur, w });
    });
    G.emit('shoot', 'flask');
  },
  frost(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return; w.t += s.cd;
    G.shoot({ k: 'nova', x: G.P.x, y: G.P.y, area: s.area, dmg: s.dmg, dur: s.dur, kb: s.kb, evo: w.evo, w, life: 0.46 });
    G.emit('nova', G.P.x, G.P.y, s.area, w.evo);
  },
  axe(G, w, s, dt) {
    w.t -= dt; if (w.t > 0) return;
    const P = G.P;
    w.t += s.cd;
    if (w.evo) { const o = G.rng.range(0, TAU); for (let i = 0; i < s.amount; i++) G.shoot({ k: 'axe', titan: 1, x: P.x, y: P.y, a: o + i / s.amount * TAU, rad: 14, spd: s.speed, dmg: s.dmg, kb: s.kb, w, r: s.area, life: 2 }); }
    else {
      const tg = G.nearest(P.x, P.y, 200), a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : P.face;
      for (let i = 0; i < s.amount; i++) G.shoot({ k: 'axe', x: P.x, y: P.y, a: a + (i - (s.amount - 1) / 2) * 0.55, v: s.speed, spd: s.speed, dmg: s.dmg, kb: s.kb, w, r: s.area, life: 4 });
    }
    G.emit('shoot', 'axe');
  },
  ray(G, w, s, dt) {
    const P = G.P;
    if (w.evo) { w.on = 1; w.a += dt * 1.15; w.beams = Array.from({ length: s.amount }, (_, i) => w.a + i / s.amount * TAU); }
    else if (w.on > 0) { w.on -= dt; if (w.on <= 0) { w.t = s.cd; w.beams = null; return; } }
    else {
      w.t -= dt; if (w.t > 0) return;
      const used = new Set(), beams = []; for (let i = 0; i < s.amount; i++) { const e = G.nearest(P.x, P.y, 190, used); if (!e) break; used.add(e.id); let a = Math.atan2(e.y - P.y, e.x - P.x); if (beams.some(b => Math.abs(angDiff(a, b)) < 0.35)) a = beams[0] + (i % 2 ? 0.45 : -0.45) * Math.ceil(i / 2); beams.push(a); }
      if (!beams.length) { w.t = 0.1; return; } w.beams = beams; w.on = s.dur; w.tick = 0; G.emit('shoot', 'ray');
    }
    w.tick = (w.tick || 0) - dt; if (w.tick > 0) return; w.tick = 0.12;
    for (const a of w.beams) G.inLine(P.x, P.y, a, RAY_LEN, s.area, e => G.hit(e, s.dmg, w, s.kb, a, true));
  },
  trail(G, w, s, dt) {
    G.plague = w.evo ? w : null; w.t -= dt; if (w.t > 0) return; const P = G.P;
    if (w.lx !== undefined && hyp(P.x - w.lx, P.y - w.ly) < 8) { w.t = 0.1; w.still = (w.still || 0) + 1; if (w.still < 12) return; }
    w.still = 0; w.t = s.cd; w.lx = P.x; w.ly = P.y; if (G.zones.length < 70) G.zones.push({ k: 'poison', x: P.x, y: P.y, r: s.area, life: s.dur, max: s.dur, tick: 0.1, dmg: s.dmg, w, slow: w.evo ? 0.6 : 0 });
  },
  spirit(G, w, s, dt) {
    const P = G.P, M = w.minions;
    while (M.length < s.amount) M.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: 0, a: M.length * 1.7 });
    M.length = s.amount;
    M.forEach((m, i) => {
      m.t -= dt; m.a += dt * 1.6;
      if (!m.tg || m.tg.dead || hyp(m.tg.x - P.x, m.tg.y - P.y) > 170) {
        const taken = new Set(M.map(q => q !== m && q.tg && !q.tg.dead ? q.tg.id : -1));
        m.tg = G.nearest(P.x + Math.cos(m.a) * 40, P.y + Math.sin(m.a) * 40, 150, taken);
      }
      const tx = m.tg ? m.tg.x : P.x + Math.cos(m.a + i) * 26, ty = m.tg ? m.tg.y - 2 : P.y - 6 + Math.sin(m.a + i) * 18;
      const d = hyp(tx - m.x, ty - m.y) || 1, sp = s.speed * (m.t > 0 ? 0.35 : 1), k = 1 - Math.exp(-dt * 9);
      m.vx = lerp(m.vx, (tx - m.x) / d * Math.min(sp, d * 8), k); m.vy = lerp(m.vy, (ty - m.y) / d * Math.min(sp, d * 8), k);
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (hyp(m.x - P.x, m.y - P.y) > 320) { m.x = P.x; m.y = P.y; }
      if (m.tg && m.t <= 0 && d < s.area + m.tg.r) {
        m.t = s.cd; const e = m.tg;
        G.emit('claw', e.x, e.y);
        if (w.evo) { G.emit('boom', e.x, e.y, 24, 'soul'); G.hitArea(e.x, e.y, 24 * G.S.area, s.dmg, w, s.kb); }
        else { G.hit(e, s.dmg, w, s.kb, Math.atan2(m.vy, m.vx)); }
        m.vx *= -0.8; m.vy *= -0.8;
      }
    });
  },
};
