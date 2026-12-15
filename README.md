# STEAMSPOT - a midnight warteg hunt: 8 scenes, 64 differences, magnifier, streaks, hints

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/CodingRangga22/midnight-warteg-spot-the-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/CodingRangga22/midnight-warteg-spot-the-difference/reward.svg)

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

A spot-the-difference hunt inside a midnight Indonesian warteg. Eight hand-drawn
vector scenes - Midnight Counter, Steam Kitchen, Coffee Corner, Fried Snack
Cart, Menu and Cashier, Dawn Takeaway, Satay Grill Corner, Rainy Night
Window - each hide 8 object-level changes, 64 in total. A big remaining counter, score and streak, a three-minute timer
per scene, three hints, a magnifier lens, wrong-click penalties, full
keyboard play, and intro, scene-win and final screens.

## Play

Serve the `game/` folder with any static server and open `index.html`:

```
python3 -m http.server 8931 --directory game
```

Then open http://localhost:8931/ in a desktop browser. No network requests,
no build step, no dependencies.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library.

## Layout

- `game/index.html` - page shell, HUD, panels, caption footer
- `game/style.css` - framed board, thin rings, HUD and overlay styling
- `game/src/art.js` - vector painters for every warteg object and backdrop
- `game/src/scenes.js` - the eight-scene catalogue and its 64 differences
- `game/src/game.js` - state, scoring, hints, magnifier, keyboard, screens
- `main.ts` - Node 22 hand-in entrypoint
- `screenshots/` - real browser renders of the game
