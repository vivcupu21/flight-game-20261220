# Kelimutu Kite Courier

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/vivcupu21/flight-game-20261220/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/vivcupu21/flight-game-20261220/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github)

A complete flight game in the browser: fly the courier kite over three
volcano crater lakes — turquoise, rust and jade — thread the orange courier
rings, watch fuel, hull and the stall, and bring her home to runway 09.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step, no dependencies.

- **1 / 2 / 3** choose a sortie, **Enter** or click to fly
- **Arrow keys / WASD** or **mouse** steer (bank and pitch)
- **Shift / Ctrl** throttle up / down
- **C** chase ⇄ cockpit camera, **G** gear, **F** flaps
- **P** pause, **R** restart, **M** mute

Sorties: Ring Run (8 rings), Lake Parcel (5 rings, less fuel, more wind),
Dusk Landing (4 rings, then a gentle gear-down landing on runway 09 heading).

## Structure

- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  folder and writes `dossier.json` via `vendor/makefun-game.ts`
- `game/src/config.js` — constants, missions, screenshot setups
- `game/src/flight.js` — physics: energy, stall, fuel, damage, scoring
- `game/src/world.js` — sky, volcanoes, crater lakes, fields, runway, rings
- `game/src/aircraft.js` — the kite, cockpit and lit instruments
- `game/src/hud.js` — heading/speed/altitude tapes, minimap, menus
- `game/src/input.js`, `game/src/audio.js` — controls; synthesised sound

Screenshots in `screenshots/` are real renders of the game
(`?shot=cover|cockpit|landing|complete`).

MIT licensed — see `LICENSE`.
