// Ember Clash II — main loop and game state.
// States: title, select, countdown, fight, roundEnd, matchEnd.
// Screenshot modes (?shot=start|select|play|end&seed=N) freeze a
// deterministic pose built only from the seeded RNG, so renders are stable
// per seed.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const GROUND_Y = 648;

const game = {
  state: 'title',
  fighters: [],
  projectiles: [],
  particles: [],
  timerFrames: ROUND_TIME_SECONDS * 60,
  roundNumber: 1,
  roundResult: null,
  matchWinner: null,
  roundEndTimer: 0,
  countdownTimer: 0,
  hitstop: 0,
  shake: 0,
  frame: 0,
  groundY: GROUND_Y,
  stage: 'shrine',
  mode: 'cpu',
  difficulty: 'normal',
  ai: null,
  featState: createFeatState(),
  events: [],
  firstBloodDone: false,
  select: { p1: 'kira', p2: 'oka', stage: 'bridge', mode: 'cpu', difficulty: 'normal' },
  selRects: {},
  startButton: { x: 490, y: 500, w: 300, h: 64 },
  selectButton: { x: 490, y: 620, w: 300, h: 56 },
  rematchButton: { x: 490, y: 470, w: 300, h: 64 },
  selectHover: false,
  shotMode: null,
  seed: 1,
};

function cycleFighter(current, dir) {
  const i = FIGHTER_ORDER.indexOf(current);
  return FIGHTER_ORDER[(i + dir + FIGHTER_ORDER.length) % FIGHTER_ORDER.length];
}

function cycleStage(current, dir) {
  const ids = STAGE_DEFS.map((s) => s.id);
  const i = ids.indexOf(current);
  return ids[(i + dir + ids.length) % ids.length];
}

function cycleDifficulty(current, dir) {
  const i = AI_DIFFICULTY_ORDER.indexOf(current);
  return AI_DIFFICULTY_ORDER[(i + dir + AI_DIFFICULTY_ORDER.length) % AI_DIFFICULTY_ORDER.length];
}

function resetFighters() {
  game.fighters = [
    createFighter(FIGHTER_DEFS[game.select.p1], 0, GROUND_Y),
    createFighter(FIGHTER_DEFS[game.select.p2], 1, GROUND_Y),
  ];
  game.projectiles = [];
  game.particles = [];
  game.timerFrames = ROUND_TIME_SECONDS * 60;
}

function startMatch() {
  game.stage = game.select.stage;
  game.mode = game.select.mode;
  game.difficulty = game.select.difficulty;
  game.ai = game.mode === 'cpu' ? createAi(game.difficulty) : null;
  game.featState = createFeatState();
  game.events = [];
  game.firstBloodDone = false;
  clearPressedQueue();
  resetFighters();
  game.roundNumber = 1;
  game.roundResult = null;
  game.matchWinner = null;
  game.state = 'countdown';
  game.countdownTimer = 100;
  AudioSynth.unlock();
  AudioSynth.startMusic();
  AudioSynth.playRoundStart();
}

function startRound() {
  const p1Wins = game.fighters[0].roundsWon;
  const p2Wins = game.fighters[1].roundsWon;
  resetFighters();
  game.fighters[0].roundsWon = p1Wins;
  game.fighters[1].roundsWon = p2Wins;
  game.state = 'countdown';
  game.countdownTimer = 100;
  AudioSynth.playRoundStart();
}

function endRound(winner) {
  game.roundResult = winner;
  game.state = 'roundEnd';
  game.roundEndTimer = 150;
  if (winner && winner !== 'draw') {
    winner.roundsWon += 1;
    const loser = game.fighters.find((f) => f !== winner);
    loser.state = 'ko';
    loser.stateFrame = 0;
    loser.ko = true;
    if (winner.hp >= MAX_HEALTH) featEvent(game.featState, 'perfect', game.frame);
    if (winner.hp <= 25) featEvent(game.featState, 'comeback', game.frame);
    AudioSynth.playKo();
  }
}

function endMatch(winner) {
  game.matchWinner = winner;
  game.state = 'matchEnd';
  const loser = game.fighters.find((f) => f !== winner);
  featEvent(game.featState, 'matchWin', game.frame, { unbeaten: loser.roundsWon === 0 });
}

