// Rendu de la vidéo Motion Design (aperçus clés ou MP4 final)
// Usage :
//   node outils/rendu-motion.mjs --apercu | --doc [--apercu] | --osint [--apercu] | --youtube [--apercu]
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTEUR = path.resolve(__dirname, "..");
const ROOT = path.resolve(MOTEUR, "..");
const PUBLIC_DIR = path.join(MOTEUR, "public-motion");

const isApercu = process.argv.includes("--apercu");
const isDoc = process.argv.includes("--doc");
const isOsint = process.argv.includes("--osint");
const isYoutube = process.argv.includes("--youtube");

const argVal = (flag) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : null;
};

const COMP_ID =
  argVal("--comp") ?? (isYoutube ? "MotionOsint16x9" : isOsint ? "MotionOsint" : isDoc ? "MotionDoc" : "MotionDesign");
const SORTIES_DIR = path.join(MOTEUR, "sorties");
mkdirSync(SORTIES_DIR, { recursive: true });
const OUT_MP4 = argVal("--out")
  ? path.resolve(argVal("--out"))
  : path.join(
      SORTIES_DIR,
      COMP_ID === "MotionOsint16x9"
        ? "motion-osint-16x9-60fps.mp4"
        : COMP_ID === "MotionOsint"
          ? "motion-osint-9x16.mp4"
          : COMP_ID === "MotionDoc"
            ? "motion-doc.mp4"
            : "motion-design.mp4",
    );
mkdirSync(path.dirname(OUT_MP4), { recursive: true });
const APERCU_FOLDER =
  COMP_ID === "MotionLiquid30"
    ? "apercu-liquid30"
    : COMP_ID === "MotionOcean30"
      ? "apercu-ocean30"
      : COMP_ID === "MotionEditorial"
        ? "apercu-editorial"
        : COMP_ID === "MotionOsint16x9"
          ? "apercu-youtube"
          : COMP_ID === "MotionOsint"
            ? "apercu-osint"
            : COMP_ID === "MotionDoc"
              ? "apercu-doc"
              : "apercu";

// Utiliser Chrome/Edge installé sur Windows pour éviter tout téléchargement Chromium
const browserCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const browserExecutable = browserCandidates.find((p) => existsSync(p)) ?? null;
console.log(`Navigateur de rendu : ${browserExecutable ?? "auto (Remotion)"}`);

console.log(`Bundling de la composition ${COMP_ID}...`);
const serveUrl = await bundle({
  entryPoint: path.join(MOTEUR, "src", "motion", "index.ts"),
  publicDir: PUBLIC_DIR,
});

const composition = await selectComposition({
  serveUrl,
  id: COMP_ID,
  browserExecutable,
});

if (isApercu) {
  const apercuDir = path.join(PUBLIC_DIR, APERCU_FOLDER);
  mkdirSync(apercuDir, { recursive: true });
  const keyMoments =
    COMP_ID === "MotionLiquid30"
      ? [
          { name: "01-chrono-3s", sec: 1.4 },
          { name: "02-browser-close-cursor", sec: 7.2 },
          { name: "03-liquid-glass-pill", sec: 10.3 },
          { name: "04-liquid-glass-3d-panel", sec: 13.1 },
          { name: "05-kpi-curve-glass", sec: 18.6 },
          { name: "06-tilted-card-30s", sec: 24.1 },
          { name: "07-figma-pill-finale", sec: 28.8 },
        ]
      : COMP_ID === "MotionOcean30"
      ? [
          { name: "01-space-hook", sec: 1.5 },
          { name: "02-whip-faux", sec: 3.1 },
          { name: "03-ocean-99", sec: 6.2 },
          { name: "04-3d-cable-map", sec: 11.8 },
          { name: "05-fiber-core", sec: 15.5 },
          { name: "06-cargo-anchor", sec: 18.8 },
          { name: "07-anchor-impact", sec: 20.6 },
          { name: "08-finale-ocean", sec: 25.5 },
        ]
      : COMP_ID === "MotionEditorial"
      ? [
          { name: "01-hook-typo", sec: 3.3 },
          { name: "02-hook-3-drapeaux", sec: 8.9 },
          { name: "03-singapour-1965", sec: 14.5 },
          { name: "04-singapour-courbe-90k", sec: 24.4 },
          { name: "05-estonie-jauge-99", sec: 33.5 },
          { name: "06-estonie-services", sec: 39.0 },
          { name: "07-rwanda-drones", sec: 47.6 },
          { name: "08-rwanda-comparaison", sec: 51.4 },
          { name: "09-finale-manifeste", sec: 62.6 },
        ]
      : isOsint || isYoutube
      ? [
          { name: "01-hook-dossier", sec: 0.9 },
          { name: "02-hook-censure", sec: 2.5 },
          { name: "03-orbital-laser", sec: 5.2 },
          { name: "04-gabon-newspapers", sec: 10.2 },
          { name: "05-obsidian-graph", sec: 17.6 },
          { name: "06-obsidian-blackout", sec: 20.4 },
          { name: "07-scanner-compare", sec: 29.0 },
          { name: "08-portfolio-live-3d", sec: 35.6 },
          { name: "09-pillars-scanner", sec: 43.5 },
          { name: "10-wireframe-quote", sec: 46.2 },
          { name: "11-authority-portfolio-terminal", sec: 51.6 },
          { name: "12-authority-01-02-03-cta", sec: 57.2 },
          { name: "13-cta-besoin", sec: 62.2 },
        ]
      : [
          { name: "01-hook-fb", sec: 0.9 },
          { name: "02-hook-suspendu", sec: 2.4 },
          { name: "03-gabon-map-press", sec: 7.4 },
          { name: "04-gabon-coupures", sec: 11.4 },
          { name: "05-imagine-growth", sec: 17.8 },
          { name: "06-imagine-crash", sec: 20.5 },
          { name: "07-evidence-board", sec: 30.6 },
          { name: "08-emerald-ecosystem", sec: 36.6 },
          { name: "09-five-pillars", sec: 43.6 },
          { name: "10-manifesto-letterbox", sec: 46.6 },
          { name: "11-director-lowerthird", sec: 55.8 },
          { name: "12-cta-besoin", sec: 62.2 },
        ];

  for (const m of keyMoments) {
    const out = path.join(apercuDir, `${m.name}.jpg`);
    await renderStill({
      serveUrl,
      composition,
      browserExecutable,
      frame: Math.round(m.sec * composition.fps),
      output: out,
      imageFormat: "jpeg",
      jpegQuality: 85,
      scale: 0.5,
    });
    console.log(`Aperçu rendu : ${out}`);
  }
  console.log("APERÇUS PRÊTS !");
  process.exit(0);
}

const t0 = Date.now();
let lastPct = -1;
console.log(`Rendu MP4 HD (${composition.width}x${composition.height}, ${composition.fps} fps, ${composition.durationInFrames} images) -> ${OUT_MP4}...`);
await renderMedia({
  serveUrl,
  composition,
  browserExecutable,
  codec: "h264",
  crf: 18,
  audioCodec: "aac",
  audioBitrate: "192k",
  outputLocation: OUT_MP4,
  concurrency: isYoutube ? 6 : 4,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 10) * 10;
    if (pct !== lastPct) {
      lastPct = pct;
      console.log(`  Progression : ${pct} %`);
    }
  },
});

console.log(`\nVIDÉO PRÊTE en ${Math.round((Date.now() - t0) / 1000)}s : ${OUT_MP4}`);
