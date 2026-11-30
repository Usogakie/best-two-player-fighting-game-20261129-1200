// Combat, rounds and particles for Ember Clash.
// Fighters run a small state machine (idle, walk, jump, attack, block, hit,
// ko). Attacks use the data in MOVE_DEFS; hits apply damage, hitstun,
// knockback, hitstop and particles. Projectiles are the specials.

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
  const top = fighter.y - fighter.height - 6 + (fighter.def ? 0 : 0);
  return {
    x: front - move.range / 2,
    y: fighter.y - fighter.height + 18,
    w: move.range,
    h: move.height + 30,
    top,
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

function startAttack(fighter, kind, projectiles, particles) {
  const move = MOVE_DEFS[kind];
  fighter.state = 'attack';
  fighter.stateFrame = 0;
  fighter.attackKind = kind;
  fighter.attackHasHit = false;
  if (kind === 'special') fighter.specialCooldown = move.cooldown;
  if (kind === 'airKick') fighter.vy = Math.min(fighter.vy, 2);
}

function applyHit(attacker, defender, move, particles, game) {
  const blocked = defender.blocking && defender.onGround && defender.state !== 'hit' && defender.state !== 'ko';
  const damage = blocked ? 1 : move.damage;
  defender.hp = Math.max(0, defender.hp - damage);
  const hitX = defender.x - defender.facing * 20;
  const hitY = defender.y - defender.height * 0.62;
  if (blocked) {
    spawnBlockSparks(particles, hitX, hitY);
    defender.state = 'blockstun';
    defender.stateFrame = 0;
    defender.vx = attacker.facing * 2.2;
    AudioSynth.playBlock();
  } else {
    spawnHitSparks(particles, hitX, hitY, attacker.def.secondary, move.kind === 'special' ? 22 : 14, move.kind === 'kick' ? 1.3 : 1);
    defender.state = 'hit';
    defender.stateFrame = 0;
    defender.hitFlash = 6;
    defender.vx = attacker.facing * move.knockback;
    if (!defender.onGround) defender.vy = -3;
    game.hitstop = move.kind === 'jab' ? 3 : 5;
    game.shake = move.kind === 'special' ? 9 : move.kind === 'kick' ? 6 : 3;
    AudioSynth.playHit(move.kind !== 'jab');
  }
  return blocked;
}

// One combat tick for a single fighter: movement, jumping, attacks, blocking.
function stepFighter(fighter, foe, input, projectiles, particles, game) {
  fighter.stateFrame += 1;
  if (fighter.hitFlash > 0) fighter.hitFlash -= 1;
  if (fighter.specialCooldown > 0) fighter.specialCooldown -= 1;

  // Face the opponent while standing.
  if (fighter.state !== 'ko') {
    fighter.facing = foe.x >= fighter.x ? 1 : -1;
  }

  if (fighter.state === 'ko') {
    fighter.vx *= 0.8;
    fighter.x += fighter.vx;
    return;
  }

  if (fighter.state === 'hit' || fighter.state === 'blockstun') {
    const move = fighter.attackKind ? MOVE_DEFS[fighter.attackKind] : null;
    const stun = fighter.state === 'hit' ? (move ? move.hitstun : 12) : 8;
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
      fighter.vx = 0;
    }
    fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, fighter.x));
    return;
  }

  if (fighter.state === 'attack') {
    const move = MOVE_DEFS[fighter.attackKind];
    const total = move.startup + move.active + move.recovery;
    // Fire the projectile at the end of the special's startup.
    if (fighter.attackKind === 'special' && fighter.stateFrame === move.startup && !fighter.attackHasHit) {
      fighter.attackHasHit = true;
      projectiles.push({
        x: fighter.x + fighter.facing * 52,
        y: fighter.y - fighter.height * 0.62,
        vx: fighter.facing * move.projectileSpeed,
        owner: fighter,
        def: fighter.def,
        damage: move.damage,
        size: move.projectileSize,
        life: 200,
      });
      AudioSynth.playSpecial();
    }
    // Melee hit lands once, during the active frames.
    if (fighter.attackKind !== 'special' && !fighter.attackHasHit && fighter.stateFrame >= move.startup && fighter.stateFrame < move.startup + move.active) {
      const box = attackHitbox(fighter);
      if (box && boxesOverlap(box, fighterBodyBox(foe)) && foe.state !== 'ko') {
        fighter.attackHasHit = true;
        applyHit(fighter, foe, move, particles, game);
      }
    }
    // Air kick keeps falling; it may land after its active window ends.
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
  if (input.jab && fighter.onGround) startAttack(fighter, 'jab', projectiles, particles);
  else if (input.kick && fighter.onGround) startAttack(fighter, 'kick', projectiles, particles);
  else if (input.special && fighter.onGround && fighter.specialCooldown <= 0) startAttack(fighter, 'special', projectiles, particles);
  else if (input.kick && !fighter.onGround) startAttack(fighter, 'airKick', projectiles, particles);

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
      applyHit(p.owner, foe, MOVE_DEFS.special, particles, game);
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
