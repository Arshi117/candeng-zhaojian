// Random play looking for crashes, bad numbers and stuck states: node tools/fuzz.mjs [part] [parts] [seconds]
import C from './core.mjs';
const [part = 0, parts = 1, secs = 40] = process.argv.slice(2).map(Number), end = performance.now() + secs * 1000, DT = 1 / 60;
const chars = Object.keys(C.CHARACTERS), relics = Object.keys(C.RELICS); let n = 0, seed = part + 1, longest = 0; const seen = new Set(), bad = {};
const note = (k, o) => { (bad[k] ||= []).push(o); };
while (performance.now() < end) {
  let r = seed * 48271 % 2147483647; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647, char = chars[seed % 8], stage = (seed >> 3) % 4;
  const day = `2027-${String(seed % 12 + 1).padStart(2, '0')}-${String(seed % 28 + 1).padStart(2, '0')}`, daily = rnd() < 0.25, D = daily ? C.dailyChallenge(day, 3) : {}, shop = {}; for (const k in C.SHOP) shop[k] = rnd() * (C.SHOP[k].max + 1) | 0;
  const o = Object.assign({ seed, char, stage, abyss: rnd() * 6 | 0, shop }, daily ? { char: D.char, stage: D.stage, abyss: 0, mods: D.mods, seed: D.seed, daily: day } : {}); const tag = `seed ${seed} ${o.char} s${o.stage} a${o.abyss}${daily ? ' daily' : ''}`;
  try {
    const G = new C.Game(o), bot = new C.Bot(1), god = rnd() < 0.7, far = god && rnd() < 0.4 ? 1500 : 800; if (rnd() < 0.5) G.takeRelic(relics[rnd() * relics.length | 0]);
    let stuck = 0, last = 0, wild = null;
    while (G.t < far && G.mode !== 'dead' && performance.now() < end + 5000) {
      const q = rnd();
      if (G.mode === 'won') { G.goEndless(); seen.add('endless'); if (G.mode === 'won') { note('endless did not resume', tag); break; } }
      else if (G.mode === 'level') { if (!G.choices || !G.choices.length) note('no choices', tag); if (G.relicPick) seen.add('relic pick'); if (q < 0.1) G.reroll(); else if (q < 0.2) G.banish(rnd() * G.choices.length | 0); else if (q < 0.25) G.skip(); else G.pick(rnd() * G.choices.length | 0); }
      else if (G.mode === 'chest') { seen.add('chest'); G.closeChest(); }
      else { if (G.stepN % 40 === 0) wild = q < 0.3 ? { mx: rnd() * 2 - 1, my: rnd() * 2 - 1, dash: rnd() < 0.5, ult: rnd() < 0.5 } : null; G.step(wild || bot.think(G, DT), DT); }
      if (god && G.P.hp < G.S.maxHp * 0.3 && rnd() < 0.9) G.P.hp = G.S.maxHp; G.ev.length = 0;
      if (G.t === last) { if (++stuck > 300) { note('stuck in ' + G.mode, tag); break; } } else { stuck = 0; last = G.t; }
      if (G.stepN % 60 === 0) { const P = G.P; if (![P.x, P.y, P.hp, P.ult, G.goldGot, G.xp, G.S.might, G.S.maxHp].every(Number.isFinite)) { note('bad number', `${tag} t${G.t | 0}`); break; } if (P.hp > G.S.maxHp + 0.01) note('health over maximum', `${tag} t${G.t | 0} ${P.hp}/${G.S.maxHp}`); for (const e of G.enemies) if (!Number.isFinite(e.x + e.y + e.hp)) { note('bad enemy', tag); break; } if (G.enemies.length > 700 || G.bullets.length > 1500 || G.items.length > 400 || G.timers.length > 600) note('too many objects', `${tag} t${G.t | 0} e${G.enemies.length} b${G.bullets.length} i${G.items.length} t${G.timers.length}`); }
    }
    longest = Math.max(longest, G.t); seen.add(G.mode); n++;
  } catch (e) { note('crash: ' + e.message, tag + ' ' + (e.stack.split('\n')[1] || '').trim().slice(-60)); }
  seed += parts;
}
console.log(JSON.stringify({ part, runs: n, longest: longest | 0, seen: [...seen], bad: Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, [v.length, ...v.slice(0, 3)]])) }));
