# saltglass-lantern

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/muhammadsepta10/Saltglass-Lantern/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/muhammadsepta10/Saltglass-Lantern/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Saltglass Lantern** is a roguelike deckbuilder in plain HTML, CSS and JavaScript. You are a
lantern keeper crossing a drowned archipelago toward the Undertow, the boss at the end of the
road. It runs offline: double-click `game/index.html` in desktop Chrome (no server, no network,
no libraries, all art drawn in SVG, all sound synthesized with WebAudio).

## How it plays

- **Deck, Hand, Discard and Energy** are always on screen. Energy is lantern oil: 3 per turn.
- **Enemies show their intent** (attack with a number, block, debuff, buff) before they act.
- **Tide** is the signature mechanic: a 0 to 5 gauge that rises by 1 every turn. Some cards get
  stronger at high tide (3 or more); **Ebb** cards lower the Tide to pay for a bonus.
- Statuses: **Brine** (damage over time), **Brittle** (take 50% more damage), **Ward** (block).
- 33 cards in three kinds (Strike, Guard, Rite), common, uncommon and rare, each with an upgrade.
- 7 normal enemies, 3 elites, a boss with three phases, 10 keepsakes, 8 bottle events.
- A 12-floor branching map with 3 to 4 paths: fights, elites, lighthouses (heal or upgrade),
  markets, bottles, treasure, then the boss. The seed is shown, and `?seed=7` replays a run.

Controls: click a card (plays on the selected target) or drag it onto an enemy; click End Turn.
Keyboard: `1`-`9` play a card, `Tab` or arrow keys change target, `E` end turn, `M` map, `Esc` pause.

## Run it

```sh
# open game/index.html in Chrome, or serve it:
npx --yes http-server game   # any static server works

# the hand-in program (Node 22): writes game/, screenshots/ and dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

# headless play-test of the rules, and of the real UI in Chrome
node tools/simulate.mjs 200
node tools/playtest.mjs 11 --strong
```

## Layout

```
game/index.html          one page, plain <script src> files sharing the SG namespace
game/js/rng.js           seeded random numbers
game/js/data/            cards, enemies, keepsakes, bottle events
game/js/combat.js        the combat rules (no DOM), stepped enemy turns, events for the UI
game/js/map.js           branching map generation
game/js/run.js           the run: deck, gold, rewards, shop, rest, events
game/js/ui/              art (SVG), card view, combat view, map view, screens, input, effects
game/js/audio.js         synthesized sound and mute toggle
game/js/flow.js          which screen comes next
game/js/shots.js         ?shot=combat|map|reward|shop|summary debug scenes (used for screenshots)
tools/                   simulate.mjs (rules play-test), playtest.mjs and shoot.mjs (real Chrome)
```

Screenshots in `screenshots/` are real renders of the game taken with `tools/shoot.mjs`, for
example `?shot=combat&seed=7`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
