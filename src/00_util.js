// Shared helpers. No DOM access here: the simulation also runs headless in Node.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

function makeRng(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (a, b) => a + (b - a) * f();
  f.int = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.chance = p => f() < p;
  // entries: [[item, weight], ...]
  f.weighted = entries => {
    let sum = 0;
    for (const e of entries) sum += e[1];
    let r = f() * sum;
    for (const e of entries) { r -= e[1]; if (r <= 0) return e[0]; }
    return entries[entries.length - 1][0];
  };
  return f;
}
const hash2 = (x, y, s) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(s | 0, 83492791)) >>> 0;

// Uniform grid that follows the player. Everything outside is clamped to the border cells.
class Grid {
  constructor(n = 64, cell = 28) {
    this.N = n; this.C = cell; this.ox = 0; this.oy = 0; this.used = [];
    this.cells = Array.from({ length: n * n }, () => []);
  }
  rebuild(list, cx, cy) {
    for (const i of this.used) this.cells[i].length = 0;
    this.used.length = 0;
    const { N, C } = this;
    this.ox = cx - (N * C) / 2; this.oy = cy - (N * C) / 2;
    for (const e of list) {
      if (e.boss) continue; // bosses are bigger than a cell and are tested separately
      const i = this.idx(e.x, e.y), c = this.cells[i];
      if (!c.length) this.used.push(i);
      c.push(e);
    }
  }
  idx(x, y) {
    const { N, C } = this;
    return clamp(((y - this.oy) / C) | 0, 0, N - 1) * N + clamp(((x - this.ox) / C) | 0, 0, N - 1);
  }
  each(x, y, r, fn) {
    const { N, C } = this;
    const x0 = clamp(Math.floor((x - r - this.ox) / C), 0, N - 1), x1 = clamp(Math.floor((x + r - this.ox) / C), 0, N - 1);
    const y0 = clamp(Math.floor((y - r - this.oy) / C), 0, N - 1), y1 = clamp(Math.floor((y + r - this.oy) / C), 0, N - 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const c = this.cells[j * N + i];
      for (let k = 0; k < c.length; k++) if (fn(c[k]) === true) return;
    }
  }
}
