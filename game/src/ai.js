// CPU rival for Ember Clash II (VS CPU mode).
// A small stateful planner: it rethinks every few frames (reaction time set
// by difficulty), then holds one plan — walk toward/away, block, jump, or an
// attack — until the plan ends. It never reads the player's held keys, only
// the public game state (positions, states, cooldowns), so it plays fair.

const AI_DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'Easy',
    thinkGap: 26,
    blockChance: 0.12,
    specialChance: 0.12,
    jumpChance: 0.05,
    aggression: 0.55,
    mistakeChance: 0.3,
  },
  normal: {
    id: 'normal',
    name: 'Normal',
    thinkGap: 15,
    blockChance: 0.28,
    specialChance: 0.22,
    jumpChance: 0.09,
    aggression: 0.75,
    mistakeChance: 0.15,
  },
  hard: {
    id: 'hard',
    name: 'Hard',
    thinkGap: 8,
    blockChance: 0.45,
    specialChance: 0.32,
    jumpChance: 0.13,
    aggression: 0.9,
    mistakeChance: 0.05,
  },
};

const AI_DIFFICULTY_ORDER = ['easy', 'normal', 'hard'];

function createAi(difficultyId) {
  const def = AI_DIFFICULTIES[difficultyId] || AI_DIFFICULTIES.normal;
  return {
    def,
    thinkAt: 0,
    plan: null,
  };
}

// One frame of input for the CPU fighter, in the same shape as
// readPlayerInput: held directions/block, edge-triggered jump and attacks.
function aiInput(ai, self, foe, game, projectiles) {
  const frame = game.frame;
  if (!ai.plan || frame >= ai.thinkAt) {
    ai.plan = thinkPlan(ai.def, self, foe, game, projectiles, frame);
    ai.thinkAt = frame + ai.def.thinkGap;
  }
  const plan = ai.plan;
  const active = frame < plan.until;
  return {
    left: active && plan.move < 0,
    right: active && plan.move > 0,
    jump: frame === plan.jumpAt,
    block: active && plan.block,
    jab: frame === plan.attackAt && plan.attack === 'jab',
    kick: frame === plan.attackAt && plan.attack === 'kick',
    sweep: frame === plan.attackAt && plan.attack === 'sweep',
    uppercut: frame === plan.attackAt && plan.attack === 'uppercut',
    special: frame === plan.attackAt && plan.attack === 'special',
  };
}

function thinkPlan(def, self, foe, game, projectiles, frame) {
  const dist = Math.abs(foe.x - self.x);
  const toward = foe.x >= self.x ? 1 : -1;
  const away = -toward;
  const roll = Math.random();
  const plan = {
    move: 0,
    block: false,
    jumpAt: -1,
    attackAt: -1,
    attack: null,
    until: frame + def.thinkGap,
  };

  // A mistake: stand still for one think cycle.
  if (roll < def.mistakeChance) return plan;

  // A projectile is coming and we are close to it: block.
  const incoming = projectiles.find((p) => p.owner !== self && Math.abs(p.x - self.x) < 190);
  if (incoming && Math.random() < def.blockChance + 0.3) {
    plan.block = true;
    plan.until = frame + 24;
    return plan;
  }

  // The foe is mid-attack and close: block or hop away.
  if (foe.state === 'attack' && dist < 170 && Math.random() < def.blockChance) {
    plan.block = true;
    plan.until = frame + 20;
    return plan;
  }

  // Far away: walk in, or throw a projectile.
  if (dist > 340) {
    if (self.specialCooldown <= 0 && Math.random() < def.specialChance && foe.state !== 'attack') {
      plan.attack = 'special';
      plan.attackAt = frame + 3;
      plan.until = frame + 10;
      return plan;
    }
    plan.move = toward;
    if (Math.random() < def.jumpChance) plan.jumpAt = frame + 2;
    return plan;
  }

  // Mid range: close the gap, sometimes with a jump-in.
  if (dist > 130) {
    plan.move = toward;
    if (Math.random() < def.jumpChance + 0.08) {
      plan.jumpAt = frame + 2;
      plan.attackAt = frame + 22;
      plan.attack = 'airKick';
    }
    return plan;
  }

  // In range: pick an attack. Anti-air first if the foe is jumping.
  if (!foe.onGround && dist < 150) {
    plan.attack = 'uppercut';
    plan.attackAt = frame + 2;
    plan.until = frame + 8;
    return plan;
  }
  const pick = Math.random();
  const aggressive = Math.random() < def.aggression;
  if (!aggressive && Math.random() < 0.25) {
    plan.move = away;
    return plan;
  }
  if (pick < 0.34) plan.attack = 'jab';
  else if (pick < 0.58) plan.attack = 'kick';
  else if (pick < 0.72) plan.attack = 'sweep';
  else if (pick < 0.82) plan.attack = 'uppercut';
  else if (self.specialCooldown <= 0) plan.attack = 'special';
  else plan.attack = 'jab';
  plan.attackAt = frame + 2;
  plan.until = frame + 8;
  return plan;
}
