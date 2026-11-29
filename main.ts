// The grader runs this as `node /bot/main.ts` with /output writable and
// the repository read-only at /bot; outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output (and the repo root is this file's own directory).

import { buildDossier } from "./vendor/makefun-game.ts";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function emptyDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, name.name);
    const to = path.join(dest, name.name);
    if (name.isDirectory()) copyDir(from, to);
    else if (name.isFile()) fs.copyFileSync(from, to);
  }
}

emptyDir(outDir);
copyDir(path.join(repoRoot, "game"), path.join(outDir, "game"));
copyDir(path.join(repoRoot, "screenshots"), path.join(outDir, "screenshots"));

const dossier = await buildDossier(repoRoot, { text_max_bytes: 163840 });
fs.writeFileSync(path.join(outDir, "dossier.json"), dossier);
console.log(`wrote ${path.join(outDir, "dossier.json")} (${dossier.length} bytes)`);
