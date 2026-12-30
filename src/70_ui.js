// Menus, HUD and overlays. Pure DOM: reads game state, calls back into App.
const TX = {
  title: ['余烬地牢', 'Emberdeep'], sub: ['撑过十分钟，直面深处的东西', 'Last ten minutes. Then face what lives below.'],
  play: ['进入地牢', 'Enter the dungeon'], shop: ['铁匠铺', 'Forge'], codex: ['图鉴', 'Codex'], ach: ['成就', 'Feats'], set: ['设置', 'Settings'], back: ['返回', 'Back'],
  start: ['出发', 'Descend'], hero: ['选择英雄', 'Choose a hero'], daily: ['每日挑战', 'Daily challenge'], dailySub: ['英雄、地点和规则每天一换，锁着的英雄也能试玩', 'Hero, place and rules change every day. Locked heroes are playable here'], dailyGo: ['开始挑战', 'Take the challenge'], dailyGold: ['今日首次通关奖励', 'First win today'], dailyDone: ['今天已通关', 'Won today'], relic: ['获得遗物', 'A relic'], relicPick: ['选一件，效果持续整局', 'Pick one. It lasts the whole run'], relics: ['遗物', 'Relics'], relicHint: ['击败 3 分钟和 6 分钟的首领后各选一件', 'Choose one after the bosses at 3:00 and 6:00'], place: ['选择地点', 'Choose a place'], abyss: ['深渊等级', 'Abyss level'], locked: ['未解锁', 'Locked'],
  needStage: ['在上一处击败第二个首领后解锁', 'Defeat the second boss of the previous place'], abyssTip: ['怪物更强，金币更多', 'Stronger monsters, more gold'],
  abyssLock: ['通关后开放更高等级', 'Clear this place to go deeper'], best: ['最佳', 'Best'], cleared: ['已通关', 'Cleared'],
  level: ['升级', 'Level up'], pick: ['选一项强化', 'Pick one upgrade'], isNew: ['新', 'New'], reroll: ['重选', 'Reroll'], skip: ['跳过，回复 30 生命', 'Skip, heal 30'], banish: ['放逐', 'Banish'], banishOn: ['点一项放逐，本局不再出现', 'Pick one to remove from this run'],
  evoHint: ['满级后配合「#」可进化', 'Evolves at max level with #'], evoReady: ['满级后开宝箱即可进化', 'Reach max level, then open a chest to evolve'],
  chest: ['宝箱', 'Treasure'], evolved: ['武器进化', 'Weapon evolved'], take: ['收下', 'Take it'], pause: ['暂停', 'Paused'], resume: ['继续', 'Resume'], quit: ['结束本局', 'End run'], quit2: ['再点一次确认', 'Click again to confirm'],
  dead: ['倒在了地牢里', 'You fell in the dungeon'], win: ['余烬不灭', 'The ember endures'], winSub4: ['虚空之主闭上了眼，地牢终于安静了', 'The Hollow King closes his eye. The dungeon is quiet at last'], winSub: ['你活着走出了地牢', 'You made it out alive'], left: ['离开了地牢', 'You left the dungeon'], by: ['终结者', 'Slain by'], again: ['再来一局', 'Try again'], menu: ['回到主页', 'Main menu'], endless: ['继续，进入无尽', 'Go on, endless'], finish: ['带着战利品离开', 'Leave with the loot'],
  time: ['时间', 'Time'], lv: ['等级', 'Level'], kills: ['击杀', 'Kills'], gold: ['金币', 'Gold'], dmg: ['武器伤害', 'Weapon damage'], build: ['当前配置', 'Your build'], stats: ['属性', 'Stats'],
  max: ['已满', 'Max'], sfx: ['音效', 'Effects'], music: ['音乐', 'Music'], shake: ['屏幕震动', 'Screen shake'], numbers: ['伤害数字', 'Damage numbers'], lang: ['语言', 'Language'], full: ['全屏', 'Fullscreen'], on: ['开', 'On'], off: ['关', 'Off'], wipe: ['清除全部进度', 'Erase all progress'], wipe2: ['再点一次，无法恢复', 'Click again, this cannot be undone'], wiped: ['进度已清除', 'Progress erased'],
  monsters: ['怪物', 'Monsters'], recipes: ['武器进化', 'Evolutions'], unknown: ['尚未遇到', 'Not met yet'], reward: ['奖励', 'Reward'], swarm: ['敌群来袭', 'A swarm approaches'], elite: ['精英出现，击败它可得宝箱', 'An elite appears. It carries a chest'], altar: ['祭坛出现，站进光圈直到充满', 'An altar has risen. Stand in its light until it fills'], final: ['最终首领', 'Final boss'], unlockHero: ['新英雄', 'New hero'], unlockPlace: ['新地点', 'New place'],
  fury: ['狂怒：30 秒内伤害 +50%', 'Fury: damage +50% for 30 seconds'], wealth: ['财富：金币如雨', 'Wealth: a rain of gold'], life: ['生机：生命全满', 'Vitality: health fully restored'], rage: ['首领狂暴了', 'The boss is enraged'],
  tipKeys: ['WASD 或方向键移动，攻击自动进行。空格冲刺，可以穿过敌人和弹幕。击杀攒满后按 E 放大招。', 'Move with WASD or arrows; attacks are automatic. Space dashes through enemies and bullets. Kills charge your ultimate: press E.'], tipTouch: ['按住屏幕任意处拖动来移动，攻击自动进行。右下角按钮冲刺和放大招。', 'Drag anywhere to move; attacks are automatic. Use the buttons at the lower right to dash and unleash your ultimate.'],
  tipKeyRow: ['WASD 移动　空格 冲刺　E 大招　Esc 暂停', 'WASD move　Space dash　E ultimate　Esc pause'], goldGet: ['获得金币', 'Gold earned'], newBest: ['新纪录', 'New best'], heal: ['回复 30 点生命', 'Restore 30 health'], goldOpt: ['获得一袋金币', 'A pouch of gold'], refund: ['全部退还', 'Refund all'], dash: ['冲刺', 'Dash'], ult: ['大招', 'Ultimate'], thief: ['窃金地精出现，别让它跑了', 'A coin thief! Catch it before it slips away'], ultReady: ['大招就绪，按 E 释放', 'Ultimate ready. Press E'], ultReadyT: ['大招就绪', 'Ultimate ready'], vent: ['熔岩喷口', 'Magma vent'], runsN: ['冒险次数', 'Runs'], total: ['累计击杀', 'Total kills'], startW: ['起始武器', 'Starts with'], noPassive: ['还没有护符', 'No charms yet'],
};
const STAT_ROWS = [['maxHp', ['最大生命', 'Max health'], v => Math.round(v)], ['regen', ['每秒回复', 'Regen'], v => v.toFixed(1)], ['armor', ['减伤', 'Armor'], v => +v.toFixed(1)], ['move', ['移速', 'Move'], v => Math.round(v / 0.8) + '%'], ['might', ['伤害', 'Damage'], v => Math.round(v * 100) + '%'], ['crit', ['暴击率', 'Crit'], v => Math.round(v * 100) + '%'], ['cd', ['冷却', 'Cooldown'], v => Math.round(v * 100) + '%'], ['area', ['范围', 'Area'], v => Math.round(v * 100) + '%'], ['amount', ['数量', 'Amount'], v => '+' + v], ['magnet', ['拾取范围', 'Pickup'], v => Math.round(v / 0.34) + '%']];

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const ico = (n, s = 4, o) => `<img class="px" alt="" src="${iconUrl(n, s, o)}">`;
const itemDef = c => (c.kind === 'p' ? PASSIVES[c.id] : WEAPONS[c.id]);
const pips = (lv, max) => `<span class="pips">${'<i class="on"></i>'.repeat(lv)}${'<i></i>'.repeat(Math.max(0, max - lv))}</span>`;