// Deterministic screenshot poses, built only from the seeded RNG.
function applyShotMode() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  if (!shot) return;
  game.shotMode = shot;
  game.seed = seed;
  const rng = makeSeededRng(seed * 7919 + shot.length * 131);
  resetFighters();
  const [p1, p2] = game.fighters;
  if (shot === 'start') {
    game.state = 'title';
    game.frame = 40;
    return;
  }
  if (shot === 'select') {
    game.select = { p1: 'sable', p2: 'oka', stage: 'garden', mode: 'cpu', difficulty: 'normal' };
    game.state = 'select';
    game.frame = 40;
    return;
  }
  if (shot === 'play') {
    game.stage = 'garden';
    game.mode = 'cpu';
    game.difficulty = 'normal';
    game.select = { p1: 'sable', p2: 'oka', stage: 'garden', mode: 'cpu', difficulty: 'normal' };
    resetFighters();
    const [a, b] = game.fighters;
    game.state = 'fight';
    game.timerFrames = 47 * 60;
    a.x = 520;
    b.x = 700;
    a.hp = 62;
    b.hp = 48;
    a.roundsWon = 1;
    b.roundsWon = 0;
    a.surge = 82;
    b.surge = 40;
    a.combo = 3;
    a.lastHitFrame = game.frame;
    // P1 mid uppercut, P2 blocking, sparks flying between them.
    a.state = 'attack';
    a.attackKind = 'uppercut';
    a.stateFrame = 9;
    b.state = 'block';
    b.blocking = true;
    b.stateFrame = 6;
    spawnHitSparks(game.particles, 640, 560, '#ffb347', 18, 1.2, rng);
    for (let i = 0; i < 26; i++) spawnEmberDrift(game.particles, rng);
    // A golden Surge projectile in flight for range.
    game.projectiles.push({
      x: 880,
      y: 560,
      vx: -11.5,
      owner: b,
      def: b.def,
      moveKind: 'surge',
      damage: MOVE_DEFS.surge.damage,
      size: MOVE_DEFS.surge.projectileSize,
      life: 200,
    });
    game.frame = 90;
    return;
  }
  if (shot === 'end') {
    game.stage = 'shrine';
    game.select = { p1: 'kira', p2: 'rann', stage: 'shrine', mode: 'cpu', difficulty: 'normal' };
    resetFighters();
    const [a, b] = game.fighters;
    game.state = 'roundEnd';
    game.timerFrames = 31 * 60;
    a.hp = 34;
    b.hp = 0;
    a.roundsWon = 1;
    b.roundsWon = 0;
    b.state = 'ko';
    b.ko = true;
    b.stateFrame = 40;
    a.state = 'idle';
    game.roundResult = a;
    game.roundNumber = 1;
    spawnHitSparks(game.particles, 760, 560, '#ffb347', 24, 1.4, rng);
    for (let i = 0; i < 20; i++) spawnEmberDrift(game.particles, rng);
    game.frame = 120;
  }
}

function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function getCanvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function hoverButton(rect) {
  // Mouse position is tracked via the last click only; hover uses the
  // pointer position captured on mousemove through the same helper.
  return mousePos && pointInRect(mousePos.x, mousePos.y, rect);
}

let mousePos = null;

function stepSelectKeys() {
  if (wasKeyPressed('KeyA')) game.select.p1 = cycleFighter(game.select.p1, -1);
  if (wasKeyPressed('KeyD')) game.select.p1 = cycleFighter(game.select.p1, 1);
  if (wasKeyPressed('ArrowLeft')) game.select.p2 = cycleFighter(game.select.p2, -1);
  if (wasKeyPressed('ArrowRight')) game.select.p2 = cycleFighter(game.select.p2, 1);
  if (wasKeyPressed('KeyW')) game.select.stage = cycleStage(game.select.stage, 1);
  if (wasKeyPressed('KeyS')) game.select.stage = cycleStage(game.select.stage, -1);
  if (wasKeyPressed('KeyQ')) game.select.mode = game.select.mode === 'cpu' ? 'versus' : 'cpu';
  if (wasKeyPressed('KeyE')) game.select.difficulty = cycleDifficulty(game.select.difficulty, 1);
  if (wasKeyPressed('Enter')) startMatch();
}

function stepSelectClick(click) {
  const r = game.selRects;
  if (r.p1Card && pointInRect(click.x, click.y, r.p1Card)) {
    game.select.p1 = cycleFighter(game.select.p1, 1);
    return;
  }
  if (r.p2Card && pointInRect(click.x, click.y, r.p2Card)) {
    game.select.p2 = cycleFighter(game.select.p2, 1);
    return;
  }
  if (r.stageChips) {
    for (let i = 0; i < r.stageChips.length; i++) {
      if (pointInRect(click.x, click.y, r.stageChips[i])) {
        game.select.stage = STAGE_DEFS[i].id;
        return;
      }
    }
  }
  if (r.modeRect && pointInRect(click.x, click.y, r.modeRect)) {
    if (game.select.mode === 'cpu') game.select.difficulty = cycleDifficulty(game.select.difficulty, 1);
    else game.select.mode = 'cpu';
    return;
  }
  if (pointInRect(click.x, click.y, game.selectButton)) startMatch();
}

function drainEvents() {
  const evs = game.events.splice(0);
  for (const e of evs) featEvent(game.featState, e.name, game.frame, e);
  game.featState.toasts = game.featState.toasts.filter((t) => t.until > game.frame);
}

