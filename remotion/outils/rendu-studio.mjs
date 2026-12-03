// Rendu dynamique d'un plan JSON Motion Design (Script -> Vidéo Sans Visage)
// Usage : node outils/rendu-studio.mjs --plan <plan.json> --out <sortie.mp4> [--apercu <dossier>]
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTEUR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(MOTEUR, "public-motion");

const argVal = (flag) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : null;
};

const planPath = argVal("--plan");
if (!planPath || !existsSync(planPath)) {
  console.error("Erreur : --plan <plan.json> requis.");
  process.exit(1);
}
const plan = JSON.parse(readFileSync(planPath, "utf-8"));
const outMp4 = argVal("--out") ? path.resolve(argVal("--out")) : path.join(MOTEUR, "sorties", "motion-studio.mp4");
const apercuDir = argVal("--apercu") ? path.resolve(argVal("--apercu")) : null;

const browserCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const browserExecutable = browserCandidates.find((p) => existsSync(p)) ?? null;

const serveUrl = await bundle({
  entryPoint: path.join(MOTEUR, "src", "motion", "index.ts"),
  publicDir: PUBLIC_DIR,
});

const composition = await selectComposition({
  serveUrl,
  id: "MotionStudio",
  inputProps: plan,
  browserExecutable,
});

if (apercuDir) {
  mkdirSync(apercuDir, { recursive: true });
  for (let i = 0; i < (plan.scenes ?? []).length; i++) {
    const sc = plan.scenes[i];
    const midS = sc.startS + (sc.endS - sc.startS) * 0.55;
    const frame = Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(midS * composition.fps)));
    const out = path.join(apercuDir, `${String(i + 1).padStart(2, "0")}-${sc.kind}.jpg`);
    await renderStill({
      serveUrl,
      composition,
      inputProps: plan,
      browserExecutable,
      frame,
      output: out,
      imageFormat: "jpeg",
      jpegQuality: 85,
      scale: 0.5,
    });
    console.log(`Aperçu : ${out}`);
  }
  if (!argVal("--out")) process.exit(0);
}

mkdirSync(path.dirname(outMp4), { recursive: true });
let lastPct = -1;
console.log(`Rendu Studio HD (${composition.width}x${composition.height}, ${composition.fps} fps, ${composition.durationInFrames} images)...`);
await renderMedia({
  serveUrl,
  composition,
  inputProps: plan,
  browserExecutable,
  codec: "h264",
  crf: 18,
  audioCodec: "aac",
  audioBitrate: "192k",
  outputLocation: outMp4,
  concurrency: 4,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 10) * 10;
    if (pct !== lastPct) {
      lastPct = pct;
      console.log(`  Progression : ${pct} %`);
    }
  },
});
console.log(`VIDÉO PRÊTE : ${outMp4}`);
