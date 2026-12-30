// Application shell: input, main loop, run lifecycle.
class Input {
  constructor(app) {
    this.app = app; this.keys = {}; this.dashQ = 0; this.ultQ = 0; this.joy = null; this.touch = false; this.gp = {};
    const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }; this.MOVE = MOVE;
    addEventListener('keydown', e => {
      const ui = app.ui, c = e.code; app.audio.init(); if (e.ctrlKey || e.metaKey || e.altKey) return;
      this.keys[c] = true; // tracked in menus too, so a held direction still works when play resumes
      if (ui.screen) {
        if (MOVE[c]) { e.preventDefault(); if (!e.repeat || !['level', 'chest'].includes(ui.screen)) ui.nav(...MOVE[c]); return; }
        if (ui.lockT > performance.now() && ['Enter', 'Space', 'NumpadEnter'].includes(c)) return e.preventDefault();
        if ((c === 'Space' || c === 'Enter') && e.repeat) return e.preventDefault();
        if (ui.screen === 'level') { const n = /^(Digit|Numpad)([1-4])$/.exec(c); if (n) return app.pick(+n[2] - 1); if (c === 'KeyR' && !e.repeat) { const b = $('[data-a=reroll]'); if (b && !b.disabled) b.click(); } if (c === 'KeyB' && !e.repeat) { const b = $('[data-a=banish]'); if (b && !b.disabled) b.click(); } }
        if (c === 'Escape' && !e.repeat) { if (ui.screen === 'pause') app.resume(); else if (ui.screen === 'set') ui.act('setback'); else if (['select', 'daily', 'shop', 'codex', 'ach'].includes(ui.screen)) ui.act('home'); }
        return;
      }
      if (MOVE[c] || c === 'Space') e.preventDefault(); this.touch = false;
      if ((c === 'Space' || c === 'ShiftLeft') && !e.repeat) this.dashQ = 0.15;
      if ((c === 'KeyE' || c === 'KeyQ') && !e.repeat) this.ultQ = 0.15;
      if ((c === 'Escape' || c === 'KeyP') && !e.repeat) app.pause();
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; this.joy = null; app.pause(); });
    const cv = app.canvas;
    cv.addEventListener('pointerdown', e => {
      app.audio.init(); if (ui_(app)) return; if (e.pointerType === 'mouse') { if (e.button === 2) this.ultQ = 0.15; else this.dashQ = 0.15; return; } e.preventDefault(); this.setTouch(true);
      if (this.joy) { this.dashQ = 0.2; return; } this.joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    });
    cv.addEventListener('pointermove', e => { const j = this.joy; if (!j || j.id !== e.pointerId) return; let dx = e.clientX - j.x, dy = e.clientY - j.y; const d = hyp(dx, dy), R = 52; if (d > R) { j.x += dx * (1 - R / d); j.y += dy * (1 - R / d); dx *= R / d; dy *= R / d; } j.dx = dx / R; j.dy = dy / R; });
    const up = e => { if (this.joy && this.joy.id === e.pointerId) this.joy = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pointerdown', () => app.audio.init(), true);
  }
  setTouch(v) { this.touch = v; document.body.classList.toggle('touch', v); }
  pad() {
    const p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected); if (!p) return null;
    const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0, ay = p.axes[1] || 0, x = Math.abs(ax) > 0.2 ? ax : b(14) ? -1 : b(15) ? 1 : 0, y = Math.abs(ay) > 0.2 ? ay : b(12) ? -1 : b(13) ? 1 : 0, edge = (k, v) => { const o = this.gp[k]; this.gp[k] = v; return v && !o; }, ui = this.app.ui;
    const A = edge('a', b(0)), S = edge('s', b(9)), B = edge('b', b(1)), X = edge('x', b(2) || b(3)), l = edge('l', x < -0.6), r = edge('r', x > 0.6), u = edge('u', y < -0.6), d = edge('d', y > 0.6);
    if (ui.screen) { if (l) ui.nav(-1, 0); if (r) ui.nav(1, 0); if (u) ui.nav(0, -1); if (d) ui.nav(0, 1); if (A && !(ui.lockT > performance.now()) && document.activeElement && document.activeElement.click) document.activeElement.click(); if (B || S) { if (ui.screen === 'pause') this.app.resume(); else if (ui.screen !== 'title') { const k = $('.back'); if (k) k.click(); } } return null; }
    if (A || B) this.dashQ = 0.15; if (X) this.ultQ = 0.15; if (S) this.app.pause(); return { x, y };
  }
  read(dt) {
    let mx = 0, my = 0; for (const k in this.MOVE) if (this.keys[k]) { mx += this.MOVE[k][0]; my += this.MOVE[k][1]; } mx = clamp(mx, -1, 1); my = clamp(my, -1, 1);
    if (this.joy) { mx = this.joy.dx; my = this.joy.dy; const d = hyp(mx, my); if (d > 0.25) { mx /= d; my /= d; } }
    if (this.padNow && (this.padNow.x || this.padNow.y)) { mx = this.padNow.x; my = this.padNow.y; }
    const dash = this.dashQ > 0, ult = this.ultQ > 0; this.dashQ -= dt; this.ultQ -= dt; return { mx, my, dash, ult };
  }
}
const ui_ = app => app.ui.screen;

