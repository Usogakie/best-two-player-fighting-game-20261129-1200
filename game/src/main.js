// Ember Clash — main loop and game state.
// States: title, countdown, fight, roundEnd, matchEnd.
// Screenshot modes (?shot=start|play|end&seed=N) freeze a deterministic pose
// built only from the seeded RNG, so renders are stable per seed.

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
  startButton: { x: 490, y: 500, w: 300, h: 64 },
  rematchButton: { x: 490, y: 470, w: 300, h: 64 },
  shotMode: null,
  seed: 1,
};

function resetFighters() {
  game.fighters = [
    createFighter(FIGHTER_DEFS.kira, 0, GROUND_Y),
    createFighter(FIGHTER_DEFS.rann, 1, GROUND_Y),
  ];
  game.projectiles = [];
  game.particles = [];
  game.timerFrames = ROUND_TIME_SECONDS * 60;
}

function startMatch() {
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
    AudioSynth.playKo();
  }
}

function endMatch(winner) {
  game.matchWinner = winner;
  game.state = 'matchEnd';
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
  if (shot === 'play') {
    game.state = 'fight';
    game.timerFrames = 47 * 60;
    p1.x = 520;
    p2.x = 700;
    p1.hp = 62;
    p2.hp = 48;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    // P1 mid round-kick, P2 blocking, sparks flying between them.
    p1.state = 'attack';
    p1.attackKind = 'kick';
    p1.stateFrame = 10;
    p2.state = 'block';
    p2.blocking = true;
    p2.stateFrame = 6;
    spawnHitSparks(game.particles, 640, 560, '#ffb347', 18, 1.2, rng);
    for (let i = 0; i < 26; i++) spawnEmberDrift(game.particles, rng);
    // A storm projectile in flight for range.
    game.projectiles.push({
      x: 880,
      y: 560,
      vx: -9.5,
      owner: p2,
      def: p2.def,
      damage: MOVE_DEFS.special.damage,
      size: MOVE_DEFS.special.projectileSize,
      life: 200,
    });
    game.frame = 90;
    return;
  }
  if (shot === 'end') {
    game.state = 'roundEnd';
    game.timerFrames = 31 * 60;
    p1.hp = 34;
    p2.hp = 0;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    p2.state = 'ko';
    p2.ko = true;
    p2.stateFrame = 40;
    p1.state = 'idle';
    game.roundResult = p1;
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
    if (game.state === 'title' && pointInRect(click.x, click.y, game.startButton)) startMatch();
    else if (game.state === 'matchEnd' && pointInRect(click.x, click.y, game.rematchButton)) startMatch();
    else if (game.state === 'fight') {
      // Clicking a side of the arena throws that fighter's jab.
      const target = click.x < 640 ? game.fighters[0] : game.fighters[1];
      if (target.onGround && target.state !== 'attack' && target.state !== 'hit') {
        startAttack(target, 'jab', game.projectiles, game.particles);
      }
    }
  }
  if (wasKeyPressed('Enter')) {
    AudioSynth.unlock();
    AudioSynth.startMusic();
    if (game.state === 'title' || game.state === 'matchEnd') startMatch();
  }
  if (wasKeyPressed('KeyM')) {
    const muted = AudioSynth.toggleMute();
    document.getElementById('mute-note').textContent = muted ? 'Sound: OFF (M)' : 'Sound: ON (M)';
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
  const input2 = readPlayerInput(P2_KEYS);
  stepFighter(game.fighters[0], game.fighters[1], input1, game.projectiles, game.particles, game);
  stepFighter(game.fighters[1], game.fighters[0], input2, game.projectiles, game.particles, game);
  stepProjectiles(game.projectiles, game.fighters, game.particles, game);
  updateParticles(game.particles);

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
  } else {
    drawBackground(ctx, game.frame, 0);
    drawParticles(ctx, game.particles);
    drawFighter(ctx, game.fighters[0], game.frame);
    drawFighter(ctx, game.fighters[1], game.frame);
    drawProjectiles(ctx, game.projectiles, game.frame);
    drawHud(ctx, game);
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
