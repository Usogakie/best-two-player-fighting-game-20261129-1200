// Combat, rounds and particles for Ember Clash II.
// Fighters run a small state machine (idle, walk, jump, attack, block, hit,
// dizzy, ko). Attacks use the data in MOVE_DEFS; hits apply damage, hitstun,
// knockback, hitstop and particles. Projectiles are the specials, and a
// full Surge meter turns the next special into a golden Surge projectile.
// Three named systems ride on top of the hits:
//   Parry — blocking within PARRY_WINDOW_FRAMES of an impact takes no damage,
//     staggers the attacker and feeds the defender's Surge meter.
//   Clash — two melee attacks whose active frames overlap spark apart and
//     feed both fighters' Surge meters.
//   Dizzy — DIZZY_HITS hits inside DIZZY_WINDOW_FRAMES stun the defender.
// Combat never draws: it pushes plain event names into game.events, and
// main.js turns them into feats.

const GRAVITY = 0.9;
const ARENA_LEFT = 70;
const ARENA_RIGHT = 1210;
const FIGHTER_HALF_WIDTH = 34;

function createParticles() {
  return [];
}

function spawnHitSparks(particles, x, y, color, count, power, rng) {
  const rand = rng || Math.random;
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const speed = (1 + rand() * 3.5) * (power || 1);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      life: 14 + Math.floor(rand() * 12),
      maxLife: 26,
      size: 2 + rand() * 4,
      color,
      kind: 'spark',
    });
  }
}

function spawnBlockSparks(particles, x, y) {
  for (let i = 0; i < 7; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 2,
      vy: -1 - Math.random() * 2,
      life: 10 + Math.floor(Math.random() * 8),
      maxLife: 18,
      size: 2 + Math.random() * 3,
      color: '#9fd8ff',
      kind: 'spark',
    });
  }
}

function spawnParrySparks(particles, x, y) {
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    particles.push({
      x: x + Math.cos(angle) * 26,
      y: y + Math.sin(angle) * 26,
      vx: Math.cos(angle) * 3,
      vy: Math.sin(angle) * 3 - 1,
      life: 16 + Math.floor(Math.random() * 10),
      maxLife: 26,
      size: 3 + Math.random() * 3,
      color: i % 2 ? '#9fd8ff' : '#ffffff',
      kind: 'spark',
    });
  }
}

function spawnClashSparks(particles, x, y) {
  spawnHitSparks(particles, x, y, '#ffd94d', 26, 1.6);
  spawnHitSparks(particles, x, y, '#ffffff', 10, 1.1);
}

function spawnEmberDrift(particles, rng) {
  particles.push({
    x: 40 + rng() * 1200,
    y: 640 + rng() * 30,
    vx: (rng() - 0.5) * 0.4,
    vy: -0.4 - rng() * 0.9,
    life: 140 + Math.floor(rng() * 120),
    maxLife: 260,
    size: 1.5 + rng() * 2.5,
    color: rng() < 0.5 ? '#ff9a3d' : '#ffd27f',
    kind: 'ember',
  });
}

function updateParticles(particles) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'spark') p.vy += 0.25;
    p.life -= 1;
    if (p.life <= 0) particles.splice(i, 1);
  }
  if (particles.length > 420) particles.splice(0, particles.length - 420);
}

