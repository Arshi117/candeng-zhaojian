// node tools/balance.mjs [runs] [stage] [abyss] [shopRank 0..1] [skill] [char]
import C from './core.mjs';
const [runs = 6, stage = 0, abyss = 0, rank = 0, skill = 1, only] = process.argv.slice(2);
const shop = {}; for (const k in C.SHOP) shop[k] = Math.round(C.SHOP[k].max * +rank); if (+rank < 1) shop.revive = 0;
const chars = only ? [only] : Object.keys(C.CHARACTERS);
const dmg = {}, boss = {}; let wins = 0, tot = 0, worst = 0;
for (let i = 0; i < +runs; i++) {
  const char = chars[i % chars.length];
  const G = new C.Game({ seed: 1000 + i * 77, stage: +stage, abyss: +abyss, char, shop }), bot = new C.Bot(+skill);
  const marks = []; let next = 60, steps = 0, maxE = 0; const t0 = performance.now();
  while (G.mode !== 'dead' && G.mode !== 'won' && G.t < 900) {
    const s0 = performance.now();
    if (G.mode === 'level') G.pick(bot.choose(G));
    else if (G.mode === 'chest') G.closeChest();
    else G.step(bot.think(G, 1 / 60), 1 / 60);
    G.ev.length = 0; steps++; worst = Math.max(worst, performance.now() - s0); maxE = Math.max(maxE, G.enemies.length);
    if (!isFinite(G.P.x + G.P.hp)) throw new Error('NaN at ' + G.t);
    if (G.t >= next) { marks.push(`${next / 60}m L${G.level} hp${Math.round(G.P.hp)} e${G.enemies.length} k${G.kills}`); next += 120; }
  }
  for (const [k, a, b] of G.bossLog || []) (boss[k] ||= []).push(Math.round(b - a));
  tot++; if (G.won) wins++;
  for (const w of G.weapons) { const d = dmg[w.id] ||= { t: 0, n: 0 }; d.t += w.total / G.kills; d.n++; }
  console.log(`${char.padEnd(9)} ${G.mode} ${(G.t / 60).toFixed(1)}m L${G.level} k${G.kills} g${G.goldGot} evo${G.evolved} alt${G.altarsDone} by:${G.killedBy} maxE${maxE} ${((performance.now() - t0) / steps).toFixed(2)}ms/step\n   ${marks.join(' | ')}\n   ${G.weapons.map(w => `${w.id}${w.lv}${w.evo ? '*' : ''}:${Math.round(w.total / 1000)}k`).join(' ')}  [${G.passives.map(p => p.id + p.lv).join(' ')}]`);
}
console.log(`wins ${wins}/${tot} worst step ${worst.toFixed(1)}ms`);
console.log('boss secs ' + Object.entries(boss).map(([k, v]) => k + ' ' + v.sort((a, b) => a - b).join(',')).join(' | '));
console.log(Object.entries(dmg).sort((a, b) => b[1].t / b[1].n - a[1].t / a[1].n).map(([k, d]) => `${k} ${(d.t / d.n).toFixed(1)}`).join('  '));
