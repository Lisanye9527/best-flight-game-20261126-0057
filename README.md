# Sky Circuit — a canvas flight game

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/Lisanye9527/best-flight-game-20261126-0057/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/Lisanye9527/best-flight-game-20261126-0057/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

Bounty: https://make.fun/bounty/best-flight-game-20261126-0057

**Sky Circuit** is an original chase-view flight game built for the make.fun
best-flight-game-20261126-0057 bounty. You fly a small red prop plane down a
green valley — patchwork fields, a winding river, a road, a town and tree
lines drawn entirely on canvas — threading twelve gold rings for points,
watching altitude, speed and heading instruments, then slowing down and
descending to land on the runway at the end of the course. Graze the valley
floor too early and the flight ends in a crash; nail the approach and you
earn a landing bonus and a pilot grade.

## Controls

- **Arrows / WASD** — pitch (climb / descend) and roll (bank left / right)
- **Shift / E** — throttle up · **Q / Ctrl** — throttle down
- **Mouse drag** — steer by pointer
- **Space / click** — take off, restart · **P** — pause

## Run it locally

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step and no
network: the game is plain static files under `game/` (ES modules with
relative imports only).

Deterministic screenshot scenes (used for the images in `screenshots/`):
`?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=play2&seed=1`,
`?shot=end&seed=1` — see `shots.json`.

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`).
