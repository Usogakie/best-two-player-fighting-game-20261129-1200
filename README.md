# best-two-player-fighting-game-20261129-1200
[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Usogakie/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Usogakie/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Clash II — 4 fighters, 24 moves, 3 stages, Surge meter, Parry & Clash, CPU ladder, 12 feats**: Kira, Rann, Sable and Oka duel for the Twilight Shrine. Best of three rounds, first to two round wins takes the shrine — against a friend on one keyboard, or against a CPU rival on Easy, Normal or Hard.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). Click **CHOOSE FIGHTERS** or press Enter, pick a fighter for each side, a stage and a mode, then **START DUEL**.

## Fighters

- **Kira, the Ember Blade** — balanced flame swordplay, special: Ember Bolt
- **Rann, the Storm Fist** — slower, harder hits, special: Storm Surge
- **Sable, the Night Thorn** — fastest feet in the shrine, special: Thorn Dart
- **Oka, the Mountain Breaker** — slow as a landslide, hits like one, special: Boulder Shot

## Stages

- **Twilight Shrine** — dusk shrine arena, low sun, stone lanterns
- **Storm Bridge** — rain, lightning flashes, wooden bridge deck
- **Ember Garden** — firefly night garden under a full moon

## Controls

- **Player 1:** A/D move, W jump, S block, F jab, G round kick, J sweep, K uppercut, H special (kick in the air: dive kick)
- **Player 2:** ←/→ move, ↑ jump, ↓ block, `,` jab, `.` round kick, N sweep, M uppercut, `/` special
- **Select screen:** A/D fighter P1 · ←/→ fighter P2 · W/S stage · Q mode · E difficulty · Enter fight
- **Mouse:** click buttons and select-screen cards; clicking a side of the arena throws that fighter's jab
- **U:** toggle sound · **Enter:** start / rematch

## Systems

- **Surge meter** — builds as you deal and take damage. At full, your next special becomes a golden **Surge super** (damage 24, faster, bigger).
- **Parry** — block within a few frames of an impact: no damage, the attacker staggers, you gain 30 Surge.
- **Clash** — two melee attacks landing on the same tick spark apart in gold; both fighters gain Surge.
- **Dizzy** — four hits inside a short window stun the defender for 90 frames.
- **Combos** — chained hits count up on screen; a 4-hit combo is a feat.
- **Feats** — 12 named achievements (First Blood, Perfect Round, Comeback Kid, Parry Master, Clash King, Surge Unleashed, Four-Hit Fury, Sky Guard, Sweeper, Dive Bomber, Untouchable, Shrine Champion), announced in-game and listed on the match-end screen.

## Moves and depth

- **Jab** — fast, short range, low damage. **Round kick** — longer reach, more damage and knockback. **Sweep** — low, long hitstun. **Uppercut** — anti-air: bonus damage and a launcher against jumping foes. **Dive kick** — kick while airborne. **Special** — a projectile with a cooldown; a full Surge meter turns it into the golden super.
- Hits land with hitstop, knockback, hit sparks, screen shake and synth sound; blocking shows blue sparks, a parry flashes a blue guard arc. Rounds end by KO or when the 60-second timer runs out (higher health wins); a draw replays the round.

## Files

- `game/index.html` — page shell, canvas, HUD bar
- `game/src/main.js` — game loop, states, select screen, screenshot poses
- `game/src/fighters.js` — 4 fighter definitions, 3 stages, 6 moves each
- `game/src/combat.js` — state machine, hitboxes, damage, projectiles, rounds, Surge/Parry/Clash/Dizzy
- `game/src/ai.js` — CPU rival planner, 3 difficulties
- `game/src/feats.js` — 12 feats, unlock rules, toasts
- `game/src/render.js` — 3 stages, procedural fighters, HUD, screens
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — Web Audio synth effects and music
- `game/src/rng.js` — seeded RNG for deterministic screenshots

All art is drawn procedurally on canvas and all sound is synthesised with Web Audio — no external files, no network requests. Screenshot modes: `?shot=start|select|play|end&seed=1`.

<sub>Entered on [make.fun](https://make.fun/?ref=nc97zkkt&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
