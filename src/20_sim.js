// Deterministic game simulation. The shell feeds input, reads state and drains `ev`.
const CHUNK = 256;
const PLAYER_R = 5;
const xpNeed = l => Math.round(5 + (l - 1) * 4.5 + Math.pow(l - 1, 1.6) * 0.6);

class Game {
  constructor(o) {
    this.seed = o.seed >>> 0;
    this.rng = makeRng(this.seed);
    this.stageIdx = o.stage | 0; this.stage = STAGES[this.stageIdx];
    this.abyss = o.abyss | 0; this.charId = o.char; this.demo = !!o.demo;
    this.view = o.view || { w: 520, h: 300 };
    this.t = 0; this.mode = 'play'; this.endless = false; this.won = false;
    this.ev = [];
    this.enemies = []; this.bosses = []; this.shots = []; this.bullets = []; this.zones = [];
    this.haz = []; this.gems = []; this.items = []; this.timers = []; this.altars = []; this.allies = [];
    this.grid = new Grid(); this.chunks = new Map(); this.nextId = 1;
    this.eventIdx = 0; this.spawnT = 0; this.flowT = 0; this.altarT = 70; this.slowT = 0;
    this.kills = 0; this.goldGot = 0; this.bossKills = 0; this.evolved = 0; this.altarsDone = 0;
    this.lastHurt = 0; this.untouched = 0; this.killedBy = null; this.dealt = {};
    this.level = 1; this.xp = 0; this.pending = 0; this.choices = null; this.chest = null; this.banned = {}; this.relic = {}; this.relicPick = false; this.shellT = 0; this.lodeT = 15; this.killN = 0; this.stormT = 0;
    const S = Object.assign({}, BASE_STATS), ch = CHARACTERS[o.char];
    const add = a => { for (const k in a) S[k] += a[k]; };
    add(ch.stats);
    for (const id in (o.shop || {})) for (let i = 0; i < o.shop[id]; i++) add(SHOP[id].add);
    this.base = S; this.S = Object.assign({}, S);
    this.rerolls = S.reroll; this.banishes = S.banish; this.revives = S.revive;
    this.P = { x: 0, y: 0, vx: 0, vy: 0, hp: S.maxHp, face: 0, flip: false, inv: 0, dash: 0, dashCd: 0, dashA: 0, chill: 0, moving: false, web: 0, ult: 0 };
    this.weapons = []; this.passives = [];
    const A = this.abyss;
    this.mul = { hp: this.stage.hp * (1 + A * 0.15), dmg: this.stage.dmg * (1 + A * 0.07), spd: 1 + A * 0.03, gold: this.stage.gold * (1 + A * 0.25), count: 1, elite: 1 };
    this.daily = o.daily || null; for (const m of o.mods || []) MUTATORS[m].apply(this);
    this.P.hp = this.base.maxHp; this.S = Object.assign({}, this.base); this.addWeapon(ch.weapon);
  }

