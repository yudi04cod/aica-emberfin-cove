[![Make the best fishing game](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/yudi04cod/aica-emberfin-cove/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/yudi04cod/aica-emberfin-cove/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# Emberfin Cove

A lantern-lit fishing day on a quiet cove. Cast into the reed shallows, the
kelp beds or the deep drop-off as the light turns from dawn to midday, dusk
and lantern night — each spot and hour favours different fish. Nibbles lie;
only the red **!** is a real bite. Hook it, then fight it in: hold to reel
while the line tension climbs, release through each surge, or the line sings
and snaps. Every catch is counted, weighed and written into the day's log,
and its coins buy a better rod, silk line, plum bait and a brighter lantern
at the tackle shop.

Ten original species swim the cove, from the nibbling Reedling and the
glowing Lanternfish to the dawn-rare Star Koi — and the occasional old boot.

## How to play

- **Hold Space / mouse** — charge the cast, release to throw (power picks the zone)
- **Tap Space / click** on the red **!** — hook the bite (striking a nibble spooks it)
- **Hold** to reel, **release** when the fish surges — watch the tension meter
- **1 / 2 / 3** or **←/→** — eye a fishing spot · **B** shop · **L** catch log
- **M** mute · **P** pause

A day lasts about four minutes; when the lanterns dim you get the day's
worth and start the next dawn with your gear and purse intact.

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or use the bundled one:

```
node serve.ts        # then open http://localhost:8080
```

All art is canvas shapes and gradients; all sound is synthesised with
WebAudio. Screenshot poses live at `?shot=fight|bite|caught|shop`.

## Hand it in

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/src/species.js` — the ten fish, zones, day phases, catch table
- `game/src/game.js` — state and rules: cast, bite, fight, shop, log
- `game/src/render.js` — sky, water, dock, angler, fish, HUD and panels
- `game/src/audio.js` — synthesised plops, reel clicks and evening pad
- `game/src/shots.js` — deterministic screenshot poses
- `game/src/main.js` — boot, keyboard/mouse input, frame loop

Referral code: 38m33ybw

MIT licensed; see `LICENSE`.
