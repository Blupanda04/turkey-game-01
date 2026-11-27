// Seeded randomness for Gobble Dash: a mulberry32 generator plus a 1D value
// noise for the hills. A run with a fixed seed lays out the same course,
// which is what makes the screenshot presets deterministic.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function valueNoise1D(seed) {
  const rand = mulberry32(seed);
  const grid = [];
  for (let i = 0; i < 64; i++) grid.push(rand());
  const smooth = (t) => t * t * (3 - 2 * t);
  return function (x) {
    const i = Math.floor(x);
    const f = x - i;
    const a = grid[((i % 64) + 64) % 64];
    const b = grid[(((i + 1) % 64) + 64) % 64];
    return a + (b - a) * smooth(f);
  };
}