class App {
  constructor() {
    Meta.load(); this.canvas = $('#game'); this.R = new Renderer(this.canvas); this.audio = new AudioSys(); this.ui = new UI(this); this.input = new Input(this); this.bot = new Bot(); this.acc = 0; this.last = 0; this.state = 'title'; this.joyEl = $('#joy');
    this.applySettings(); this.input.setTouch(matchMedia('(pointer:coarse)').matches);
    addEventListener('resize', () => { this.R.resize(); if (this.game) this.game.view = this.view(); });
    addEventListener('pagehide', () => this.commit()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.pause(); this.commit(); } });
    this.toTitle(); requestAnimationFrame(t => this.frame(t));
  }
  view() { return { w: Math.min(this.R.w, 680), h: Math.min(this.R.h, 520) }; }
  applySettings() { const s = Meta.d.set; this.audio.vol = { sfx: s.sfx, music: s.music }; this.audio.setVol(); this.R.opts = { shake: s.shake, numbers: s.numbers }; document.documentElement.lang = s.lang ? 'en' : 'zh-CN'; document.title = L(TX.title); }

  // ---------- lifecycle ----------
  toTitle() {
    this.state = 'title'; this.ui.hudOn(false); this.newDemo(); this.ui.title(); this.audio.music('menu'); this.audio.level = 1;
  }
  newDemo() { // the title screen is a live run played by the bot
    const chars = Object.keys(CHARACTERS), seed = (Math.random() * 1e9) | 0;
    const G = this.game = new Game({ seed, stage: seed % (Meta.d.stage + 1), char: chars[seed % chars.length], demo: true, view: this.view(), shop: { hp: 5, armor: 3 } });
    for (let i = 0; i < 3200; i++) { this.demoStep(G); G.ev.length = 0; } this.R.reset(G);
  }
  demoStep(G) { if (G.mode === 'level') G.pick(this.bot.choose(G)); else if (G.mode === 'chest') G.closeChest(); else G.step(this.bot.think(G, 1 / 60), 1 / 60); G.P.hp = Math.max(G.P.hp, 40); }
  dailyRun() { const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, c = dailyChallenge(day, Meta.d.stage); return { char: c.char, stage: c.stage, abyss: 0, seed: c.seed, mods: c.mods, daily: day }; }
  start(o) {
    this.audio.init(); this.game = new Game({ seed: o.seed || (Math.random() * 4294967295) >>> 0, mods: o.mods, daily: o.daily, stage: o.stage, abyss: o.abyss, char: o.char, shop: Meta.d.shop, view: this.view() });
    this.R.reset(this.game); this.state = 'run'; this.done = { gold: 0, kills: 0 }; this.newAch = []; this.killSeen = {}; this.achT = 0; this.tipT = Meta.d.tips ? 0 : 11; this.input.dashQ = this.input.ultQ = 0; this.ultTold = 0; this.ui.banMode = false; this.deadT = 0; this.bestBefore = Meta.d.best[o.stage];
    Meta.d.runs++; Meta.save(); this.ui.hide(); this.ui.hudOn(true); this.ui.banner(L(STAGES[o.stage].name)); if (this.tipT) this.ui.tip(L(this.input.touch ? TX.tipTouch : TX.tipKeys)); this.audio.music(STAGES[o.stage].id); this.audio.level = 0;
  }
  pause() { if (this.state === 'run' && this.game.mode === 'play' && !this.ui.screen) this.ui.pause(); }
  resume() { this.ui.hide(); }
  pick(i) {
    const G = this.game, U = this.ui; if (!G.choices || !G.choices[i]) return;
    if (U.banMode) { if (G.banish(i)) { U.banMode = false; this.audio.play('no'); U.levelUp(); } else this.audio.play('no'); return; }
    this.audio.play('buy'); G.pick(i); this.afterChoice();
  }
  afterChoice() { if (this.game.mode === 'level') this.ui.levelUp(); else this.resume(); }
  closeChest() { if (this.ui.lockT > performance.now()) return; this.game.closeChest(); this.afterChoice(); }
  endless() { this.game.goEndless(); this.ui.hudOn(true); this.resume(); this.audio.music(STAGES[this.game.stageIdx].id); }
  finish(kind) {
    if (kind === 'won' && this.ui.screen === 'end') { this.commit(); return this.toTitle(); }
    this.state = 'over'; this.checkAch(); const b = this.commit(); this.ui.hudOn(false); this.ui.end(kind, { best: b, unlocks: this.unlockText() });
  }
  unlockText() { const U = this.newAch.map(id => { const h = Object.keys(CHARACTERS).find(c => CHARACTERS[c].unlock === id); return L(ACHIEVEMENTS[id].name) + '　+' + ACHIEVEMENTS[id].gold + L(TX.gold) + (h ? `　${L(TX.unlockHero)}：${L(CHARACTERS[h].name)}` : ''); }); if (this.newStage) U.push(`${L(TX.unlockPlace)}：${L(STAGES[this.newStage].name)}`); this.newStage = 0; return U; }
  // Banks whatever the run earned since the last call, so it is safe to call often.
  commit() {
    if (this.state !== 'run' && this.state !== 'over') return false; const M = Meta.d, G = this.game, i = G.stageIdx, best = G.t > this.bestBefore && this.bestBefore > 0;
    M.gold += G.goldGot - this.done.gold; M.kills += G.kills - this.done.kills; this.done = { gold: G.goldGot, kills: G.kills };
    for (const k in this.killSeen) { const t = BOSSES[k] ? M.bossSeen : M.seen; t[k] = (t[k] || 0) + this.killSeen[k]; } this.killSeen = {};
    if (G.daily) { const D = M.daily; if (D.day !== G.daily) Object.assign(D, { day: G.daily, best: 0, won: false }); D.best = Math.max(D.best, G.t); if (G.won && !D.won) { D.won = true; M.gold += DAILY_GOLD; this.ui.toast(`${L(TX.daily)}　+${DAILY_GOLD} ${L(TX.gold)}`, ico('i_gold', 2)); } }
    M.best[i] = Math.max(M.best[i], G.t); if (G.won) { if (this.wonSaved !== G) { this.wonSaved = G; M.wins++; } M.won[i] = true; M.abyss[i] = Math.max(M.abyss[i], Math.min(MAX_ABYSS, G.abyss + 1)); } for (const w of G.weapons) if (w.evo) M.evo[w.id] = 1; Meta.save(); return best;
  }
  checkAch() {
    const M = Meta.d, r = this.game.summary(), base = { kills: M.kills - this.done.kills };
    for (const id in ACHIEVEMENTS) if (!M.ach[id] && ACHIEVEMENTS[id].check(r, base)) { M.ach[id] = 1; M.gold += ACHIEVEMENTS[id].gold; this.newAch.push(id); this.ui.toast(`${L(ACHIEVEMENTS[id].name)}　+${ACHIEVEMENTS[id].gold} ${L(TX.gold)}`, ico('i_gold', 2)); this.audio.play('ach'); Meta.save(); }
    if (r.bosses >= 2 && r.stage === M.stage && M.stage < STAGES.length - 1) { M.stage++; this.newStage = M.stage; this.ui.toast(`${L(TX.unlockPlace)}：${L(STAGES[M.stage].name)}`); Meta.save(); }
  }
  onEvent(e) {
    this.R.on(e); if (this.state === 'title') return; this.audio.on(e); const U = this.ui;
    switch (e[0]) {
      case 'kill': this.killSeen[e[3]] = (this.killSeen[e[3]] || 0) + 1; if (e[5]) this.audio.music(STAGES[this.game.stageIdx].id); break;
      case 'boss': U.banner(e[4] ? `${L(TX.final)}　${L(e[3])}` : L(e[3]), 'bad'); this.audio.music('boss'); this.audio.level = 2; break;
      case 'swarm': U.banner(L(TX.swarm), 'bad'); break; case 'elite': U.banner(L(TX.elite), 'gld'); break; case 'altar': U.banner(L(TX.altar), 'vio'); break; case 'altarDone': U.banner(L(TX[e[3]]), 'vio'); break; case 'rage': U.banner(L(TX.rage), 'bad'); break;
      case 'thief': U.banner(L(TX.thief), 'gld'); break; case 'ult': U.banner(L(ULTS[e[3]].name), 'gld'); break; case 'ultReady': if (this.ultTold++ < 2) U.banner(L(this.input.touch ? TX.ultReadyT : TX.ultReady), 'gld'); break;
      case 'dead': this.deadT = 1.5; this.audio.music(null); break; case 'won': this.finish('won'); this.state = 'run'; break;
    }
  }

  // ---------- frame ----------
  frame(t) {
    requestAnimationFrame(q => this.frame(q)); const dt = Math.min(0.1, (t - this.last) / 1000 || 0); this.last = t; this.advance(dt);
  }
  advance(dt) {
    const G = this.game, U = this.ui; this.input.padNow = this.input.pad();
    const live = this.state === 'title' || (this.state === 'run' && !U.screen);
    if (live) {
      this.acc += dt * (this.R.slow > 0 ? 0.35 : 1); let n = 0;
      while (this.acc >= 1 / 60 && n++ < 5) {
        this.acc -= 1 / 60; if (this.state === 'title') this.demoStep(G); else { const i = this.input.read(1 / 60); if (i.dash && G.P.dashCd <= 0) this.input.dashQ = 0; if (i.ult) this.input.ultQ = 0; G.step(i, 1 / 60); }
        for (const e of G.ev) this.onEvent(e); G.ev.length = 0; if (this.state === 'run' && (G.mode !== 'play' || U.screen)) break;
      }
      if (n > 5) this.acc = 0; this.R.update(dt * (this.R.slow > 0 ? 0.5 : 1));
    } else if (U.screen === 'level' || U.screen === 'chest') this.R.update(dt); // let effects finish behind the panel
    if (this.state === 'title' && (G.mode === 'dead' || G.t > 170)) this.newDemo();
    if (this.state === 'run') {
      U.hudUpdate(G); if (!U.screen) {
        if (G.mode === 'level') { this.audio.play('level'); U.levelUp(); } else if (G.mode === 'chest') U.chest();
        if (!G.bosses.length) this.audio.level = G.t > 300 ? 2 : G.t > 75 ? 1 : 0; this.achT += dt; if (this.achT > 1) { this.achT = 0; this.checkAch(); }
        if (this.tipT > 0) { this.tipT -= dt; if (this.tipT <= 0) { U.tip(''); Meta.d.tips = true; Meta.save(); } }
      }
      if (G.mode === 'dead') { this.deadT -= dt; this.R.update(dt * 0.6); if (this.deadT <= 0 && !U.screen) this.finish('dead'); }
    }
    const j = this.input.joy; this.joyEl.className = j && !U.screen ? 'on' : ''; if (j) { this.joyEl.style.transform = `translate(${j.x}px,${j.y}px)`; this.joyEl.firstElementChild.style.transform = `translate(${j.dx * 40}px,${j.dy * 40}px)`; }
    this.R.draw();
  }
}
const app = new App();
if (location.hash === '#debug') window.app = app;
