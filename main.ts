// Saltglass Lantern hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file into the output folder and writes
// dossier.json with the vendored make.fun library. Outside the grader, set MAKEFUN_OUTPUT_DIR.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

// The repository root is the folder this file sits in; files are located from import.meta.url.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, as the kit documents them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one folder of the repository into the output folder; a missing folder is a hard error. */
function copyFolder(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`${name}/ is missing from the repository`);
  cpSync(from, join(outDir, name), { recursive: true });
}

/** The gate wants 3 or 4 images in screenshots/; say so early instead of failing in the dossier. */
function checkScreenshots(): void {
  const shots = readdirSync(join(repoRoot, 'screenshots')).filter((name) => !name.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ holds ${shots.length} files; the gate wants 3 or 4`);
  }
}

mkdirSync(outDir, { recursive: true });
copyFolder('game');
copyFolder('screenshots');
checkScreenshots();
writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
