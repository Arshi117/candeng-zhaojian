// How long a whole playthrough takes: node tools/campaign.mjs [players] [skill]. The bot starts from nothing, buys upgrades between runs and stops after clearing the last place.
import C from './core.mjs';
const N = +process.argv[2] || 4, skill = +process.argv[3] || 0.35, off = +process.argv[4] || 0, DT = 1 / 60;
for (let p = 0; p < N; p++) {
  let gold = 0, shop = {}, open = 0, won = [], min = 0, runs = 0, ach = {}, kills = 0, log = [];
  while (!won[3] && runs < 40) {
    for (;;) { const c = Object.keys(C.SHOP).filter(k => (shop[k] || 0) < C.SHOP[k].max).map(k => [k, C.shopCost(k, shop[k] || 0)]).sort((a, b) => a[1] - b[1])[0]; if (!c || c[1] > gold) break; gold -= c[1]; shop[c[0]] = (shop[c[0]] || 0) + 1; }
    const stage = Math.min(open, won.filter(Boolean).length), heroes = Object.keys(C.CHARACTERS).filter(c => !C.CHARACTERS[c].unlock || ach[C.CHARACTERS[c].unlock]);
    const G = new C.Game({ seed: 1000 * (p + off) + runs, stage, char: heroes[runs % heroes.length], shop }), b = new C.Bot(skill);
    while (!['dead', 'won'].includes(G.mode)) { if (G.mode === 'level') G.pick(b.choose(G)); else if (G.mode === 'chest') G.closeChest(); else G.step(b.think(G, DT), DT); G.ev.length = 0; }
    runs++; min += G.t / 60 + 1; gold += G.goldGot; kills += G.kills; const r = Object.assign(G.summary(), { counted: 1 });
    for (const id in C.ACHIEVEMENTS) if (!ach[id] && C.ACHIEVEMENTS[id].check(r, { kills })) { ach[id] = 1; gold += C.ACHIEVEMENTS[id].gold; }
    if (G.bossKills >= 2 && stage === open && open < 3) open++; if (G.won) won[stage] = true; log.push(`${stage + 1}${G.won ? '✓' : ''}`);
  }
  console.log(`player ${p + off}: ${runs} runs, ${Math.round(min)} min | ${log.join(' ')}`);
}
