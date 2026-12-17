# RECEIPT — Lantern Cove

Built from scratch in `D:\makefun\spot-difference-wb\`. No files from `D:\makefun\spot-difference\` were opened, read, copied or reused. No logins, submissions, wallets or payments were touched.

## What was built

**Lantern Cove — A Storybook Spot-the-Difference** is a complete offline browser game with three hand-drawn Canvas chapters:

1. **Sunset Harbour** — 6 differences, 100 s
2. **Moonlit Market** — 6 differences, 110 s
3. **Sky Garden** — 7 differences, 120 s

Features: two side-by-side near-identical panels; click either one and both receive a numbered marker ring; live "still hidden" counter; score and streak bonus for quick finds; 3-second penalty and shake on a wrong click; countdown timer and time bonus; limited pulsing hints; level-complete and final-results screens; restart / next / play-again controls; arrow-key crosshair plus Enter/Space/H/R keys; code-drawn art and tiny synthesized WebAudio chimes. No external assets, libraries, fonts or network requests.

## File list (bytes)

| File | Bytes |
|---|---:|
| `.makefun/owner.json` | 15 |
| `LICENSE` | 1,082 |
| `README.md` | 2,797 |
| `game/index.html` | 15,771 |
| `game/src/game.js` | 15,202 |
| `game/src/levels.js` | 2,012 |
| `game/src/main.js` | 188 |
| `game/src/scenes.js` | 17,339 |
| `main.ts` | 2,642 |
| `vendor/makefun-game.ts` | 56,282 |
| `screenshots/1-harbour-playing.png` | 166,609 |
| `screenshots/2-market-playing.png` | 165,148 |
| `screenshots/3-level-complete.png` | 230,514 |
| `screenshots/4-final-results.png` | 232,947 |
| `out/dossier.json` | 1,114,001 |

`qa/capture.mjs` and `qa/verify.mjs` are the dependency-free Chrome DevTools Protocol test scripts used below; they are not part of the game.

## Screenshots

All four are real PNG renders of the running game in headless Chrome, 768×480 (long side ≤ 1280, short side ≥ 480, each < 256 KiB):

- `screenshots/1-harbour-playing.png` — cover: Chapter 1 mid-play, 3 markers placed on both panels, **3 still hidden**, score 375, 3× streak. Unfound extra window,-corner sail and lamp differences are visible.
- `screenshots/2-market-playing.png` — Chapter 2 with 4 markers, **2 still hidden**, score 550, 4× streak; crescent/full moon, missing lantern, different awning and the appearing cat are visible.
- `screenshots/3-level-complete.png` — chapter-cleared screen with found / time / bonus / level score / total score.
- `screenshots/4-final-results.png` — final results: 4785 score, 19 differences, 100% accuracy.

## Test results (raw output)

JavaScript syntax (Node 26, ES-module parse):

```
--- game/src/game.js
OK
--- game/src/levels.js
OK
--- game/src/main.js
OK
--- game/src/scenes.js
OK
```

Browser play-test with real CDP mouse clicks (`node qa/capture.mjs`):

```
static server on 18765
chrome target ws://127.0.0.1:19333/devtools/page/B7BDC6D4FDA28E6876E851B3BD91A1EE
REQ /index.html -> d:\makefun\spot-difference-wb\game\index.html true
REQ /src/main.js -> d:\makefun\spot-difference-wb\game\src\main.js true
REQ /src/game.js -> d:\makefun\spot-difference-wb\game\src\game.js true
REQ /src/levels.js -> d:\makefun\spot-difference-wb\game\src\levels.js true
REQ /src/scenes.js -> d:\makefun\spot-difference-wb\game\src\scenes.js true
LOCATION http://127.0.0.1:18765/index.html
game ready: READY
shot1 state {"level":0,"found":3,"remaining":"3","score":375}
screenshot 1-harbour-playing.png 166609 bytes
shot2 state {"level":1,"found":4,"remaining":"2"}
screenshot 2-market-playing.png 165148 bytes
screenshot 3-level-complete.png 230514 bytes
final state {"state":"final","score":"4785","accuracy":"100%"}
screenshot 4-final-results.png 232947 bytes
CONSOLE_ERRORS []
DONE
```

Interaction checks (`node qa/verify.mjs`):

```
PASS game starts and level 1 active
PASS arrow keys move crosshair :: {"before":{"x":300,"y":220},"after":{"x":311,"y":231}}
PASS wrong click adds mistake
PASS wrong click costs ~3s :: 3.00s
PASS H uses a hint
PASS correct click finds difference
PASS R restarts level
PASS countdown timer runs :: 99.99 -> 99.39
SUMMARY 8/8
```

Grader entry point (`MAKEFUN_OUTPUT_DIR=out node main.ts`):

```
Lantern Cove — A Storybook Spot-the-Difference: 3 levels (Sunset Harbour, Moonlit Market, Sky Garden), 19 differences total. Click either picture where something differs; arrows move a crosshair, Enter checks, H hints, R restarts.
dossier.json written: 1114001 bytes to out
EXIT=0
```

Second identical run to a different output directory, dossier hashes:

```
5d2e50201644f9b2ed0dc2390354965b51051f512122c35f59b943212f4f0d81 *out/dossier.json
5d2e50201644f9b2ed0dc2390354965b51051f512122c35f59b943212f4f0d81 *out2/dossier.json
DOSSIER_BYTE_IDENTICAL=YES
```

Vendor file vs the official kit copy (must be byte for byte):

```
dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129 *vendor/makefun-game.ts
dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129 *kit/.../starter/vendor/makefun-game.ts
```

Kit download: `https://make.fun/c/best-spot-the-difference-game-20261216-0400/kit` fetched successfully (9,122,227 bytes gzip), extracted, and the vendor file copied unchanged. The extracted kit was removed after verification. `make.fun/skill.md` and the competition requirements were read; the README uses the three live badge URLs with slug `best-spot-the-difference-game-20261216-0400` and repo `YBMQCC/spot-difference-game`.

## Known issues

- **`.makefun/owner.json` has an empty wallet value.** The prompt's source file `D:\makefun\pumpfun-bot\bot\.makefun\owner.json` does not exist on this machine (the `bot/.makefun` directory is absent), so no wallet address could be copied. The file uses the documented `{"wallet": "..."}` format; fill in a wallet on the account before submitting if the GitHub owner is not the account's linked login. This is the only deliverable that is not complete.
- Screenshots were captured at 768×480 because the gate caps each image at 256 KiB; at 1280×800 the overlay renders exceeded that cap.
- Local testing used Node 26.15.0 (the bounty requires ≥ 22.18). `main.ts` uses only erasable TypeScript syntax supported by Node 22's type stripping.
- Audio is synthesized with WebAudio and only starts after a user gesture; it is decorative and not required for play.
- Nothing was submitted: no repository was created, no login, signature, wallet or payment was performed.
