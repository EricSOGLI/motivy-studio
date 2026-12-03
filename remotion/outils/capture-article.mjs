// Capture propre d'une page web / article de journal dans 3-assets/images/<nom>.png
// Usage : node outils/capture-article.mjs "https://..." --nom article-italie
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ASSETS, args, detecterNavigateur, slug } from "./lib.mjs";

const { pos, opts } = args(process.argv.slice(2));
const url = pos[0];
if (!url || !/^https?:\/\//i.test(url)) {
  console.error('Usage : node outils/capture-article.mjs "https://exemple.com/article" [--nom mon-article]');
  process.exit(1);
}

const nom = typeof opts.nom === "string" ? slug(opts.nom) : slug(new URL(url).hostname + "-" + Date.now());
const outDir = path.join(ASSETS, "images");
mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${nom}.png`);

const chrome = detecterNavigateur();
if (!chrome) {
  console.error("Chrome ou Edge introuvable pour la capture web.");
  process.exit(1);
}

const r = spawnSync(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1280,720",
    `--screenshot=${outFile}`,
    url,
  ],
  { encoding: "utf-8", timeout: 45000 },
);

if (r.status !== 0 || !existsSync(outFile)) {
  console.error("Capture échouée :", r.stderr || r.stdout);
  process.exit(1);
}

console.log(`CAPTURE PRÊTE : images/${nom}.png (${outFile})`);