  // ---------- helpers ----------
  emit(...a) { if (this.ev.length < 600) this.ev.push(a); }
  later(d, fn) { this.timers.push({ t: d, fn }); }
  hpScale() { const m = this.t / 60, x = Math.max(0, m - 10); return (1.05 + 0.45 * m + 0.17 * m * m) * (1 + x * 0.35); }
  dmgScale() { return (1.08 + this.t / 60 * 0.11) * this.mul.dmg; }
  inView(x, y, pad = 0) { return Math.abs(x - this.P.x) < this.view.w / 2 + pad && Math.abs(y - this.P.y) < this.view.h / 2 + pad; }
  nearest(x, y, maxR, skip) {
    let best = null, bd = maxR * maxR;
    for (const e of this.enemies) {
      if (e.dead || (skip && skip.has(e.id))) continue;
      const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  visible() { return this.enemies.filter(e => !e.dead && this.inView(e.x, e.y, 4)); }
  inCircle(x, y, r, fn) {
    this.grid.each(x, y, r + 10, e => {
      if (e.dead) return;
      const dx = e.x - x, dy = e.y - y, q = r + e.r;
      if (dx * dx + dy * dy < q * q) fn(e);
    });
    for (const e of this.bosses) {
      if (e.dead || e.air) continue;
      const dx = e.x - x, dy = e.y - y, q = r + e.r;
      if (dx * dx + dy * dy < q * q) fn(e);
    }
  }

  // ---------- map ----------
  chunk(cx, cy) {
    const key = cx * 100003 + cy;
    let c = this.chunks.get(key);
    if (c) return c;
    const g = makeRng(hash2(cx, cy, this.seed));
    c = { cx, cy, solids: [], pots: [], ice: [], vents: [], rifts: [], seed: hash2(cx + 7, cy - 3, this.seed) };
    const X = cx * CHUNK, Y = cy * CHUNK, taken = [];
    const place = (n, pad, gap, fn) => {
      for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) {
        const x = X + g.range(pad, CHUNK - pad), y = Y + g.range(pad, CHUNK - pad);
        if (hyp(x, y) < 60) continue; // keep the start area clear
        if (taken.some(q => hyp(q.x - x, q.y - y) < gap)) continue;
        const o = fn(x, y); taken.push(o); break;
      }
    };
    // Solids stay 26px off the chunk edge so an actor only needs to test its own chunk.
    place(g.int(1, 3), 28, 52, (x, y) => { const o = { x, y, r: 9, k: g.weighted([['pillar', 5], ['brazier', 3], ['tomb', 3]]), v: g.int(0, 3) }; c.solids.push(o); return o; });
    place(g.chance(0.6) ? g.int(1, 2) : 0, 20, 30, (x, y) => { const o = { x, y, r: 6, k: g.int(0, 1) }; c.pots.push(o); return o; });
    if (this.stageIdx === 1) place(g.chance(0.75) ? g.int(1, 2) : 0, 46, 80, (x, y) => { const o = { x, y, rx: g.range(26, 44), ry: g.range(16, 28) }; c.ice.push(o); return o; });
    if (this.stageIdx === 2) place(g.chance(0.7) ? g.int(1, 2) : 0, 30, 60, (x, y) => { const o = { x, y, ph: g.range(0, 6), q: 0 }; c.vents.push(o); return o; });
    if (this.stageIdx === 3) place(g.chance(0.55) ? 1 : 0, 34, 60, (x, y) => { const o = { x, y, ready: 0 }; c.rifts.push(o); return o; });
    this.chunks.set(key, c);
    return c;
  }
  chunkAt(x, y) { return this.chunk(Math.floor(x / CHUNK), Math.floor(y / CHUNK)); }
  pushOut(o, r) {
    const c = this.chunkAt(o.x, o.y);
    for (const s of c.solids) {
      const dx = o.x - s.x, dy = o.y - s.y, q = s.r + r, d2 = dx * dx + dy * dy;
      if (d2 < q * q) { const d = Math.sqrt(d2) || 1; o.x = s.x + dx / d * q; o.y = s.y + dy / d * q; }
    }
  }
  // Calls fn for every enemy touching a beam from (x, y) along angle a.
  inLine(x, y, a, len, w, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (const e of this.enemies) { if (e.dead || e.air) continue; const dx = e.x - x, dy = e.y - y, u = dx * c + dy * s; if (u > -e.r && u < len + e.r && Math.abs(dy * c - dx * s) < w + e.r) fn(e); }
  }
  blocked(x, y) { for (const s of this.chunkAt(x, y).solids) if (hyp(x - s.x, y - s.y) < s.r) return true; return false; }
  breakPots(x, y, r) {
    const c0x = Math.floor((x - r) / CHUNK), c1x = Math.floor((x + r) / CHUNK), c0y = Math.floor((y - r) / CHUNK), c1y = Math.floor((y + r) / CHUNK);
    for (let j = c0y; j <= c1y; j++) for (let i = c0x; i <= c1x; i++) {
      const c = this.chunk(i, j);
      for (let k = c.pots.length - 1; k >= 0; k--) {
        const p = c.pots[k];
        if (hyp(p.x - x, p.y - y) < r + p.r) {
          c.pots.splice(k, 1); this.emit('pot', p.x, p.y);
          const roll = this.rng.weighted([['coin', 62], ['heart', 16], ['none', 14], ['magnet', 3.5 * this.S.luck], ['bomb', 3.5 * this.S.luck]]);
          if (roll === 'coin') this.drop('coin', p.x, p.y, this.rng.int(2, 5)); else if (roll !== 'none') this.drop(roll, p.x, p.y);
        }
      }
    }
  }
  drop(k, x, y, v = 1) {
    if (k === 'heart' && this.noHearts) return; this.items.push({ k, x, y, v, t: 0, pull: 0, vx: this.rng.range(-20, 20), vy: this.rng.range(-20, 20) }); }
  dropGem(x, y, v) {
    if (this.gems.length > 320) { // merge instead of growing without bound
      const g = this.gems[this.rng.int(0, this.gems.length - 1)];
      g.v += v; return;
    }
    this.gems.push({ x: x + this.rng.range(-4, 4), y: y + this.rng.range(-4, 4), v, pull: 0 });
  }

  // ---------- build ----------
  addWeapon(id) { const w = { id, lv: 1, evo: false, t: 0.4, a: 0, on: 0, minions: [], total: 0 }; this.weapons.push(w); this.recalc(); return w; }
  recalc() {
    const old = this.S.maxHp, S = Object.assign({}, this.base);
    for (const p of this.passives) { const a = PASSIVES[p.id].add; for (const k in a) S[k] += a[k] * p.lv; }
    S.cd = Math.max(0.35, S.cd);
    if (this.buff) { S.might += 0.5; S.move += 12; }
    if (this.frenzy > 0) { S.might += 0.7; S.move += 22; S.cd *= 0.65; }
    this.S = S;
    if (S.maxHp > old) this.P.hp += S.maxHp - old;
    for (const w of this.weapons) w.s = this.weaponStats(w.id, w.lv, w.evo);
  }
  weaponStats(id, lv, evo) {
    const d = WEAPONS[id], s = Object.assign({ amount: 0, area: 0, speed: 0, dur: 0, pierce: 0 }, d.base), S = this.S;
    const add = a => { for (const k in a) s[k] += a[k]; };
    for (let i = 0; i < lv - 1; i++) add(d.lv[i]);
    if (evo) add(d.evo);
    s.dmg *= S.might; s.cd = Math.max(0.08, s.cd * S.cd); s.area *= S.area; s.speed *= S.pspd; s.dur *= S.dur;
    if (s.amount) s.amount += S.amount;
    return s;
  }
  has(id) { return this.weapons.find(w => w.id === id) || this.passives.find(p => p.id === id); }
  canEvolve(w) { return !w.evo && w.lv >= MAX_WLV && this.passives.some(p => p.id === WEAPONS[w.id].need); }

  options() {
    const out = [];
    for (const w of this.weapons) if (w.lv < MAX_WLV) out.push([{ kind: 'w', id: w.id, lv: w.lv + 1 }, 1.7]);
    for (const p of this.passives) if (p.lv < PASSIVES[p.id].max) out.push([{ kind: 'p', id: p.id, lv: p.lv + 1 }, 1.2]);
    if (this.weapons.length < MAX_WEAPONS) for (const id in WEAPONS) if (!this.has(id) && !this.banned[id]) out.push([{ kind: 'w', id, lv: 1 }, 1]);
    if (this.passives.length < MAX_PASSIVES) for (const id in PASSIVES) if (!this.has(id) && !this.banned[id]) {
      const pairs = this.weapons.some(w => WEAPONS[w.id].need === id);
      out.push([{ kind: 'p', id, lv: 1 }, pairs ? 1.5 : 0.8]);
    }
    return out;
  }
  rollChoices() {
    const pool = this.options(), res = [], n = this.relic.dice || this.rng.chance((this.S.luck - 1) * 1.2 + 0.1) ? 4 : 3;
    while (res.length < n && pool.length) {
      const c = this.rng.weighted(pool); res.push(c);
      pool.splice(pool.findIndex(e => e[0] === c), 1);
    }
    if (!res.length) res.push({ kind: 'x', id: 'gold' }, { kind: 'x', id: 'heal' });
    this.choices = res;
  }
  rollRelics() {
    const pool = Object.keys(RELICS).filter(id => !this.relic[id]), res = [];
    while (res.length < 3 && pool.length) res.push({ kind: 'r', id: pool.splice(this.rng.int(0, pool.length - 1), 1)[0] });
    this.choices = res.length ? res : [{ kind: 'x', id: 'gold' }, { kind: 'x', id: 'heal' }];
  }
  offerRelic() { this.relicPick = true; this.mode = 'level'; this.rollRelics(); }
  takeRelic(id) {
    this.relic[id] = 1; const add = RELICS[id].add; for (const k in add) this.base[k] += add[k];
    if (id === 'glass') { this.base.might += 0.35; this.base.maxHp = Math.round(this.base.maxHp * 0.8); } if (id === 'dice') this.rerolls += 3; if (id === 'shell') this.shell = true;
    this.recalc(); this.P.hp = Math.min(this.P.hp, this.S.maxHp);
  }
  apply(c) {
    if (c.kind === 'r') return this.takeRelic(c.id);
    if (c.kind === 'w') { const w = this.weapons.find(q => q.id === c.id); if (w) { w.lv = c.lv; this.recalc(); } else this.addWeapon(c.id); }
    else if (c.kind === 'p') { const p = this.passives.find(q => q.id === c.id); if (p) p.lv = c.lv; else this.passives.push({ id: c.id, lv: c.lv }); this.recalc(); }
    else if (c.id === 'gold') this.addGold(25); else this.heal(30);
  }
  pick(i) {
    if (this.mode !== 'level' || !this.choices[i]) return;
    this.apply(this.choices[i]); if (this.relicPick) this.relicPick = false; else this.pending--; this.choices = null;
    if (this.pending > 0) this.rollChoices(); else { this.mode = 'play'; this.P.inv = Math.max(this.P.inv, 0.6); }
  }
  reroll() { if (this.mode === 'level' && this.rerolls > 0) { this.rerolls--; if (this.relicPick) this.rollRelics(); else this.rollChoices(); } }
  banish(i) {
    const c = this.choices && this.choices[i];
    if (this.mode !== 'level' || !c || this.banishes < 1 || c.kind === 'x' || c.kind === 'r' || c.lv > 1) return false;
    this.banishes--; this.banned[c.id] = 1; this.rollChoices(); return true;
  }
  skip() { if (this.mode === 'level') { this.choices = [{ kind: 'x', id: 'heal' }]; this.pick(0); } }
  openChest() {
    const items = [], gold = this.rng.int(18, 34);
    const n = this.rng.weighted([[1, 70], [2, 22 * this.S.luck], [3, 8 * this.S.luck]]);
    for (let i = 0; i < n; i++) {
      const w = this.weapons.find(q => this.canEvolve(q));
      if (w) { w.evo = true; w.t = 0.3; w.on = 0; w.minions = []; this.evolved++; this.recalc(); items.push({ kind: 'evo', id: w.id }); continue; }
      const pool = this.options().filter(e => e[0].lv > 1);
      if (!pool.length) break;
      const c = this.rng.weighted(pool); this.apply(c); items.push(c);
    }
    this.chest = { items, gold: this.addGold(gold) }; this.mode = 'chest';
    this.emit('chest', this.P.x, this.P.y, items.some(i => i.kind === 'evo'));
  }
  closeChest() { if (this.mode === 'chest') { this.mode = this.pending > 0 ? 'level' : 'play'; this.chest = null; this.P.inv = Math.max(this.P.inv, 0.8); if (this.pending) this.rollChoices(); } }
  goEndless() { if (this.mode === 'won') { this.endless = true; this.calm = false; this.mode = 'play'; this.P.inv = 2; } }

  addGold(v) { const g = Math.max(1, Math.round(v * this.S.gold * this.mul.gold)); this.goldGot += g; return g; }
  dashMax() { return this.relic.swift ? 1.32 : 2.2; }
  heal(v) { const P = this.P, b = P.hp; P.hp = Math.min(this.S.maxHp, P.hp + v); return P.hp - b; }
  gainXp(v) {
    this.xp += v * this.S.xp;
    while (this.xp >= xpNeed(this.level)) { this.xp -= xpNeed(this.level); this.level++; this.pending++; this.emit('level', this.P.x, this.P.y); }
  }

  // ---------- damage ----------
  hit(e, dmg, w, kb = 0, ang = 0, quiet) {
    if (e.dead) return;
    const crit = this.rng.chance(this.S.crit);
    let d = dmg * this.rng.range(0.9, 1.1) * (crit ? 2 : 1);
    if (e.freeze > 0) d *= 1.35; if (e.frog > 0) d *= 2;
    if (e.boss) { this.chargeUlt(0.25); const age = this.t - e.born; if (age > 60) d *= 1 + (age - 60) * 0.02; } // long fights speed up, so a weak build never stalls
    const real = Math.min(d, e.hp);
    e.hp -= d; e.flash = 0.09;
    if (w) { w.total += real; }
    if (kb && !e.boss) { const k = kb * (1 - (e.kbRes || 0)) * (e.elite ? 0.3 : 1); e.kx += Math.cos(ang) * k; e.ky += Math.sin(ang) * k; }
    this.emit('hit', e.x, e.y - e.r, Math.round(d), crit, quiet);
    if (crit && this.relic.storm && this.stormT <= 0) {
      this.stormT = 0.22; const ex = e.x, ey = e.y, id = e.id, D = this.ultPower() * 0.3;
      this.later(0.05, () => { const t = this.nearest(ex, ey, 95, new Set([id])) || (e.dead ? null : e); if (t) { this.emit('strike', t.x, t.y); this.hitArea(t.x, t.y, 16, D, null, 20); } });
    }
    if (e.hp <= 0) this.kill(e);
  }
  hitArea(x, y, r, dmg, w, kb, slow, freeze) {
    this.inCircle(x, y, r, e => {
      if (slow) e.slow = Math.max(e.slow, slow);
      if (freeze) this.freezeIt(e, freeze);
      this.hit(e, dmg, w, kb, Math.atan2(e.y - y, e.x - x));
    });
    this.breakPots(x, y, r);
  }
  freezeIt(e, t) { if (e.boss) e.slow = Math.max(e.slow, t); else e.freeze = Math.max(e.freeze, e.elite ? t * 0.4 : t); }
  kill(e) {
    if (this.plague && e.slow > 0 && !e.boss && this.zones.length < 70 && this.rng.chance(0.3)) this.zones.push({ k: 'poison', x: e.x, y: e.y, r: this.plague.s.area * 0.8, life: 1.5, max: 1.5, tick: 0.2, dmg: this.plague.s.dmg * 0.6, w: this.plague, slow: 0.6 });
    e.dead = true; this.kills++; this.chargeUlt(e.elite ? 14 : 1); if (this.frenzy > 0) this.heal(0.6);
    this.emit('kill', e.x, e.y, e.type, e.elite, e.boss);
    const R = this.rng, L = this.S.luck;
    if (this.relic.vamp && ++this.killN % 25 === 0 && this.heal(3) > 0.5) this.emit('leech', this.P.x, this.P.y);
    if (this.relic.powder && !e.boss && R.chance(0.1)) { const x = e.x, y = e.y; this.later(0.08, () => { this.emit('boom', x, y, 32, 'fire'); this.hitArea(x, y, 32, this.ultPower() * 0.35, null, 90); }); }
    if (e.boss) {
      this.bossKills++; (this.bossLog ||= []).push([e.type, e.born, this.t]);
      for (let i = 0; i < 14; i++) this.drop('coin', e.x + R.range(-24, 24), e.y + R.range(-24, 24), R.int(3, 6));
      if (!e.final) this.drop('relic', e.x - 16, e.y + 8);
      this.drop('chest', e.x, e.y); this.drop('heart', e.x + 14, e.y + 10);
      for (let i = 0; i < 12; i++) this.dropGem(e.x + R.range(-26, 26), e.y + R.range(-26, 26), 8 + Math.floor(this.t / 40));
      this.bullets.length = 0; this.haz.length = 0;
      if (e.final) {
        this.won = this.calm = true;
        for (const q of this.enemies) if (!q.dead && !q.boss) { q.dead = true; this.kills++; this.emit('kill', q.x, q.y, q.type); }
        this.later(0.7, () => { for (const o of this.items) if (o.k !== 'chest' && o.k !== 'relic') o.pull = 60; for (const g of this.gems) g.pull = 60; }); // nothing the boss dropped is lost
        this.later(2.6, () => { if (this.mode === 'play') { this.mode = 'won'; this.emit('won'); } });
      }
      return;
    }
    if (e.type === 'thief') { for (let i = 0; i < 12; i++) this.drop('coin', e.x + R.range(-10, 10), e.y + R.range(-10, 10), R.int(3, 6)); this.emit('thiefDead', e.x, e.y); return; }
    if (e.elite) { this.drop('chest', e.x, e.y); for (let i = 0; i < 6; i++) this.dropGem(e.x + R.range(-12, 12), e.y + R.range(-12, 12), 4); return; }
    const d = ENEMIES[e.type];
    if (d.split) for (let i = 0; i < 2; i++) { const s = this.spawn(d.split, e.x + R.range(-5, 5), e.y + R.range(-5, 5)); if (s) { s.kx = R.range(-90, 90); s.ky = R.range(-90, 90); s.noDrop = R.chance(0.5); } }
    if (e.type === 'bomber') this.explode(e.x, e.y, e.dmg);
    if (d.shatter && this.bullets.length < 60 && this.inView(e.x, e.y, 0)) { const a = R.range(0, TAU); for (let i = 0; i < d.shatter; i++) this.fire('void', e.x, e.y, a + i / d.shatter * TAU, 62, e.dmg * 0.6, { life: 1.9, by: e.type }); }
    if (e.noDrop) return;
    this.dropGem(e.x, e.y, d.xp + (R.chance(this.t / 1500) ? 1 : 0));
    if (R.chance(0.022 * L)) this.drop('coin', e.x, e.y, R.int(1, 3));
    else if (R.chance(0.0035 * L)) this.drop('heart', e.x, e.y);
    else if (R.chance(0.0007 * L)) this.drop(R.pick(['magnet', 'bomb']), e.x, e.y);
  }
  explode(x, y, dmg) { // bomber blast: hurts everyone, so it can be turned on the horde
    this.emit('boom', x, y, 34, 'fire');
    this.later(0.02, () => {
      this.inCircle(x, y, 34, e => this.hit(e, 30 + this.t / 12, null, 120, Math.atan2(e.y - y, e.x - x)));
      if (hyp(this.P.x - x, this.P.y - y) < 30) this.hurt(dmg, 'bomber');
    });
  }
  hurt(dmg, by) {
    const P = this.P;
    if (P.inv > 0 || P.dash > 0 || this.calm || this.mode !== 'play') return false;
    if (this.shell) { this.shell = false; this.shellT = 18; P.inv = 0.7; this.emit('shellBreak', P.x, P.y); return true; }
    const d = Math.max(1, dmg - this.S.armor);
    P.hp -= d; P.inv = 0.5; this.lastHurt = this.t;
    this.emit('hurt', P.x, P.y, Math.round(d));
    if (this.relic.thorns) { const D = this.ultPower() * 0.45; this.emit('ultWave', P.x, P.y, 72, 'goo'); this.inCircle(P.x, P.y, 72, e => this.hit(e, D, null, 240, Math.atan2(e.y - P.y, e.x - P.x), true)); }
    if (P.hp <= 0) {
      if (this.revives > 0) {
        this.revives--; P.hp = this.S.maxHp * 0.6; P.inv = 3; this.emit('revive', P.x, P.y);
        this.inCircle(P.x, P.y, 150, e => { this.hit(e, 120, null, 300, Math.atan2(e.y - P.y, e.x - P.x)); });
        this.bullets.length = 0;
      } else { P.hp = 0; this.mode = 'dead'; this.killedBy = by; this.emit('dead', P.x, P.y); }
    }
    return true;
  }

  // ---------- main step ----------
  step(inp, dt) {
    if (this.mode !== 'play') return;
    if (this.pending > 0 && !this.calm) { this.mode = 'level'; this.rollChoices(); return; }
    this.t += dt;
    const P = this.P, S = this.S;
    this.untouched = Math.max(this.untouched, this.t - this.lastHurt);

    // timers (iterate over a snapshot length: callbacks may add more)
    for (let i = 0, n = this.timers.length; i < n; i++) { const q = this.timers[i]; q.t -= dt; if (q.t <= 0) { q.done = 1; q.fn(); } }
    this.timers = this.timers.filter(q => !q.done);
    if (this.mode !== 'play') return;

    // player
    let mx = inp.mx || 0, my = inp.my || 0; const ml = hyp(mx, my);
    if (ml > 1) { mx /= ml; my /= ml; }
    P.moving = ml > 0.12;
    if (P.moving) { P.face = Math.atan2(my, mx); if (Math.abs(mx) > 0.15) P.flip = mx < 0; }
    P.inv -= dt; P.dashCd -= dt; P.chill -= dt; P.web -= dt;
    if (inp.dash && P.dashCd <= 0 && P.dash <= 0) { P.dash = 0.17; P.dashCd = this.dashMax(); P.dashA = P.face;
      if (this.relic.shadow) { const x = P.x, y = P.y; this.emit('shade', x, y, P.flip); this.later(0.45, () => { this.emit('boom', x, y, 50, 'arcane'); this.hitArea(x, y, 50, this.ultPower() * 0.6, null, 120); }); }
      this.emit('dash', P.x, P.y, P.face); }
    let sp = S.move * (P.chill > 0 ? 0.65 : 1) * (P.web > 0 ? 0.55 : 1);
    if (P.dash > 0) { P.dash -= dt; P.vx = Math.cos(P.dashA) * 330; P.vy = Math.sin(P.dashA) * 330; if (P.dash <= 0) P.inv = Math.max(P.inv, 0.12); }
    else { P.ice = this.onIce(); if (P.ice) sp *= 1.18; const k = 1 - Math.exp(-dt * (P.ice ? 2.6 : 18)); P.vx = lerp(P.vx, mx * sp, k); P.vy = lerp(P.vy, my * sp, k); }
    P.x += P.vx * dt; P.y += P.vy * dt;
    this.pushOut(P, PLAYER_R - 1); this.breakPots(P.x, P.y, PLAYER_R);
    P.hp = Math.min(S.maxHp, P.hp + S.regen * dt);
    this.stepRelics(dt);
    if (this.buff) { this.buff -= dt; if (this.buff <= 0) { this.buff = 0; this.recalc(); } }

    this.grid.rebuild(this.enemies, P.x, P.y);
    if (!this.calm) this.direct(dt);
    this.stepEnemies(dt);
    if (inp.ult) this.castUlt();
    this.stepWeapons(dt); this.stepExtras(dt);
    this.stepShots(dt);
    this.stepBullets(dt);
    this.stepHazards(dt);
    this.stepPickups(dt);
    this.stepAltars(dt);
    let j = 0;
    for (const e of this.enemies) if (!e.dead) this.enemies[j++] = e;
    this.enemies.length = j;
    this.bosses = this.bosses.filter(e => !e.dead);
  }

  stepRelics(dt) {
    const R = this.relic, P = this.P; this.stormT -= dt;
    if (R.shell && !this.shell) { this.shellT -= dt; if (this.shellT <= 0) { this.shell = true; this.emit('shellUp', P.x, P.y); } }
    if (R.lode) { this.lodeT -= dt; if (this.lodeT <= 0) { this.lodeT = 15; for (const g of this.gems) g.pull = 60; this.emit('magnet', P.x, P.y); } }
    if (R.sand) { this.sandOn = P.hp < this.S.maxHp * 0.4; if (this.sandOn && this.stepN % 12 === 0) for (const e of this.visible()) e.slow = Math.max(e.slow, 0.4); }
  }
  stepPickups(dt) {
    const P = this.P, mag = this.S.magnet, gems = this.gems;
    let j = 0;
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i], dx = P.x - g.x, dy = P.y - g.y, d2 = dx * dx + dy * dy;
      if (g.pull || d2 < mag * mag) {
        g.pull = Math.min(420, (g.pull || 40) + 520 * dt);
        const d = Math.sqrt(d2) || 1, m = g.pull * dt;
        if (d < 8 + m) { this.gainXp(g.v); this.emit('gem', g.x, g.y, g.v); continue; }
        g.x += dx / d * m; g.y += dy / d * m;
      } else if (d2 > 900 * 900 && gems.length > 200) { continue; }
      gems[j++] = g;
    }
    gems.length = j;
    for (const o of this.items) {
      o.t += dt;
      if (o.t < 0.35) { o.x += o.vx * dt; o.y += o.vy * dt; continue; }
      const dx = P.x - o.x, dy = P.y - o.y, d = hyp(dx, dy) || 1;
      const big = o.k === 'chest' || o.k === 'relic';
      if (!big && (o.pull || d < mag)) { o.pull = Math.min(420, (o.pull || 40) + 520 * dt); o.x += dx / d * o.pull * dt; o.y += dy / d * o.pull * dt; }
      if (d < (big ? 14 : 9 + o.pull * dt)) {
        o.done = 1;
        if (o.k === 'coin') this.emit('coin', o.x, o.y, this.addGold(o.v));
        else if (o.k === 'heart') { const h = this.heal(28); this.emit('heart', P.x, P.y, Math.round(h)); }
        else if (o.k === 'magnet') { for (const g of gems) g.pull = 60; for (const q of this.items) if (q.k === 'coin') q.pull = 60; this.emit('magnet', P.x, P.y); }
        else if (o.k === 'bomb') { this.emit('bomb', P.x, P.y); for (const e of this.enemies) if (!e.dead && this.inView(e.x, e.y, 10)) this.hit(e, e.boss ? 250 : 150 + this.t * 0.8, null, 200, Math.atan2(e.y - P.y, e.x - P.x), true); }
        else if (o.k === 'chest') { this.openChest(); break; }
        else if (o.k === 'relic') { this.offerRelic(); break; }
      }
    }
    if (this.items.some(o => o.done)) this.items = this.items.filter(o => !o.done);
  }

  // Altars: stand in the circle until it fills, while extra enemies close in.
  stepAltars(dt) {
    const P = this.P;
    if (!this.calm) this.altarT -= dt;
    if (this.altarT <= 0 && !this.altars.length && !this.bosses.length) {
      this.altarT = 95;
      const a = this.rng.range(0, TAU), x = P.x + Math.cos(a) * 260, y = P.y + Math.sin(a) * 260;
      this.altars.push({ x, y, r: 38, p: 0, life: 60, k: this.rng.pick(['fury', 'wealth', 'life']) });
      this.emit('altar', x, y);
    }
    for (const a of this.altars) {
      const inside = hyp(P.x - a.x, P.y - a.y) < a.r;
      a.inside = inside;
      if (inside) {
        a.p += dt / 9; a.sp = (a.sp || 0) - dt;
        if (a.sp <= 0) {
          a.sp = 1.5; const seg = this.wave();
          for (let i = 0; i < 4 + this.t / 90; i++) { const q = this.rng.range(0, TAU); this.spawn(this.rng.weighted(Object.entries(seg.mob)), a.x + Math.cos(q) * 150, a.y + Math.sin(q) * 150); }
        }
        if (a.p >= 1) {
          a.done = 1; this.altarsDone++; this.emit('altarDone', a.x, a.y, a.k);
          if (a.k === 'fury') { this.buff = 30; this.recalc(); }
          else if (a.k === 'wealth') { for (let i = 0; i < 10; i++) this.drop('coin', a.x + this.rng.range(-20, 20), a.y + this.rng.range(-20, 20), this.rng.int(3, 6)); }
          else { this.heal(this.S.maxHp); }
          this.drop('chest', a.x, a.y - 16);
        }
      } else { a.p = Math.max(0, a.p - dt * 0.05); a.life -= dt; if (a.life <= 0) a.done = 1; }
    }
    if (this.altars.some(a => a.done)) this.altars = this.altars.filter(a => !a.done);
  }

  summary() {
    return {
      time: this.t, level: this.level, kills: this.kills, gold: this.goldGot, bosses: this.bossKills, evolved: this.evolved,
      altars: this.altarsDone, untouched: this.untouched, won: this.won, daily: !!this.daily, relics: Object.keys(this.relic), stage: this.stageIdx, abyss: this.abyss, char: this.charId, by: this.killedBy,
      weapons: this.weapons.map(w => ({ id: w.id, lv: w.lv, evo: w.evo, total: Math.round(w.total) })), passives: this.passives.map(p => ({ id: p.id, lv: p.lv })),
    };
  }
}
