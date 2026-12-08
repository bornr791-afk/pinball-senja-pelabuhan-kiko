// Pinball Senja — Pelabuhan Kiko: program penyerahan untuk make.fun
// (Node 22, hanya pustaka standar). Program ini menyalin game/ dan
// screenshots/ dari samping file ini ke /output, lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
//
// Cara memeriksa di mesin sendiri (di luar grader, /output diganti
// MAKEFUN_OUTPUT_DIR):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Lalu mainkan gamenya dengan: node serve.ts -> http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang dipakai penilai (lihat RULES.txt di kit): teks dossier,
// jumlah dan ukuran screenshot, serta ukuran pohon game/.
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
  const dossier = buildDossier(here, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier written: ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
