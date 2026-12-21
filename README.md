# Nocturne for the Blind Piano Tuner

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/robiyal/best-escape-room-game-20261221-1600-entry/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/robiyal/best-escape-room-game-20261221-1600-entry/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

A complete, original one-room escape game for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600). A blind piano tuner is locked in his repair shop overnight; the eviction notice says the shop is **sealed at 06:00**. One room in a single frame, three locks that chain, every clue in plain sight, and sound you can see — vibrating strings, glowing notes, a tension needle — because he tunes by touch.

The chain: the **A440** tuning fork names the safe dial (**440**) → the safe holds a **brass key** and red **felt** → the key opens the **tool drawer** with the tuning hammer → tune the snapping red bass string to the metronome's mark (**72**) → the door keypad wakes: **88** keys, out by **06**.

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

- **Mouse** — click the tuning fork, score, metronome, dial wheels, drawer, strings, letter and keypad keys.
- **Keyboard** — `F` fork, `S` score, `M` metronome, arrow keys adjust string tension, digits type the keypad code, `H` hint (also offered after 45 idle seconds), `R` restart.
- Ten minutes to dawn; two endings — out before the seal, or sealed in.
- Synthesised WebAudio (fork, piano notes, metronome, locks) — no audio files, no network, no external assets.

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot, input, render loop.
- `game/src/room.js` — the room in five depth planes: moonlit window, shelves, the grand piano with raised lid, the blind tuner, the warm work lamp.
- `game/src/props.js` — the locks as physical things: dial safe, tool drawer, tension gauge, sealed door with keypad, eviction letter and dawn clock.
- `game/src/puzzles.js` — the three-lock chain logic and hotspots. `game/src/state.js` — inventory, objectives, hints, endings.
- `game/src/hud.js` — diegetic HUD: chalk lock plaque, caption ribbon, wooden inventory tray. `game/src/paint.js` — layered paint helpers (glow, grain, contact shadows). `game/src/audio.js` — synthesised sound. `game/src/shots.js` — deterministic screenshot states.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored kit library.

## License

MIT — see `LICENSE`.
