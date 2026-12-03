[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/adeqaila/makefun-best-racing-game-20261202-2000-slot2/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/adeqaila/makefun-best-racing-game-20261202-2000-slot2/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

# DUSTLINE 33 — Erg Chebbi Dunes Rally

A desert Dakar rally game. You are #33, an orange rally buggy, racing
three laps of the Erg Chebbi dunes against eight named rivals while a
sandstorm rolls in over the race — dust 30% → 78%, grip and visibility
falling as it rises. Pit at the 4,200 m bivouac: soft sand tyres + 20 L
fuel, 9.7 s. Come out last, hunt them down on the soft tyres, take the
lead at the final corner — AZUR-7 five metres behind you.

## The race

- **Track:** Erg Chebbi Dunes, 2.4 km, 9 corners, 3 laps = 7.2 km
- **Rivals:** 8, each named with a weakness and a counter — AZUR-7,
  KESTREL-4, TAMAR-9, FENNEC-5, ORYX-6, JERBOA-8, SIROCCO-2,
  HARMATTAN-12
- **Dust:** the unifying mechanic — grip and visibility fall as the
  storm rises; soft sand tyres are the answer, the pit is the price
- **Result (seed 1, deterministic):** P1, 8/8 overtakes, score 712,
  best lap 1:05.455 (lap 3), final time 3:32.78, AZUR-7 36 m behind,
  fuel 13% left

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and
open http://localhost:8080). Drive with ↑ ↓ ← → or WASD. The staged
moments are `?shot=cover|duel|pit|finish` (add `&photo=storm` for the
sandstorm set).

## Build

`node main.ts` (or `MAKEFUN_OUTPUT_DIR=out node main.ts`) copies
game/ and screenshots/ to /output and writes /output/dossier.json.
Screenshots: `node work/shoot-all.mjs` (5 candidates, 2 runs each,
md5-compared). Play-test: `node work/play-test.mjs`.

## Files

- `game/src/config.js` — the race constants
- `game/src/random.js` — seeded random (mulberry32)
- `game/src/race/track-erg-chebbi.js` — the 36 sectors of the dunes
- `game/src/race/dust-storm-grip-model.js` — dust, grip, visibility
- `game/src/race/rivals-named-with-a-counter.js` — the 8 rivals
- `game/src/race/race-progress-and-positions.js` — the deterministic sim
- `game/src/race/pit-tradeoff-soft-sand-vs-hard.js` — the pit decision
- `game/src/feel/keyboard-drive.js` — arrow keys / WASD driving
- `game/src/feel/camera-that-follows-the-dust.js` — shake + sand
- `game/src/render/render-desert-scene.js` — photo + HUD, sim numbers only
- `game/src/shots/director.js` — the four staged moments
- `game/src/main.js` — entry point: playable, or one staged shot
