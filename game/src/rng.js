// rng.js — seeded randomness so a run (and every screenshot) is reproducible.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    weighted(items) { // items: [ [value, weight], ... ]
      let total = 0; for (const [, w] of items) total += w;
      let roll = next() * total;
      for (const [v, w] of items) { roll -= w; if (roll <= 0) return v; }
      return items[items.length - 1][0];
    },
  };
}

export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const s = parseInt(q.get('seed') || '', 10);
  return Number.isFinite(s) ? s : Math.floor(Math.random() * 900000) + 100000;
}