function stepGame() {
  game.frame += 1;

  // Ambient embers drift up from the arena floor.
  if (game.frame % 12 === 0 && game.particles.length < 120) {
    spawnEmberDrift(game.particles, Math.random);
  }

  const click = takeMouseClick();
  if (click) {
    AudioSynth.unlock();
    AudioSynth.startMusic();
    if (game.state === 'title' && pointInRect(click.x, click.y, game.startButton)) {
      game.state = 'select';
    } else if (game.state === 'select') {
      stepSelectClick(click);
    } else if (game.state === 'matchEnd' && pointInRect(click.x, click.y, game.rematchButton)) {
      startMatch();
    } else if (game.state === 'fight') {
      // Clicking a side of the arena throws that fighter's jab.
      const target = click.x < 640 ? game.fighters[0] : game.fighters[1];
      if (target.onGround && target.state !== 'attack' && target.state !== 'hit') {
        startAttack(target, 'jab', game.projectiles, game.particles, game);
      }
    }
  }
  if (game.state === 'title' && wasKeyPressed('Enter')) {
    AudioSynth.unlock();
    AudioSynth.startMusic();
    game.state = 'select';
  } else if (game.state === 'select') {
    stepSelectKeys();
  } else if (game.state === 'matchEnd' && wasKeyPressed('Enter')) {
    AudioSynth.unlock();
    AudioSynth.startMusic();
    startMatch();
  }
  if (wasKeyPressed('KeyU')) {
    const muted = AudioSynth.toggleMute();
    document.getElementById('mute-note').textContent = muted ? 'Sound: OFF (U)' : 'Sound: ON (U)';
  }

  if (game.state === 'countdown') {
    game.countdownTimer -= 1;
    if (game.countdownTimer <= 0) game.state = 'fight';
    return;
  }
  if (game.state === 'roundEnd') {
    game.roundEndTimer -= 1;
    updateParticles(game.particles);
    for (const f of game.fighters) {
      if (f.state === 'ko') f.stateFrame += 1;
    }
    if (game.roundEndTimer <= 0) {
      if (game.fighters[0].roundsWon >= ROUNDS_TO_WIN || game.fighters[1].roundsWon >= ROUNDS_TO_WIN) {
        endMatch(game.fighters[0].roundsWon >= ROUNDS_TO_WIN ? game.fighters[0] : game.fighters[1]);
      } else {
        game.roundNumber += 1;
        startRound();
      }
    }
    return;
  }
  if (game.state !== 'fight') return;

  if (game.hitstop > 0) {
    game.hitstop -= 1;
    return;
  }

  game.timerFrames -= 1;
  const input1 = readPlayerInput(P1_KEYS);
  const input2 = game.mode === 'cpu'
    ? aiInput(game.ai, game.fighters[1], game.fighters[0], game, game.projectiles)
    : readPlayerInput(P2_KEYS);
  stepFighter(game.fighters[0], game.fighters[1], input1, game.projectiles, game.particles, game);
  stepFighter(game.fighters[1], game.fighters[0], input2, game.projectiles, game.particles, game);
  stepProjectiles(game.projectiles, game.fighters, game.particles, game);
  updateParticles(game.particles);
  drainEvents();

  const winner = roundWinner(game.fighters, game.timerFrames);
  if (winner) endRound(winner);
}

function renderGame() {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    game.shake *= 0.85;
    if (game.shake < 0.5) game.shake = 0;
  }
  if (game.state === 'title') {
    drawTitleScreen(ctx, game, game.frame, hoverButton(game.startButton));
  } else if (game.state === 'select') {
    game.selectHover = !!hoverButton(game.selectButton);
    drawSelectScreen(ctx, game, game.frame);
  } else {
    drawBackground(ctx, game.frame, game.stage);
    drawParticles(ctx, game.particles);
    drawFighter(ctx, game.fighters[0], game.frame);
    drawFighter(ctx, game.fighters[1], game.frame);
    drawProjectiles(ctx, game.projectiles, game.frame);
    drawHud(ctx, game);
    drawFeatToasts(ctx, game);
    if (game.state === 'countdown') {
      const label = game.countdownTimer > 50 ? 'ROUND ' + game.roundNumber : 'FIGHT!';
      drawCenterBanner(ctx, label, game.fighters[0].def.name + '  vs  ' + game.fighters[1].def.name, '#ffffff');
    } else if (game.state === 'roundEnd') {
      drawRoundEnd(ctx, game);
    } else if (game.state === 'matchEnd') {
      drawMatchEnd(ctx, game, hoverButton(game.rematchButton));
    }
  }
  ctx.restore();
}

function gameLoop() {
  if (!game.shotMode) stepGame();
  renderGame();
  requestAnimationFrame(gameLoop);
}

function initGame() {
  resetFighters();
  applyShotMode();
  installInputListeners(canvas, getCanvasPoint);
  canvas.addEventListener('mousemove', (event) => {
    mousePos = getCanvasPoint(event.clientX, event.clientY);
  });
  // Render one frame synchronously so a headless screenshot always has a
  // painted frame even before the first animation frame.
  renderGame();
  requestAnimationFrame(gameLoop);
}

initGame();
