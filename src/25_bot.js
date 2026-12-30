// Autopilot: plays the title-screen demo and drives headless balance runs.
class Bot {
  constructor(skill = 1) { this.skill = skill; this.t = 0; this.mx = 0; this.my = 0; this.rng = makeRng(99); }
  think(G, dt) {
    this.t -= dt;
    if (this.t > 0) return { mx: this.mx, my: this.my, dash: false, ult: false };
    this.t = 0.09 / this.skill; const sloppy = (1 - this.skill) * 5; // low skill: slow, noisy, forgets to dash
    const P = G.P, near = [];
    G.grid.each(P.x, P.y, 110, e => { if (!e.dead) near.push(e); });
    for (const b of G.bosses) near.push(b);
    const hot = G.stageIdx === 2 ? G.chunkAt(P.x, P.y).vents.filter(v => { const q = (G.t + v.ph) % VENT.cycle; return q > VENT.warn - 0.9 && q < VENT.warn + VENT.burn; }) : [];
    let best = -1e9, bx = 0, by = 0, dash = false;
    // Goal: closest worthwhile pickup, an altar, or drifting in a wide circle.
    let gx = P.x + Math.cos(G.t * 0.15) * 80, gy = P.y + Math.sin(G.t * 0.15) * 80, gw = 0.4, gd = 1e9;
    for (const g of G.gems) { const d = hyp(g.x - P.x, g.y - P.y) / (0.7 + g.v * 0.1); if (d < gd && d < 220) { gd = d; gx = g.x; gy = g.y; gw = 1; } }
    for (const o of G.items) { const d = hyp(o.x - P.x, o.y - P.y) * (o.k === 'chest' ? 0.3 : 0.6); if (d < gd) { gd = d; gx = o.x; gy = o.y; gw = 1.4; } }
    for (const a of G.altars) if (P.hp > G.S.maxHp * 0.5) { gx = a.x; gy = a.y; gw = 1.5; if (hyp(a.x - P.x, a.y - P.y) < a.r * 0.6) gw = 0.2; }
    const low = P.hp < G.S.maxHp * 0.4 ? 1.8 : 1;
    for (let i = 0; i <= 16; i++) {
      const a = i / 16 * TAU, m = i === 16 ? 0 : 1, cx = Math.cos(a) * m, cy = Math.sin(a) * m;
      let sc = 0;
      for (const T of [0.18, 0.45]) {
        const x = P.x + cx * G.S.move * T, y = P.y + cy * G.S.move * T;
        for (const e of near) { const ex = e.x + (P.x - e.x) * 0.25 * T, ey = e.y + (P.y - e.y) * 0.25 * T, d = hyp(ex - x, ey - y) - e.r - 5; if (d < 34) sc -= (d < 3 ? 9 : (34 - d) * 0.075) * low; }
        for (const b of G.bullets) { const d = hyp(b.x + b.vx * T - x, b.y + b.vy * T - y); if (d < 14) sc -= (14 - d) * 0.7 * low; }
        for (const v of hot) { const d = hyp(v.x - x, v.y - y); if (d < VENT.r + 6) sc -= 5 + (VENT.r + 6 - d) * 0.15; }
        for (const h of G.haz) {
          if (h.k === 'line') { const c = Math.cos(h.a), s = Math.sin(h.a), dx = x - h.x, dy = y - h.y, u = dx * c + dy * s, v = Math.abs(-dx * s + dy * c); if (u > -10 && u < h.len + 10 && v < h.w / 2 + 10) sc -= 6 + (h.w / 2 + 10 - v) * 0.2; }
          else { const d = hyp(h.x - x, h.y - y); if (d < h.r + 8) sc -= (h.k === 'web' ? 1.5 : 6) + (h.r + 8 - d) * 0.15; }
        }
      }
      const d0 = hyp(gx - P.x, gy - P.y), d1 = hyp(gx - P.x - cx * 24, gy - P.y - cy * 24);
      sc += (d0 - d1) / 24 * gw * 2.2 + (cx * this.mx + cy * this.my) * 0.35;
      if (G.blocked(P.x + cx * 16, P.y + cy * 16)) sc -= 3;
      sc += sloppy * this.rng();
      if (sc > best) { best = sc; bx = cx; by = cy; }
    }
    if (best < -7 && P.dashCd <= 0 && this.rng() < this.skill) dash = true;
    this.mx = bx; this.my = by;
    const crowd = near.filter(e => !e.boss && hyp(e.x - P.x, e.y - P.y) < 80).length;
    return { mx: bx, my: by, dash, ult: P.ult >= 1 && (crowd > 9 || G.bosses.length > 0 || low > 1) };
  }
  // Sensible build order: finish weapons, take the passives that evolve them.
  choose(G) {
    let bi = 0, bs = -1;
    G.choices.forEach((c, i) => {
      let s = this.rng() * 1.6;
      if (c.kind === 'w') s += c.lv > 1 ? 3 : G.weapons.length < 4 ? 2.6 : 1.2;
      else if (c.kind === 'p') s += c.lv > 1 ? 1.4 : G.weapons.some(w => WEAPONS[w.id].need === c.id) ? 3.2 : 1.2;
      if (s > bs) { bs = s; bi = i; }
    });
    return bi;
  }
}
