// Hero ultimates, stage terrain and allies.
const ULTS = {
  knight: { name: ['旋刃壁垒', 'Blade Bulwark'], desc: ['3 秒内无敌，旋身斩击四周', 'Spin for 3 seconds, immune to damage'] },
  mage: { name: ['时间凝滞', 'Stopped Time'], desc: ['冻结视野内所有敌人，清除弹幕', 'Freeze everything in sight and erase bullets'] },
  ranger: { name: ['箭雨', 'Rain of Arrows'], desc: ['漫天箭矢落向敌人', 'Arrows pour down on your enemies'] },
  priest: { name: ['天国之光', 'Light of Heaven'], desc: ['回复生命，圣光三度荡开敌人', 'Heal, then three waves of light push enemies away'] },
  barbarian: { name: ['嗜血狂怒', 'Bloodrage'], desc: ['7 秒内伤害、速度大增，击杀回血', '7 seconds of damage, speed and healing kills'] },
  necro: { name: ['亡者苏醒', 'Rise, Fallen'], desc: ['召唤骷髅大军为你作战 12 秒', 'A skeleton host fights for you for 12 seconds'] },
  star: { name: ['坍缩之星', 'Collapsing Star'], desc: ['召出黑洞吸住敌人和弹幕，随后爆发', 'A black hole swallows enemies and bullets, then bursts'] },
  witch: { name: ['群蛙咒', 'Frog Hex'], desc: ['把视野内的敌人变成青蛙 6 秒，不会伤人且受伤加倍', 'Turns enemies in sight into harmless frogs for 6 seconds; they take double damage'] },
};
const HOLE = { T: 2.4, r: 175 };

