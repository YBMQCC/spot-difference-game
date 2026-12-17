# Lantern Cove — A Storybook Spot-the-Difference

[![Bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/YBMQCC/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/YBMQCC/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A hand-drawn spot-the-difference game in three illustrated chapters. Two near-identical storybook pictures sit side by side; find every change before the lanterns burn down. Everything — scenes, markers, typography and sound — is drawn or synthesised in code. No assets, no libraries, no network requests.

[Play the bounty on make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts`). Click either picture where you spot a difference — both pictures get a numbered marker and the "still hidden" counter drops. Wrong guesses cost 3 seconds and break your streak. Find them all to clear the chapter.

Keyboard: arrow keys move a crosshair, `Enter`/`Space` checks, `H` uses a hint, `R` restarts the chapter.

## Features

- Three original chapters — **Sunset Harbour** (6 differences), **Moonlit Market** (6) and **Sky Garden** (7) — each a layered Canvas illustration with its own palette.
- Both panels receive a numbered ring on every find; a live counter shows what remains.
- Countdown timer, time bonus, score, streak multiplier (quick finds build a combo), mistake counter and a small synthesized chime on each find.
- Limited hints pulse one unfound difference on both pictures.
- Level-complete and final-results screens with next, retry, restart and play-again controls.
- Fully keyboard playable; mouse/touch clickable on either panel.
- Self-contained: a single static `game/` folder, ES modules only, no dependencies and no network.

## Files

- `game/index.html` — page, HUD, overlay screens and styling.
- `game/src/scenes.js` — the three illustrated scenes and reusable Canvas drawing primitives.
- `game/src/levels.js` — level data, difference positions and fair hit radii.
- `game/src/game.js` — game state, input, timer, scoring, sound and marker rendering.
- `game/src/main.js` — browser bootstrap.
- `main.ts` — Node 22 entry point that writes `out/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the official kit library, copied unchanged.
- `screenshots/` — real browser renders of the game.

## License

MIT — see [LICENSE](LICENSE).