// Big pixel lettering: draw the text small without smoothing, then colour it row by row.
function pixelTitle(text, size, scale) {
  const c = mkCanvas(10, 10), g = c.getContext('2d', { willReadFrequently: true }), font = `900 ${size}px "Microsoft YaHei","PingFang SC","Noto Sans SC","Heiti SC",sans-serif`; g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 6; c.height = Math.ceil(size * 1.32) + 4; g.font = font; g.textBaseline = 'top'; g.fillText(text, 3, 3);
  const w = c.width, h = c.height, a = g.getImageData(0, 0, w, h), S = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) S[i] = a.data[i * 4 + 3] > 120 ? 1 : 0;
  let y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (S[y * w + x]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ramp = ['#fff6cf', '#ffe98a', '#ffd85e', '#ffb43e', '#f2922e', '#de6a2c', '#c9402a', '#8e2638'].map(hexRgb), D = a.data, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && S[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; let c4 = null;
    if (at(x, y)) { const q = clamp((y - y0) / Math.max(1, y1 - y0), 0, 0.999) * ramp.length; c4 = ramp[Math.min(ramp.length - 1, Math.floor(q + ((x + y) % 2 ? 0.25 : -0.25) + 0.001 < 0 ? 0 : q + ((x + y) % 2 ? 0.25 : -0.25)))]; }
    else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || at(x, y - 2)) c4 = [20, 10, 22];
    D[i] = c4 ? c4[0] : 0; D[i + 1] = c4 ? c4[1] : 0; D[i + 2] = c4 ? c4[2] : 0; D[i + 3] = c4 ? 255 : 0;
  }
  g.putImageData(a, 0, 0); const top = Math.max(0, y0 - 1), hh = Math.min(h, y1 + 4) - top, o = mkCanvas(w * scale, hh * scale), q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, top, w, hh, 0, 0, o.width, o.height); return o;
}

