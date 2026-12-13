// Emberfin Cove — entry program (Node 22+, standard library only).
//
// The game is the static site under game/: a canvas fishing game that runs
// offline in a desktop browser from its own files. This program hands the
// entry in: it copies game/ and screenshots/ from beside this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere)
// and writes dossier.json there with the vendored make.fun library, copied
// from the kit unchanged.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Hand it in locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text 160 KiB, screenshots four images of at
// most 256 KiB each, game/ 993 entries / 48 MiB, paths 1000 bytes. Only
// text_max_bytes shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse anyway.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const source = join(here, name);
  if (!existsSync(source)) {
    throw new Error(`${name}/ is missing beside main.ts`);
  }
  cpSync(source, join(outputDir, name), { recursive: true });
}

// Preflight the two things a hand-in most often gets wrong, so a local run
// names the problem in plain words before the dossier builder has to.
function preflight(): void {
  if (!existsSync(join(here, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing — the page a browser opens must sit at game/\'s root');
  }
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((name) => !name.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ holds ${shots.length} image(s); the entry needs 3 or 4`);
  }
  const badShot = shots.find((name) => !/\.(png|jpe?g)$/i.test(name));
  if (badShot) {
    throw new Error(`screenshots/${badShot} is not a PNG or JPEG; the scorer holds only images there`);
  }
  if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) {
    throw new Error('vendor/makefun-game.ts is missing — copy it from the kit unchanged');
  }
}

preflight();
mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(outputDir, 'screenshots')).length;
  console.log(`Emberfin Cove handed in: game/, ${shotCount} screenshots, dossier.json (${dossier.length} bytes) -> ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`buildDossier refused this entry: ${err.message}`);
    console.error('Check game/ and screenshots/ against the caps in main.ts, then run again.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
