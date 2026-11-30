// Seeded random numbers for Ember Clash II.
// Gameplay uses Math.random; the screenshot poses in main.js use only this
// seeded generator, so ?shot=... renders are stable for a given seed.

function makeSeededRng(seed) {
  let a = seed >>> 0;
  if (a === 0) a = 0x9e3779b9;
  return function nextSeeded() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a seeded generator.
function seededRange(rng, min, max) {
  return min + rng() * (max - min);
}

// Pick one entry from an array with a seeded generator.
function seededPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
