# best-two-player-fighting-game-20261129-1200
[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Usogakie/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Usogakie/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Clash — Duel at the Twilight Shrine**: a complete two-player fighting game. Kira, the Ember Blade, duels Rann, the Storm Fist, in a dusk shrine arena — best of three rounds, first to two round wins takes the shrine.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). Click **START FIGHT** or press Enter. Two fighters share one screen; each has a health bar, round pips, a timer, and a special meter.

## Controls

- **Player 1 — Kira:** A/D move, W jump, S block, F jab, G round kick, H special (Ember Bolt fireball)
- **Player 2 — Rann:** ←/→ move, ↑ jump, ↓ block, `,` jab, `.` round kick, `/` special (Storm Surge fireball)
- **Mouse:** click START / REMATCH buttons; clicking a side of the arena throws that fighter's jab
- **M:** toggle sound · **Enter:** start / rematch

## Moves and depth

- **Jab** — fast, short range, low damage. **Round kick** — longer reach, more damage and knockback. **Dive kick** — kick while airborne. **Special** — a fireball projectile with a cooldown; it beats blocking at range but leaves you open while charging. **Block** — cuts damage to 1 and stops hitstun, but not against throws of range: space your special well.
- Hits land with hitstop, knockback, hit sparks, screen shake and synth sound; blocking shows blue sparks. Rounds end by KO or when the 60-second timer runs out (higher health wins); a draw replays the round.

## Files

- `game/index.html` — page shell, canvas, HUD bar
- `game/src/main.js` — game loop, states, screenshot poses
- `game/src/fighters.js` — fighter definitions and move data
- `game/src/combat.js` — state machine, hitboxes, damage, projectiles, rounds
- `game/src/render.js` — shrine arena, procedural fighters, HUD, screens
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — Web Audio synth effects and music
- `game/src/rng.js` — seeded RNG for deterministic screenshots

All art is drawn procedurally on canvas and all sound is synthesised with Web Audio — no external files, no network requests. Screenshot modes: `?shot=start|play|end&seed=1`.

<sub>Entered on [make.fun](https://make.fun/?ref=nc97zkkt&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