class UI {
  constructor(app) {
    this.app = app; this.root = $('#ui'); this.hud = $('#hud'); this.screen = null; this.toasts = $('#toasts'); this.cache = {};
    document.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b && !b.disabled && !(this.lockT > performance.now())) this.act(b.dataset.a, b.dataset.v, b); });
    document.addEventListener('mouseover', e => { const b = e.target.closest('#ui button'); if (b && !b.disabled && document.activeElement !== b && matchMedia('(hover:hover)').matches) b.focus({ preventScroll: true }); });
  }
  // English text uses half-width punctuation; templates are written with the full-width forms.
  punct(s) { return Meta.d.set.lang ? s.replace(/：/g, ': ').replace(/，/g, ', ').replace(/　/g, '&ensp;') : s; }
  show(name, html, cls = '') { html = this.punct(html); this.screen = name; this.root.className = 'on ' + name + ' ' + cls; this.root.innerHTML = html; this.root.scrollTop = 0; const f = $('[data-f]', this.root) || $('button:not(:disabled)', this.root); if (f) f.focus({ preventScroll: true }); }
  hide() { this.screen = null; this.root.className = ''; this.root.innerHTML = ''; if (document.activeElement) document.activeElement.blur(); }

  // Spatial focus movement shared by keyboard and gamepad.
  nav(dx, dy) {
    const all = [...this.root.querySelectorAll('button:not(:disabled),input')].filter(e => e.offsetParent), cur = document.activeElement;
    if (!all.length) return; if (!all.includes(cur)) return all[0].focus();
    if (cur.type === 'range' && dx) { cur.value = +cur.value + dx * 10; cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
    for (const e of all) { if (e === cur) continue; const b = e.getBoundingClientRect(), x = b.left + b.width / 2 - ax, y = b.top + b.height / 2 - ay, along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (along < 6) continue; const s = along + off * 2.2; if (s < bs) { bs = s; best = e; } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); } else this.root.scrollBy(0, dy * 160);
  }

  act(a, v, b) {
    const A = this.app, M = Meta.d; if (!['buy', 'pick'].includes(a)) A.audio.play('click');
    switch (a) {
      case 'select': return this.select();
      case 'title': return A.toTitle();
      case 'home': return this.title();
      case 'char': if (Meta.unlocked(v)) { M.last.char = v; Meta.save(); this.select(`[data-a=char][data-v=${v}]`); } return;
      case 'stage': if (+v <= M.stage) { M.last.stage = +v; M.last.abyss = Math.min(M.last.abyss, M.abyss[+v]); Meta.save(); this.select(`[data-a=stage][data-v="${v}"]`); } return;
      case 'abyss': M.last.abyss = clamp(M.last.abyss + +v, 0, M.abyss[M.last.stage]); Meta.save(); return this.select(`[data-a=abyss][data-v="${v}"]`);
      case 'start': return A.start(M.last);
      case 'daily': return this.daily(); case 'godaily': return A.start(A.dailyRun());
      case 'shop': return this.shop(); case 'codex': return this.codex(v); case 'ach': return this.achievements(); case 'set': return this.settings(v);
      case 'buy': return this.buy(v);
      case 'refund': { let g = 0; for (const k in M.shop) for (let i = 0; i < M.shop[k]; i++) g += shopCost(k, i); M.gold += g; M.shop = {}; Meta.save(); return this.shop(); }
      case 'pick': return A.pick(+v);
      case 'reroll': A.game.reroll(); return this.levelUp();
      case 'skip': A.game.skip(); return A.afterChoice();
      case 'banish': this.banMode = !this.banMode; return this.levelUp();
      case 'take': return A.closeChest();
      case 'resume': return A.resume();
      case 'pausebtn': return A.pause();
      case 'quit': if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L(TX.quit2); return; } return A.finish('left');
      case 'again': return A.start(A.game.daily ? A.dailyRun() : M.last);
      case 'endless': return A.endless(); case 'finish': return A.finish('won');
      case 'toggle': M.set[v] = !M.set[v]; Meta.save(); A.applySettings(); return this.settings(this.setFrom, `[data-v=${v}]`);
      case 'lang': M.set.lang = 1 - M.set.lang; Meta.save(); A.applySettings(); return this.settings(this.setFrom, '[data-a=lang]');
      case 'full': try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch { /* not supported */ } return;
      case 'wipe': if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L(TX.wipe2); return; } Meta.reset(); this.toast(L(TX.wiped)); return this.settings(this.setFrom);
      case 'setback': return this.setFrom === 'pause' ? this.pause() : this.title();
    }
  }

  // ---------- menus ----------
  gold() { return `<span class="gold">${ico('coin', 2)}<b>${Meta.d.gold}</b></span>`; }
  title() {
    this.show('title', `<div class="tbox"><h1 aria-label="${L(TX.title)}"></h1><p class="sub">${L(TX.sub)}</p>
      <nav><button class="pri" data-f data-a="select">${L(TX.play)}</button><button data-a="daily">${L(TX.daily)}</button><button data-a="shop">${L(TX.shop)}</button><button data-a="codex">${L(TX.codex)}</button><button data-a="ach">${L(TX.ach)}</button><button data-a="set">${L(TX.set)}</button></nav>
      <p class="foot">${this.gold()}<span class="keys">${L(TX.tipKeyRow)}</span></p></div>`);
    const c = pixelTitle(L(TX.title), Meta.d.set.lang ? 30 : 34, 6); $('h1', this.root).append(c);
  }
  head(t, back = 'home') { return `<header><button class="back" data-a="${back}">${L(TX.back)}</button><h2>${t}</h2>${this.gold()}</header>`; }
  select(focus) {
    const M = Meta.d, S = M.last, ch = CHARACTERS[S.char], st = STAGES[S.stage];
    const heroes = Object.keys(CHARACTERS).map(id => { const c = CHARACTERS[id], ok = Meta.unlocked(id); return `<button class="hero ${id === S.char ? 'sel' : ''} ${ok ? '' : 'lock'}" data-a="char" data-v="${id}" aria-pressed="${id === S.char}">${ico(id, 4)}<span>${ok ? L(c.name) : L(TX.locked)}</span>${ok ? '' : `<small>${L(ACHIEVEMENTS[c.unlock].desc)}</small>`}</button>`; }).join('');
    const places = STAGES.map((s, i) => { const ok = i <= M.stage; return `<button class="place p${i} ${i === S.stage ? 'sel' : ''} ${ok ? '' : 'lock'}" data-a="stage" data-v="${i}" aria-pressed="${i === S.stage}"><b>${L(s.name)}</b><small>${ok ? L(s.desc) : L(TX.needStage)}</small>${ok && M.best[i] ? `<em>${M.won[i] ? L(TX.cleared) + '　' : ''}${L(TX.best)} ${mmss(M.best[i])}</em>` : ''}</button>`; }).join('');
    const w = WEAPONS[ch.weapon];
    this.show('select', `<div class="panel wide">${this.head(L(TX.hero))}<div class="heroes">${heroes}</div>
      <div class="detail">${ico('i_' + ch.weapon, 3)}<p><b>${L(ch.name)}</b>　${L(ch.perk)}<br><span class="dim">${L(TX.startW)}：${L(w.name)}，${L(w.desc)}</span><br><span class="dim">${L(TX.ult)}：${L(ULTS[S.char].name)}，${L(ULTS[S.char].desc)}</span></p></div>
      <h3>${L(TX.place)}</h3><div class="places">${places}</div>
      <div class="go"><div class="abyss"><span>${L(TX.abyss)}</span><button data-a="abyss" data-v="-1" ${S.abyss <= 0 ? 'disabled' : ''} aria-label="-">−</button><b>${S.abyss}</b><button data-a="abyss" data-v="1" ${S.abyss >= M.abyss[S.stage] ? 'disabled' : ''} aria-label="+">+</button><small>${M.abyss[S.stage] ? L(TX.abyssTip) : L(TX.abyssLock)}</small></div>
      <button class="pri" ${focus ? '' : 'data-f'} data-a="start">${L(TX.start)}</button></div></div>`);
    if (focus) { const e = $(focus, this.root); if (e && !e.disabled) e.focus({ preventScroll: true }); }
  }
  daily() {
    const c = this.app.dailyRun(), D = Meta.d.daily, today = D.day === c.daily, ch = CHARACTERS[c.char];
    this.show('daily', `<div class="panel">${this.head(L(TX.daily))}<p class="dim">${L(TX.dailySub)}</p><div class="detail">${ico(c.char, 4)}<p><b>${L(ch.name)}</b>　${L(STAGES[c.stage].name)}<br><span class="dim">${L(TX.startW)}：${L(WEAPONS[ch.weapon].name)}<br>${L(TX.ult)}：${L(ULTS[c.char].name)}</span></p></div>
      <ul class="rules">${c.mods.map(m => `<li><b>${L(MUTATORS[m].name)}</b><small>${L(MUTATORS[m].desc)}</small></li>`).join('')}</ul>
      <p class="dim">${today && D.won ? L(TX.dailyDone) : `${L(TX.dailyGold)} <span class="gt">${DAILY_GOLD}</span>`}${today && D.best ? `　${L(TX.best)} ${mmss(D.best)}` : ''}</p><div class="row"><button class="pri" data-f data-a="godaily">${L(TX.dailyGo)}</button></div></div>`);
  }
  shop(focus) {
    const M = Meta.d, rows = Object.keys(SHOP).map(id => { const s = SHOP[id], r = M.shop[id] || 0, full = r >= s.max, c = shopCost(id, r), can = !full && M.gold >= c; return `<button class="ware ${full ? 'full' : can ? 'can' : ''}" data-a="buy" data-v="${id}"><b>${L(s.name)}</b><small>${L(s.desc)}</small>${pips(r, s.max)}<span class="cost">${full ? L(TX.max) : ico('i_gold', 1) + c}</span></button>`; }).join('');
    this.show('shop', `<div class="panel wide">${this.head(L(TX.shop))}<div class="wares">${rows}</div><div class="row end"><button data-a="refund">${L(TX.refund)}</button></div></div>`);
    if (focus) $(`[data-v=${focus}]`, this.root).focus({ preventScroll: true });
  }
  buy(id) {
    const M = Meta.d, r = M.shop[id] || 0, c = shopCost(id, r); if (r >= SHOP[id].max || M.gold < c) return this.app.audio.play('no');
    M.gold -= c; M.shop[id] = r + 1; Meta.save(); this.app.audio.play('buy'); const y = this.root.scrollTop; this.shop(id); this.root.scrollTop = y;
  }
  codex(tab = 'evo') {
    const M = Meta.d;
    const evo = Object.keys(WEAPONS).map(id => { const w = WEAPONS[id], p = PASSIVES[w.need], k = M.evo[id]; return `<li>${ico('i_' + id, 3)}<i>+</i>${ico('i_' + w.need, 3)}<i>=</i>${ico('i_' + id, 3, { outline: '#ffd85e' })}<div><b>${L(w.name)}　+　${L(p.name)}</b><small class="${k ? 'lit' : ''}">${L(w.evoName)}：${L(w.evoDesc)}</small></div></li>`; }).join('');
    const rel = Object.keys(RELICS).map(id => `<li>${ico('r_' + id, 3)}<div><b>${L(RELICS[id].name)}</b><small>${L(RELICS[id].desc)}</small></div></li>`).join('');
    const mob = [...Object.keys(ENEMIES).map(id => [id, ENEMIES[id], M.seen[id]]), ...Object.keys(BOSSES).map(id => [id, BOSSES[id], M.bossSeen[id]])].map(([id, d, n]) => `<li class="mob ${n ? '' : 'unk'}">${ico(id, BOSSES[id] ? 2 : 3)}<b>${n ? L(d.name) : '？'}</b><small>${n ? L(TX.kills) + ' ' + n : L(TX.unknown)}</small></li>`).join('');
    this.show('codex', `<div class="panel wide">${this.head(L(TX.codex))}<div class="tabs"><button class="${tab === 'evo' ? 'sel' : ''}" data-a="codex" data-v="evo">${L(TX.recipes)}</button><button class="${tab === 'rel' ? 'sel' : ''}" data-a="codex" data-v="rel">${L(TX.relics)}</button><button class="${tab === 'mob' ? 'sel' : ''}" data-a="codex" data-v="mob">${L(TX.monsters)}</button></div>${tab === 'rel' ? `<p class="dim">${L(TX.relicHint)}</p>` : ''}<ul class="${tab}">${tab === 'evo' ? evo : tab === 'rel' ? rel : mob}</ul></div>`);
    $(`.tabs [data-v=${tab}]`, this.root).focus({ preventScroll: true });
  }
  achievements() {
    const M = Meta.d, rows = Object.keys(ACHIEVEMENTS).map(id => { const a = ACHIEVEMENTS[id], ok = M.ach[id], h = Object.keys(CHARACTERS).find(c => CHARACTERS[c].unlock === id); return `<li class="${ok ? 'ok' : ''}"><b>${L(a.name)}</b><small>${L(a.desc)}</small><span class="cost">${ico('i_gold', 1)}${a.gold}${h ? `　${L(TX.unlockHero)}：${L(CHARACTERS[h].name)}` : ''}</span></li>`; }).join('');
    this.show('ach', `<div class="panel wide">${this.head(L(TX.ach))}<p class="dim">${L(TX.runsN)} ${M.runs}　${L(TX.total)} ${M.kills}</p><ul class="feats">${rows}</ul></div>`);
  }
  settings(from, focus) {
    this.setFrom = from || 'home'; const s = Meta.d.set, tg = (k, t) => `<label><span>${L(t)}</span><button data-a="toggle" data-v="${k}">${s[k] ? L(TX.on) : L(TX.off)}</button></label>`, rg = (k, t) => `<label><span>${L(t)}</span><input type="range" min="0" max="100" value="${Math.round(s[k] * 100)}" data-k="${k}" aria-label="${L(t)}"></label>`;
    this.show('set', `<div class="panel"><header><button class="back" data-a="setback">${L(TX.back)}</button><h2>${L(TX.set)}</h2></header>${rg('sfx', TX.sfx)}${rg('music', TX.music)}${tg('shake', TX.shake)}${tg('numbers', TX.numbers)}<label><span>${L(TX.lang)}</span><button data-a="lang">${['中文', 'English'][s.lang]}</button></label><label><span>${L(TX.full)}</span><button data-a="full">${L(TX.full)}</button></label>${from === 'pause' ? '' : `<button class="danger" data-a="wipe">${L(TX.wipe)}</button>`}</div>`);
    this.root.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { s[i.dataset.k] = i.value / 100; Meta.save(); this.app.applySettings(); if (i.dataset.k === 'sfx') this.app.audio.play('coin'); }));
    if (focus) { const e = $(focus, this.root); if (e) e.focus({ preventScroll: true }); }
  }

  // ---------- run overlays ----------
  deltaText(id, lv) {
    if (lv <= 1) return ''; const d = WEAPONS[id].lv[lv - 2];
    return Object.keys(d).map(k => { const v = d[k]; return `${L(STAT_NAMES[k])} ${v > 0 ? '+' : ''}${k === 'cd' ? Math.round(v * 100) / 100 + 's' : k === 'dur' ? v + 's' : v}`; }).join(Meta.d.set.lang ? ', ' : '，');
  }
  optionHtml(c, i) {
    if (c.kind === 'r') return `<button class="opt rel" data-a="pick" data-v="${i}" ${i ? '' : 'data-f'}>${ico('r_' + c.id, 4)}<div><b>${L(RELICS[c.id].name)}</b><span>${L(RELICS[c.id].desc)}</span></div><kbd>${i + 1}</kbd></button>`;
    if (c.kind === 'x') return `<button class="opt" data-a="pick" data-v="${i}" ${i ? '' : 'data-f'}>${ico(c.id === 'gold' ? 'i_gold' : 'i_heal', 4)}<div><b>${c.id === 'gold' ? L(TX.goldOpt) : L(TX.heal)}</b></div><kbd>${i + 1}</kbd></button>`;
    const G = this.app.game, d = itemDef(c), isW = c.kind === 'w', max = isW ? MAX_WLV : d.max; let hint = '';
    if (isW) { const own = G.passives.some(p => p.id === d.need); hint = `<small class="hint ${own ? 'lit' : ''}">${ico('i_' + d.need, 2)}${own ? L(TX.evoReady) : L(TX.evoHint).replace('#', L(PASSIVES[d.need].name))}</small>`; }
    else { const w = G.weapons.find(q => WEAPONS[q.id].need === c.id); if (w && !w.evo) hint = `<small class="hint lit">${ico('i_' + w.id, 2)}${L(WEAPONS[w.id].name)} → ${L(WEAPONS[w.id].evoName)}</small>`; }
    return `<button class="opt ${c.lv === 1 ? 'new' : ''}" data-a="pick" data-v="${i}" ${i ? '' : 'data-f'}>${ico('i_' + c.id, 4)}<div><b>${L(d.name)}${c.lv === 1 ? `<em>${L(TX.isNew)}</em>` : ''}</b><span>${isW && c.lv > 1 ? this.deltaText(c.id, c.lv) : L(d.desc)}</span>${hint}</div>${pips(c.lv, max)}<kbd>${i + 1}</kbd></button>`;
  }
  levelUp() {
    const G = this.app.game; if (!G.choices) return; const canBan = G.banishes > 0 && G.choices.some(c => c.lv === 1 && c.kind !== 'x'); if (!canBan) this.banMode = false;
    this.show('level', `<div class="panel lvl ${this.banMode ? 'ban' : ''}">${G.relicPick ? `<h2 class="rh">${L(TX.relic)}</h2>` : `<h2>${L(TX.level)}　<span class="lvn">${G.level - G.pending + 1}</span></h2>`}<p class="dim">${G.relicPick ? L(TX.relicPick) : this.banMode ? L(TX.banishOn) : L(TX.pick)}</p><div class="opts">${G.choices.map((c, i) => this.optionHtml(c, i)).join('')}</div>
      <div class="row"><button data-a="reroll" ${G.rerolls ? '' : 'disabled'}>${L(TX.reroll)} ${G.rerolls}<kbd>R</kbd></button><button data-a="banish" ${canBan ? '' : 'disabled'}>${L(TX.banish)} ${G.banishes}<kbd>B</kbd></button><button data-a="skip">${L(TX.skip)}</button></div></div>`);
    const key = G.relicPick ? 'r' + G.t : G.level - G.pending; if (this.levelShown !== key) { this.levelShown = key; this.lockT = performance.now() + 260; } // a dash pressed as the panel opens must not pick
  }
  chest() {
    const C = this.app.game.chest, evo = C.items.find(i => i.kind === 'evo');
    const items = C.items.map((c, i) => { const d = itemDef(c), e = c.kind === 'evo'; return `<div class="loot ${e ? 'evo' : ''}" style="animation-delay:${0.25 + i * 0.22}s">${ico('i_' + c.id, 5, e ? { outline: '#ffd85e' } : {})}<div><b>${e ? L(d.evoName) : L(d.name)}</b><span>${e ? L(d.evoDesc) : (c.kind === 'w' ? this.deltaText(c.id, c.lv) : L(d.desc))}</span></div>${e ? '' : pips(c.lv, c.kind === 'w' ? MAX_WLV : d.max)}</div>`; }).join('');
    this.show('chest', `<div class="panel lvl ${evo ? 'evo' : ''}"><div class="cx">${ico('chest', 6)}</div><h2>${evo ? L(TX.evolved) : L(TX.chest)}</h2><div class="opts">${items}</div><p class="gold big">${ico('coin', 3)}<b>+${C.gold}</b></p><div class="row"><button class="pri" data-f data-a="take">${L(TX.take)}</button></div></div>`);
    this.lockT = performance.now() + 450; // avoid closing it with a key that was already held
  }
  buildHtml(G) {
    const W = G.weapons.slice().sort((a, b) => b.total - a.total), top = Math.max(1, ...W.map(w => w.total));
    return `<ul class="dmg">${W.map(w => `<li>${ico('i_' + w.id, 2, w.evo ? { outline: '#ffd85e' } : {})}<span>${L(w.evo ? WEAPONS[w.id].evoName : WEAPONS[w.id].name)}</span><i style="width:${Math.max(2, w.total / top * 100)}%"></i><b>${this.big(w.total)}</b></li>`).join('')}</ul>`;
  }
  relicHtml(G) { const R = Object.keys(G.relic); return R.length ? `<h3>${L(TX.relics)}</h3><ul class="rels">${R.map(id => `<li>${ico('r_' + id, 2)}<b>${L(RELICS[id].name)}</b><small>${L(RELICS[id].desc)}</small></li>`).join('')}</ul>` : ''; }
  big(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(0) + 'k' : String(n); }
  pause() {
    const G = this.app.game;
    this.show('pause', `<div class="panel wide"><h2>${L(TX.pause)}</h2><div class="cols"><section><h3>${L(TX.dmg)}</h3>${this.buildHtml(G)}<h3>${L(TX.build)}</h3><p class="icons">${G.passives.map(p => `<span title="${esc(L(PASSIVES[p.id].name))}">${ico('i_' + p.id, 2)}${p.lv}</span>`).join('') || `<span class="dim">${L(TX.noPassive)}</span>`}</p>${this.relicHtml(G)}</section><section><h3>${L(TX.stats)}</h3><dl>${STAT_ROWS.map(r => `<dt>${L(r[1])}</dt><dd>${r[2](G.S[r[0]])}</dd>`).join('')}</dl></section></div><div class="row"><button class="pri" data-f data-a="resume">${L(TX.resume)}</button><button data-a="set" data-v="pause">${L(TX.set)}</button><button class="danger" data-a="quit">${L(TX.quit)}</button></div></div>`);
  }
  end(kind, info) {
    const G = this.app.game, r = G.summary(), by = r.by && (r.by === 'vent' ? { name: TX.vent } : ENEMIES[r.by] || BOSSES[r.by]), won = kind === 'won';
    this.show('end', `<div class="panel wide ${won ? 'won' : ''}"><h2>${L(won ? TX.win : kind === 'dead' ? TX.dead : TX.left)}</h2><p class="dim">${won ? L(r.stage === 3 ? TX.winSub4 : TX.winSub) : kind === 'dead' && by ? `${L(TX.by)}：${L(by.name)}` : L(STAGES[r.stage].name)}</p>
      <div class="nums"><div><small>${L(TX.time)}</small><b>${mmss(r.time)}</b>${info.best ? `<em>${L(TX.newBest)}</em>` : ''}</div><div><small>${L(TX.lv)}</small><b>${r.level}</b></div><div><small>${L(TX.kills)}</small><b>${r.kills}</b></div><div><small>${L(TX.goldGet)}</small><b class="gt">${r.gold}</b></div></div>
      <h3>${L(TX.dmg)}</h3>${this.buildHtml(G)}${info.unlocks.length ? `<p class="unl">${info.unlocks.map(esc).join('<br>')}</p>` : ''}
      <div class="row">${kind === 'won' && !G.endless ? `<button class="pri" data-f data-a="finish">${L(TX.finish)}</button><button data-a="endless">${L(TX.endless)}</button>` : `<button class="pri" data-f data-a="again">${L(TX.again)}</button><button data-a="title">${L(TX.menu)}</button>`}</div></div>`);
    this.lockT = performance.now() + 500;
  }

  // ---------- HUD ----------
  hudOn(on) { this.hud.className = on ? 'on' : ''; if (on) { this.cache = {}; this.hud.innerHTML = `<div class="xp"><i></i><b></b></div><div class="tl"><div class="hp"><i></i><b></b></div><div class="slots w"></div><div class="slots p"></div><div class="slots r"></div></div><div class="tc"><div class="clock"></div><div class="boss"><span></span><div><i></i></div></div></div><div class="tr"><span class="k"></span><span class="g"></span><button data-a="pausebtn" aria-label="${L(TX.pause)}"><i></i><i></i></button></div><div class="banner" role="status"></div><div class="tip"></div><button class="dash" aria-label="${L(TX.dash)}">${ico('i_feather', 4)}</button><button class="ultb" aria-label="${L(TX.ult)}"><i></i>${ico(this.app.game.charId, 3)}</button>`; const u = $('.ultb', this.hud); u.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.app.input.ultQ = 0.2; }); const d = $('.dash', this.hud); d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.app.input.dashQ = 0.2; }); } }
  put(key, sel, val, how) { if (this.cache[key] === val) return; this.cache[key] = val; const e = $(sel, this.hud); if (how === 'w') e.style.width = val; else if (how === 'h') e.style.height = val; else if (how === 'html') e.innerHTML = val; else e.textContent = val; }
  hudUpdate(G) {
    this.put('xp', '.xp i', (G.xp / xpNeed(G.level) * 100).toFixed(1) + '%', 'w'); this.put('lv', '.xp b', 'Lv ' + G.level);
    this.put('hpw', '.hp i', (clamp(G.P.hp / G.S.maxHp, 0, 1) * 100).toFixed(0) + '%', 'w'); this.put('hp', '.hp b', `${Math.max(0, Math.ceil(G.P.hp))} / ${Math.round(G.S.maxHp)}`);
    this.put('u', '.ultb i', Math.round(G.P.ult * 100) + '%', 'h'); if (this.cache.ur !== (G.P.ult >= 1)) { this.cache.ur = G.P.ult >= 1; $('.ultb', this.hud).classList.toggle('ready', this.cache.ur); }
    this.put('t', '.clock', mmss(G.t)); this.put('k', '.k', `${L(TX.kills)} ${G.kills}`); this.put('g', '.g', `${L(TX.gold)} ${G.goldGot}`);
    const wk = G.weapons.map(w => w.id + w.lv + w.evo).join(); if (this.cache.wk !== wk) { this.cache.wk = wk; $('.slots.w', this.hud).innerHTML = G.weapons.map(w => `<span class="${w.evo ? 'evo' : ''}">${ico('i_' + w.id, 2, w.evo ? { outline: '#ffd85e' } : {})}<b>${w.evo ? '★' : w.lv}</b></span>`).join(''); }
    const pk = G.passives.map(p => p.id + p.lv).join(); if (this.cache.pk !== pk) { this.cache.pk = pk; $('.slots.p', this.hud).innerHTML = G.passives.map(p => `<span>${ico('i_' + p.id, 2)}<b>${p.lv}</b></span>`).join(''); }
    const rk = Object.keys(G.relic).join(); if (this.cache.rk !== rk) { this.cache.rk = rk; $('.slots.r', this.hud).innerHTML = Object.keys(G.relic).map(id => `<span>${ico('r_' + id, 2)}</span>`).join(''); }
    const b = G.bosses[0], el = $('.boss', this.hud); if (this.cache.b !== (b ? b.id : 0)) { this.cache.b = b ? b.id : 0; el.classList.toggle('on', !!b); if (b) $('span', el).textContent = L(b.name); }
    if (b) this.put('bh', '.boss i', (Math.max(0, b.hp / b.max) * 100).toFixed(1) + '%', 'w');
  }
  banner(t, cls = '') { const b = $('.banner', this.hud); if (!b) return; b.textContent = t; b.className = 'banner'; void b.offsetWidth; b.className = 'banner on ' + cls; }
  tip(t) { const e = $('.tip', this.hud); e.textContent = t; e.className = t ? 'tip on' : 'tip'; }
  toast(t, icon) { const d = document.createElement('div'); d.innerHTML = (icon || '') + `<span>${this.punct(esc(t))}</span>`; this.toasts.append(d); setTimeout(() => d.remove(), 4200); }
}