// The attack hitbox in world coordinates while the move is active.
function attackHitbox(fighter) {
  const move = MOVE_DEFS[fighter.attackKind];
  if (!move) return null;
  const front = fighter.x + fighter.facing * (FIGHTER_HALF_WIDTH + move.range / 2);
  return {
    x: front - move.range / 2,
    y: fighter.y - fighter.height + 18,
    w: move.range,
    h: move.height + 30,
  };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function fighterBodyBox(fighter) {
  return {
    x: fighter.x - FIGHTER_HALF_WIDTH,
    y: fighter.y - fighter.height,
    w: FIGHTER_HALF_WIDTH * 2,
    h: fighter.height,
  };
}

function isMeleeKind(kind) {
  return kind === 'jab' || kind === 'kick' || kind === 'sweep' || kind === 'uppercut' || kind === 'airKick';
}

function isMoveActive(fighter) {
  const move = MOVE_DEFS[fighter.attackKind];
  if (!move || fighter.state !== 'attack') return false;
  return fighter.stateFrame >= move.startup && fighter.stateFrame < move.startup + move.active;
}

function startAttack(fighter, kind, projectiles, particles, game) {
  const move = MOVE_DEFS[kind];
  fighter.state = 'attack';
  fighter.stateFrame = 0;
  fighter.attackKind = kind;
  fighter.attackHasHit = false;
  if (kind === 'special' || kind === 'surge') fighter.specialCooldown = move.cooldown;
  if (kind === 'surge') {
    fighter.surge = 0;
    if (game && game.events) game.events.push({ name: 'surge' });
    AudioSynth.playSurge();
  }
  if (kind === 'airKick') fighter.vy = Math.min(fighter.vy, 2);
}

function gainSurge(fighter, amount) {
  fighter.surge = Math.max(0, Math.min(SURGE_MAX, fighter.surge + amount));
}

// Apply one landed hit. Returns 'parry', 'blocked' or 'hit'.
function applyHit(attacker, defender, move, particles, game) {
  const hitX = defender.x - defender.facing * 20;
  const hitY = defender.y - defender.height * 0.62;

  // Parry: the defender pressed block just before the impact.
  const parry = defender.blocking && defender.onGround
    && defender.state !== 'hit' && defender.state !== 'dizzy' && defender.state !== 'ko'
    && (game.frame - defender.blockPressedFrame) <= PARRY_WINDOW_FRAMES;
  if (parry) {
    spawnParrySparks(particles, hitX, hitY);
    defender.parryFlash = 14;
    defender.parryCount += 1;
    gainSurge(defender, 30);
    attacker.state = 'hit';
    attacker.stateFrame = 0;
    attacker.stunLen = 20;
    attacker.attackKind = null;
    attacker.attackHasHit = true;
    attacker.vx = -attacker.facing * 2;
    game.hitstop = 4;
    game.shake = 4;
    AudioSynth.playParry();
    if (game.events) game.events.push({ name: 'parry' });
    return 'parry';
  }

  const blocked = defender.blocking && defender.onGround && defender.state !== 'hit' && defender.state !== 'dizzy' && defender.state !== 'ko';
  let damage = blocked ? 1 : Math.round(move.damage * attacker.def.damageMul);
  if (move.antiAir && !defender.onGround) damage += 4;
  defender.hp = Math.max(0, defender.hp - damage);

  if (blocked) {
    spawnBlockSparks(particles, hitX, hitY);
    defender.state = 'blockstun';
    defender.stateFrame = 0;
    defender.stunLen = move.blockstun;
    defender.vx = attacker.facing * 2.2;
    AudioSynth.playBlock();
    return 'blocked';
  }

  // A clean hit: sparks, stun, knockback, Surge for both sides, combo count.
  spawnHitSparks(particles, hitX, hitY, attacker.def.secondary, move.kind === 'special' || move.kind === 'surge' ? 22 : 14, move.kind === 'kick' ? 1.3 : 1);
  defender.state = 'hit';
  defender.stateFrame = 0;
  defender.stunLen = move.hitstun;
  defender.hitFlash = 6;
  defender.vx = attacker.facing * move.knockback;
  if (!defender.onGround) defender.vy = -3;
  if (move.antiAir && !defender.onGround) defender.vy = -8;
  gainSurge(attacker, 7);
  gainSurge(defender, 4);
  game.hitstop = move.kind === 'jab' ? 3 : 5;
  game.shake = move.kind === 'surge' ? 10 : move.kind === 'special' ? 9 : move.kind === 'kick' ? 6 : 3;
  AudioSynth.playHit(move.kind !== 'jab');

  // Combo tracking on the attacker.
  if (game.frame - attacker.lastHitFrame < 90) attacker.combo += 1;
  else attacker.combo = 1;
  attacker.lastHitFrame = game.frame;
  attacker.comboAnnounced = attacker.combo < 4 ? false : attacker.comboAnnounced;
  if (attacker.combo >= 4 && !attacker.comboAnnounced) {
    attacker.comboAnnounced = true;
    if (game.events) game.events.push({ name: 'combo4' });
  }

  // Dizzy: too many hits too fast.
  if (game.frame - defender.stunWindow > DIZZY_WINDOW_FRAMES) {
    defender.stunHits = 1;
    defender.stunWindow = game.frame;
  } else {
    defender.stunHits += 1;
  }
  if (defender.stunHits >= DIZZY_HITS) {
    defender.stunHits = 0;
    defender.state = 'dizzy';
    defender.stateFrame = 0;
    defender.stunLen = DIZZY_FRAMES;
    AudioSynth.playDizzy();
  }

  if (game.events) {
    if (!game.firstBloodDone) {
      game.firstBloodDone = true;
      game.events.push({ name: 'firstBlood' });
    }
    if (move.kind === 'airKick') game.events.push({ name: 'dive' });
    if (move.kind === 'sweep') {
      attacker.sweepHits += 1;
      game.events.push({ name: 'sweep' });
    }
    if (move.antiAir && !defender.onGround) game.events.push({ name: 'antiAir' });
  }
  return 'hit';
}

// A clash: both fighters are mid-melee-attack and their hitboxes overlap on
// the same tick. Both attacks end, both are pushed apart, both gain Surge.
// The foe's window opens one frame early: the first fighter steps first each
// tick, so without the grace frame its hit would land before the foe's
// attack becomes active, and two attacks pressed on the same frame would
// never clash.
function tryClash(fighter, foe, particles, game) {
  if (!isMeleeKind(fighter.attackKind) || !isMeleeKind(foe.attackKind)) return false;
  if (!isMoveActive(fighter)) return false;
  const foeMove = MOVE_DEFS[foe.attackKind];
  if (!foeMove || foe.state !== 'attack') return false;
  if (foe.stateFrame < foeMove.startup - 1 || foe.stateFrame >= foeMove.startup + foeMove.active) return false;
  const box = attackHitbox(fighter);
  const foeBox = attackHitbox(foe);
  if (!box || !foeBox || !boxesOverlap(box, foeBox)) return false;
  const midX = (fighter.x + foe.x) / 2;
  const midY = fighter.y - fighter.height * 0.6;
  spawnClashSparks(particles, midX, midY);
  for (const f of [fighter, foe]) {
    f.attackHasHit = true;
    f.attackKind = null;
    f.state = 'idle';
    f.stateFrame = 0;
    f.vx = -f.facing * 5;
    f.clashCount += 1;
    gainSurge(f, 20);
  }
  game.hitstop = 6;
  game.shake = 6;
  AudioSynth.playClash();
  if (game.events) game.events.push({ name: 'clash' });
  return true;
}

// One combat tick for a single fighter: movement, jumping, attacks, blocking.
function stepFighter(fighter, foe, input, projectiles, particles, game) {
  fighter.stateFrame += 1;
  if (fighter.hitFlash > 0) fighter.hitFlash -= 1;
  if (fighter.parryFlash > 0) fighter.parryFlash -= 1;
  if (fighter.specialCooldown > 0) fighter.specialCooldown -= 1;

  // Track the frame block was pressed: the parry window keys off it.
  if (input.block && !fighter.prevBlock) fighter.blockPressedFrame = game.frame;
  fighter.prevBlock = input.block;

  // Face the opponent while standing.
  if (fighter.state !== 'ko') {
    fighter.facing = foe.x >= fighter.x ? 1 : -1;
  }

  if (fighter.state === 'ko') {
    fighter.vx *= 0.8;
    fighter.x += fighter.vx;
    return;
  }

  if (fighter.state === 'hit' || fighter.state === 'blockstun' || fighter.state === 'dizzy') {
    const move = fighter.attackKind ? MOVE_DEFS[fighter.attackKind] : null;
    const stun = fighter.stunLen > 0 ? fighter.stunLen : (fighter.state === 'dizzy' ? DIZZY_FRAMES : (move ? move.hitstun : 12));
    fighter.x += fighter.vx;
    fighter.vx *= 0.82;
    if (!fighter.onGround) {
      fighter.vy += GRAVITY;
      fighter.y += fighter.vy;
      if (fighter.y >= game.groundY) {
        fighter.y = game.groundY;
        fighter.vy = 0;
        fighter.onGround = true;
      }
    }
    if (fighter.stateFrame >= stun) {
      fighter.state = 'idle';
      fighter.stateFrame = 0;
      fighter.stunLen = 0;
      fighter.vx = 0;
    }
    fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, fighter.x));
    return;
  }

  if (fighter.state === 'attack') {
    const move = MOVE_DEFS[fighter.attackKind];
    const total = move.startup + move.active + move.recovery;
    // Fire the projectile at the end of the special's startup.
    if ((fighter.attackKind === 'special' || fighter.attackKind === 'surge') && fighter.stateFrame === move.startup && !fighter.attackHasHit) {
      fighter.attackHasHit = true;
      projectiles.push({
        x: fighter.x + fighter.facing * 52,
        y: fighter.y - fighter.height * 0.62,
        vx: fighter.facing * move.projectileSpeed,
        owner: fighter,
        def: fighter.def,
        moveKind: fighter.attackKind,
        damage: move.damage,
        size: move.projectileSize,
        life: 200,
      });
      AudioSynth.playSpecial();
    }
    // Melee hit lands once, during the active frames.
    if (isMeleeKind(fighter.attackKind) && !fighter.attackHasHit && isMoveActive(fighter)) {
      if (foe.state !== 'ko' && tryClash(fighter, foe, particles, game)) {
        // Clash resolved both fighters; nothing more to do this tick.
      } else {
        const box = attackHitbox(fighter);
        if (box && boxesOverlap(box, fighterBodyBox(foe)) && foe.state !== 'ko') {
          fighter.attackHasHit = true;
          applyHit(fighter, foe, move, particles, game);
        }
      }
    }
    if (fighter.stateFrame >= total) {
      fighter.state = fighter.onGround ? 'idle' : 'jump';
      fighter.stateFrame = 0;
      fighter.attackKind = null;
    }
    fighter.x += fighter.vx * 0.3;
    fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, fighter.x));
    // An air attack keeps falling: apply gravity while airborne.
    if (!fighter.onGround) {
      fighter.vy += GRAVITY;
      fighter.y += fighter.vy;
      if (fighter.y >= game.groundY) {
        fighter.y = game.groundY;
        fighter.vy = 0;
        fighter.onGround = true;
      }
    }
    return;
  }

  // Grounded, actionable states: idle / walk / jump / block.
  const speed = fighter.def.speed;
  let moving = false;
  if (input.left) {
    fighter.vx = -speed;
    moving = true;
  } else if (input.right) {
    fighter.vx = speed;
    moving = true;
  } else {
    fighter.vx = 0;
  }
  fighter.x += fighter.vx;
  fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, fighter.x));
  if (moving && fighter.onGround) {
    fighter.walkPhase += 0.22;
    fighter.state = 'walk';
  } else if (fighter.onGround) {
    fighter.state = input.block ? 'block' : 'idle';
  }
  fighter.blocking = input.block && fighter.onGround && fighter.state === 'block';

  if (input.jump && fighter.onGround) {
    fighter.vy = -fighter.def.jumpPower;
    fighter.onGround = false;
    fighter.state = 'jump';
    fighter.stateFrame = 0;
    AudioSynth.playJump();
  }
  if (input.jab && fighter.onGround) startAttack(fighter, 'jab', projectiles, particles, game);
  else if (input.kick && fighter.onGround) startAttack(fighter, 'kick', projectiles, particles, game);
  else if (input.sweep && fighter.onGround) startAttack(fighter, 'sweep', projectiles, particles, game);
  else if (input.uppercut && fighter.onGround) startAttack(fighter, 'uppercut', projectiles, particles, game);
  else if (input.special && fighter.onGround && fighter.specialCooldown <= 0) {
    startAttack(fighter, fighter.surge >= SURGE_MAX ? 'surge' : 'special', projectiles, particles, game);
  } else if (input.kick && !fighter.onGround) startAttack(fighter, 'airKick', projectiles, particles, game);

  // Gravity and landing.
  if (!fighter.onGround) {
    fighter.vy += GRAVITY;
    fighter.y += fighter.vy;
    if (fighter.y >= game.groundY) {
      fighter.y = game.groundY;
      fighter.vy = 0;
      fighter.onGround = true;
      if (fighter.state === 'jump') {
        fighter.state = 'idle';
        fighter.stateFrame = 0;
      }
    }
  }
  // Push apart when bodies overlap.
  const gap = (FIGHTER_HALF_WIDTH * 2 - 8) - Math.abs(fighter.x - foe.x);
  if (gap > 0 && Math.abs(fighter.y - foe.y) < 100) {
    const push = gap / 2;
    const dir = fighter.x < foe.x ? -1 : 1;
    fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, fighter.x + dir * push));
  }
}

function stepProjectiles(projectiles, fighters, particles, game) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx;
    p.life -= 1;
    const foe = fighters.find((f) => f !== p.owner);
    if (foe && foe.state !== 'ko' && boxesOverlap(
      { x: p.x - p.size, y: p.y - p.size, w: p.size * 2, h: p.size * 2 },
      fighterBodyBox(foe),
    )) {
      applyHit(p.owner, foe, MOVE_DEFS[p.moveKind || 'special'], particles, game);
      spawnHitSparks(particles, p.x, p.y, p.def.projectile, 16, 1.2);
      projectiles.splice(i, 1);
      continue;
    }
    if (p.life <= 0 || p.x < 0 || p.x > 1280) projectiles.splice(i, 1);
  }
}

// Decide a round's winner: null while it is still running.
function roundWinner(fighters, timerFrames) {
  const [a, b] = fighters;
  if (a.hp <= 0 && b.hp <= 0) return 'draw';
  if (a.hp <= 0) return b;
  if (b.hp <= 0) return a;
  if (timerFrames <= 0) {
    if (a.hp === b.hp) return 'draw';
    return a.hp > b.hp ? a : b;
  }
  return null;
}
