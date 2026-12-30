// Persistent progress in localStorage. Every access is guarded: private windows may refuse storage.
const SAVE_KEY = 'emberdeep.save.v1';
const DEFAULT_META = () => ({
  gold: 0, shop: {}, ach: {}, stage: 0, abyss: STAGES.map(() => 0), won: STAGES.map(() => false), best: STAGES.map(() => 0), kills: 0, runs: 0, wins: 0, seen: {}, evo: {}, bossSeen: {},
  last: { char: 'knight', stage: 0, abyss: 0 }, set: { sfx: 0.7, music: 0.5, shake: true, numbers: true, lang: 0 }, tips: false, daily: { day: '', best: 0, won: false },
});
const Meta = {
  d: DEFAULT_META(),
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (raw && typeof raw === 'object') { const b = DEFAULT_META(); for (const k in b) if (raw[k] !== undefined && typeof raw[k] === typeof b[k]) b[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? Object.assign(b[k], raw[k]) : Array.isArray(b[k]) ? b[k].map((v, i) => raw[k][i] ?? v) : raw[k]; // arrays from older saves are shorter
        this.d = b; }
    } catch { /* unreadable save: start fresh */ }
    if (!CHARACTERS[this.d.last.char]) this.d.last.char = 'knight';
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.d)); } catch { /* storage unavailable */ } },
  reset() { const s = this.d.set; this.d = DEFAULT_META(); this.d.set = s; this.save(); },
  unlocked(ch) { const u = CHARACTERS[ch].unlock; return !u || !!this.d.ach[u]; },
};
const L = p => (p ? p[Meta.d.set.lang] ?? p[0] : '');