Object.assign(Game.prototype, {
  ultPower() { return 20 * this.hpScale() * this.mul.hp * Math.sqrt(this.S.might); }, // stays relevant as monsters grow
  chargeUlt(v) { const P = this.P; if (this.relic.core) v *= 1.6; if (P.ult < 1 && !this.ultOn) { P.ult = Math.min(1, P.ult + v / (60 + this.t / 60 * 50)); if (P.ult >= 1) this.emit('ultReady'); } },
  castUlt() {
    const P = this.P, D = this.ultPower(); if (P.ult < 1 || this.mode !== 'play') return;
    P.ult = 0; this.emit('ult', P.x, P.y, this.charId);
    const wave = (r, dmg, kb, fx) => { this.emit('ultWave', P.x, P.y, r, fx); this.inCircle(P.x, P.y, r, e => this.hit(e, dmg, null, kb, Math.atan2(e.y - P.y, e.x - P.x), true)); this.breakPots(P.x, P.y, r); };
    switch (this.charId) {
      case 'knight': this.ultOn = 3; P.inv = 3.2; for (let i = 0; i < 20; i++) this.later(i * 0.15, () => { this.emit('spin', P.x, P.y, 72); this.inCircle(P.x, P.y, 72, e => this.hit(e, D * 0.28, null, 60, Math.atan2(e.y - P.y, e.x - P.x), true)); this.bullets = this.bullets.filter(b => hyp(b.x - P.x, b.y - P.y) > 76); this.breakPots(P.x, P.y, 72); }); break;
      case 'mage': this.bullets.length = 0; this.haz = this.haz.filter(h => h.k === 'web'); for (const e of this.visible()) { this.freezeIt(e, 4); if (e.boss) { e.slow = 4; e.stun = 2.2; } this.hit(e, D * 0.6, null, 0, 0, true); } this.emit('ultWave', P.x, P.y, 260, 'ice'); break;
      case 'ranger': for (let i = 0; i < 46; i++) this.later(0.1 + i * 0.055, () => { const v = this.visible(), e = v.length ? this.rng.pick(v) : null, x = e ? e.x : P.x + this.rng.range(-130, 130), y = e ? e.y : P.y + this.rng.range(-90, 90); this.emit('fall', x, y); this.hitArea(x, y, 22, D * 0.62, null, 30); }); break;
      case 'priest': this.heal(this.S.maxHp * 0.4); P.inv = Math.max(P.inv, 2); for (let i = 0; i < 3; i++) this.later(i * 0.55, () => { wave(135 + i * 15, D * 0.55, 260, 'holy'); this.bullets = this.bullets.filter(b => hyp(b.x - P.x, b.y - P.y) > 150); }); break;
      case 'barbarian': this.frenzy = 7; this.recalc(); wave(90, D * 0.5, 240, 'fire'); break;
      case 'necro': for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; this.allies.push({ x: P.x + Math.cos(a) * 34, y: P.y + Math.sin(a) * 34, life: 12 + this.rng() * 1.5, t: i * 0.03, a, flip: false }); } this.emit('ultWave', P.x, P.y, 60, 'soul'); break;
      case 'star': this.hole = { x: P.x + Math.cos(P.face) * 62, y: P.y + Math.sin(P.face) * 62, t: 0, tick: 0, D }; P.inv = Math.max(P.inv, 2); break;
      case 'witch': for (const e of this.visible()) { if (e.boss) { e.slow = 6; e.stun = 1.2; } else e.frog = 6; this.emit('blinkS', e.x, e.y); this.hit(e, D * (e.boss ? 1.6 : 0.4), null, 0, 0, true); } this.haz = this.haz.filter(h => !h.src || !h.src.frog); this.emit('ultWave', P.x, P.y, 240, 'goo'); break;
    }
  },
  stepExtras(dt) {
    const P = this.P;
    if (this.ultOn > 0) { this.ultOn -= dt; if (this.ultOn <= 0) this.ultOn = 0; }
    if (this.frenzy > 0) { this.frenzy -= dt; if (this.frenzy <= 0) { this.frenzy = 0; this.recalc(); } }
    const H = this.hole; if (H) { // the Stargazer's black hole: drag everything in, then burst
      H.t += dt; H.tick -= dt; const bite = H.tick <= 0; if (bite) H.tick = 0.2;
      for (const e of this.enemies) { if (e.dead || e.boss) continue; const dx = H.x - e.x, dy = H.y - e.y, d = hyp(dx, dy) || 1; if (d < HOLE.r) { const v = Math.min(d, (230 - d * 0.7) * (e.elite ? 0.35 : 1) * dt); e.x += dx / d * v; e.y += dy / d * v; } }
      for (const b of this.bullets) { const dx = H.x - b.x, dy = H.y - b.y, d = hyp(dx, dy) || 1; if (d < 14) b.done = 1; else if (d < HOLE.r) { b.vx += dx / d * 420 * dt; b.vy += dy / d * 420 * dt; } }
      if (bite) this.inCircle(H.x, H.y, 34, e => this.hit(e, H.D * 0.17, null, 0, 0, true));
      if (H.t > HOLE.T) { this.hole = null; this.emit('boom', H.x, H.y, 95, 'void'); this.emit('ultWave', H.x, H.y, 95, 'void'); this.hitArea(H.x, H.y, 95, H.D * 1.1, null, 220); this.breakPots(H.x, H.y, 95); }
    }
    // allies: simple melee fighters that share out the closest targets
    if (this.allies.length) {
      const D = this.ultPower() * 0.42, taken = new Set();
      for (const m of this.allies) {
        m.life -= dt; m.t -= dt; if (m.tg && (m.tg.dead || hyp(m.tg.x - P.x, m.tg.y - P.y) > 200)) m.tg = null;
        if (!m.tg) m.tg = this.nearest(m.x, m.y, 150, taken) || this.nearest(m.x, m.y, 150); if (m.tg) taken.add(m.tg.id);
        const tx = m.tg ? m.tg.x : P.x + Math.cos(m.a) * 30, ty = m.tg ? m.tg.y : P.y + Math.sin(m.a) * 30, dx = tx - m.x, dy = ty - m.y, d = hyp(dx, dy) || 1, stop = m.tg ? m.tg.r + 5 : 4;
        if (d > stop) { m.x += dx / d * 105 * dt; m.y += dy / d * 105 * dt; } if (Math.abs(dx) > 2) m.flip = dx < 0;
        if (m.tg && d < stop + 3 && m.t <= 0) { m.t = 0.45; m.swing = 0.15; this.hit(m.tg, D, null, 50, Math.atan2(dy, dx)); }
        m.swing = (m.swing || 0) - dt;
        for (const q of this.allies) if (q !== m) { const ax = m.x - q.x, ay = m.y - q.y, a = hyp(ax, ay) || 0.1; if (a < 9) { m.x += ax / a * 0.5; m.y += ay / a * 0.5; } }
      }
      if (this.allies.some(m => m.life <= 0)) { for (const m of this.allies) if (m.life <= 0) this.emit('puff', m.x, m.y); this.allies = this.allies.filter(m => m.life > 0); }
    }
    if (this.stageIdx === 3) this.stepRifts();
    // forge vents: rumble, then erupt on a fixed rhythm. They burn monsters as well.
    if (this.stageIdx === 2) {
      const w = this.view.w / 2 + 40, h = this.view.h / 2 + 40;
      for (let j = Math.floor((P.y - h) / CHUNK); j <= Math.floor((P.y + h) / CHUNK); j++) for (let i = Math.floor((P.x - w) / CHUNK); i <= Math.floor((P.x + w) / CHUNK); i++) for (const v of this.chunk(i, j).vents) {
        const q = (this.t + v.ph) % VENT.cycle, was = v.q; v.q = q;
        if (q >= VENT.warn && q < VENT.warn + VENT.burn) {
          if (was < VENT.warn) this.emit('vent', v.x, v.y);
          v.tick = (v.tick || 0) - dt; if (v.tick <= 0) { v.tick = 0.3; this.inCircle(v.x, v.y, VENT.r, e => this.hit(e, 7 * this.hpScale(), null, 30, Math.atan2(e.y - v.y, e.x - v.x), true)); }
          if (hyp(P.x - v.x, P.y - v.y) < VENT.r) this.hurt(11 * this.dmgScale(), 'vent');
        }
      }
    }
  },
  // Throne rifts: step in to be flung about 130 px the way you are heading, untouchable for a moment.
  stepRifts() {
    const P = this.P; for (const q of this.chunkAt(P.x, P.y).rifts) {
      if (this.t < q.ready || hyp(P.x - q.x, P.y - q.y) > RIFT.r) continue;
      const v = hyp(P.vx, P.vy), a = v > 5 ? Math.atan2(P.vy, P.vx) : this.rng.range(0, TAU), x0 = P.x, y0 = P.y;
      for (let d = 130; d >= 50; d -= 16) { const x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d; if (this.blocked(x, y) || this.chunkAt(x, y).solids.some(s => hyp(s.x - x, s.y - y) < 18)) continue; P.x = x; P.y = y; break; }
      q.ready = this.t + RIFT.cycle; P.inv = Math.max(P.inv, 0.6); this.emit('rift', x0, y0, P.x, P.y);
      this.inCircle(P.x, P.y, 46, e => this.hit(e, 14 * this.hpScale(), null, 160, Math.atan2(e.y - P.y, e.x - P.x), true)); return;
    }
  },
  onIce() { if (this.stageIdx !== 1) return false; for (const q of this.chunkAt(this.P.x, this.P.y).ice) if (((this.P.x - q.x) / q.rx) ** 2 + ((this.P.y - q.y) / q.ry) ** 2 < 1) return true; return false; },
});
// q runs 0..cycle: quiet, then a glow from (warn - 1.1), then fire for `burn` seconds.
const RIFT = { cycle: 9, r: 13 };
const VENT = { cycle: 6, warn: 3.4, burn: 1.3, r: 21 };
