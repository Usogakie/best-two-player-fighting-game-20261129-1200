// Fighter definitions and move data for Ember Clash.
// Each fighter has a distinct palette, silhouette and special projectile.
// Moves are data: range, damage, startup/active/recovery frames, hitstun and
// knockback, so combat.js can treat jab, kick and special uniformly.

const FIGHTER_DEFS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'Ember Blade',
    primary: '#ff5a2a',
    secondary: '#ffb347',
    dark: '#8f1d0c',
    skin: '#f2c89b',
    cloth: '#7a1010',
    hair: '#ff8c1a',
    projectile: '#ff7a1a',
    projectileName: 'Ember Bolt',
    speed: 4.6,
    jumpPower: 15,
  },
  rann: {
    id: 'rann',
    name: 'RANN',
    title: 'Storm Fist',
    primary: '#2aa8ff',
    secondary: '#7fe7ff',
    dark: '#0c2f8f',
    skin: '#e8b98a',
    cloth: '#0e2a5e',
    hair: '#bfe9ff',
    projectile: '#4fd2ff',
    projectileName: 'Storm Surge',
    speed: 4.3,
    jumpPower: 15,
  },
};

// Frames are 60fps ticks. Damage is in health points out of 100.
const MOVE_DEFS = {
  jab: {
    kind: 'jab',
    label: 'Jab',
    range: 78,
    damage: 5,
    startup: 4,
    active: 4,
    recovery: 9,
    hitstun: 11,
    blockstun: 6,
    knockback: 3.2,
    height: 62,
  },
  kick: {
    kind: 'kick',
    label: 'Round Kick',
    range: 112,
    damage: 9,
    startup: 8,
    active: 5,
    recovery: 15,
    hitstun: 16,
    blockstun: 9,
    knockback: 6.5,
    height: 48,
  },
  special: {
    kind: 'special',
    label: 'Special',
    range: 0,
    damage: 14,
    startup: 13,
    active: 2,
    recovery: 22,
    hitstun: 20,
    blockstun: 12,
    knockback: 8,
    height: 60,
    cooldown: 150,
    projectileSpeed: 9.5,
    projectileSize: 16,
  },
  airKick: {
    kind: 'airKick',
    label: 'Dive Kick',
    range: 86,
    damage: 8,
    startup: 3,
    active: 8,
    recovery: 10,
    hitstun: 15,
    blockstun: 8,
    knockback: 5,
    height: 70,
  },
};

const ROUND_TIME_SECONDS = 60;
const MAX_HEALTH = 100;
const ROUNDS_TO_WIN = 2;

// Create a fresh runtime fighter from a definition and a side (0 = left, 1 = right).
function createFighter(def, side, groundY) {
  const startX = side === 0 ? 340 : 940;
  return {
    def,
    side,
    x: startX,
    y: groundY,
    vx: 0,
    vy: 0,
    facing: side === 0 ? 1 : -1,
    width: 64,
    height: 128,
    hp: MAX_HEALTH,
    roundsWon: 0,
    state: 'idle',
    stateFrame: 0,
    attackKind: null,
    attackHasHit: false,
    specialCooldown: 0,
    blocking: false,
    onGround: true,
    walkPhase: 0,
    hitFlash: 0,
    ko: false,
  };
}
