// main.ts — hands Lantern Cove in to the make.fun grader (Node 22, standard library only).
// It copies the playable static game and its screenshots into the output directory and
// writes dossier.json with the vendored, byte-for-byte make.fun library.
//
// The game: "Lantern Cove — A Storybook Spot-the-Difference".
//   Levels: 3 chapters — Sunset Harbour, Moonlit Market, Sky Garden (6, 6 and 7 differences).
//   How to play: click either picture where something differs; both sides gain a numbered
//   ring, the remaining counter falls and the score rises. Arrows move a crosshair,
//   Enter checks, H hints, R restarts. Misses cost 3 seconds and break the streak.
//   Every line of art is drawn with Canvas primitives; no network, assets or dependencies.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const GAME_TITLE = 'Lantern Cove — A Storybook Spot-the-Difference';
const LEVEL_NAMES = ['Sunset Harbour', 'Moonlit Market', 'Sky Garden'];
const DIFFERENCES_PER_LEVEL = [6, 6, 7];
const HOW_TO_PLAY = 'Click either picture where something differs; arrows move a crosshair, Enter checks, H hints, R restarts.';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader's own caps (the kit starter's gate settings).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    `${GAME_TITLE}: ${LEVEL_NAMES.length} levels (${LEVEL_NAMES.join(', ')}), ` +
    `${DIFFERENCES_PER_LEVEL.reduce((a, b) => a + b, 0)} differences total. ${HOW_TO_PLAY}`,
  );
  console.log(`dossier.json written: ${dossier.byteLength} bytes to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
