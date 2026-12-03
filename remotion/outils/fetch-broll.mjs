// Télécharge des clips vidéo B-roll libres de droits (Mixkit Free License)
// dans moteur/public-motion/broll/, valide via ffprobe, et génère brollManifest.ts.
import { spawnSync } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { finished } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTEUR = path.resolve(__dirname, "..");
const BROLL_DIR = path.join(MOTEUR, "public-motion", "broll");
const MANIFEST_PATH = path.join(MOTEUR, "src", "motion", "brollManifest.ts");
mkdirSync(BROLL_DIR, { recursive: true });
mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });

const TARGETS = [
  {
    key: "smartphone",
    urls: [
      "https://mixkit.co/free-stock-video/smartphone/",
      "https://mixkit.co/free-stock-video/technology/",
    ],
  },
  {
    key: "coding",
    urls: [
      "https://mixkit.co/free-stock-video/coding/",
      "https://mixkit.co/free-stock-video/typing/",
    ],
  },
  {
    key: "server",
    urls: [
      "https://mixkit.co/free-stock-video/server/",
      "https://mixkit.co/free-stock-video/technology/",
    ],
  },
  {
    key: "business",
    urls: [
      "https://mixkit.co/free-stock-video/business-tech/",
      "https://mixkit.co/free-stock-video/business/",
    ],
  },
  {
    key: "city-night",
    urls: [
      "https://mixkit.co/free-stock-video/city-night/",
      "https://mixkit.co/free-stock-video/city/",
    ],
  },
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

async function findMp4Urls(pageUrl) {
  const res = await fetch(pageUrl, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${pageUrl}`);
  const html = await res.text();
  const matches = html.match(/https:\/\/assets\.mixkit\.co\/videos\/[^"'\s\\<>]+\.mp4/g) ?? [];
  return [...new Set(matches)].filter((u) => !u.includes("thumb"));
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok || !res.body) throw new Error(`Download failed ${res.status} for ${url}`);
  const ws = createWriteStream(dest);
  await finished(Readable.fromWeb(res.body).pipe(ws));
}

function probeVideo(filePath) {
  if (!existsSync(filePath) || statSync(filePath).size <= 200_000) return { ok: false, duration: 0 };
  const r = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=codec_name,width,height:format=duration",
      "-of",
      "json",
      filePath,
    ],
    { encoding: "utf-8" },
  );
  if (r.status !== 0) return { ok: false, duration: 0 };
  try {
    const info = JSON.parse(r.stdout);
    const stream = info.streams?.[0];
    const duration = Number(info.format?.duration ?? 0);
    if (!stream?.codec_name || !Number.isFinite(duration) || duration <= 0.5) {
      return { ok: false, duration: 0 };
    }
    return { ok: true, duration, width: stream.width, height: stream.height, codec: stream.codec_name };
  } catch {
    return { ok: false, duration: 0 };
  }
}

const usedUrls = new Set();
const availability = {};
const framesMap = {};
const report = [];

for (const target of TARGETS) {
  const dest = path.join(BROLL_DIR, `${target.key}.mp4`);
  let existing = probeVideo(dest);
  if (existing.ok) {
    console.log(`[SKIP] ${target.key}.mp4 valide (${existing.duration.toFixed(1)}s, ${existing.width}x${existing.height})`);
    availability[target.key] = true;
    framesMap[target.key] = Math.max(30, Math.floor(existing.duration * 30) - 2);
    report.push({ key: target.key, ok: true, ...existing, cached: true });
    continue;
  }

  let downloaded = false;
  for (const pageUrl of target.urls) {
    try {
      const urls = await findMp4Urls(pageUrl);
      console.log(`[${target.key}] ${urls.length} MP4 trouvés sur ${pageUrl}`);
      const sorted = [
        ...urls.filter((u) => !usedUrls.has(u) && (u.includes("-large") || u.includes("720") || u.includes("1080"))),
        ...urls.filter((u) => !usedUrls.has(u) && u.includes("-medium")),
        ...urls.filter((u) => !usedUrls.has(u)),
      ];
      for (const pick of sorted.slice(0, 3)) {
        try {
          console.log(`  Téléchargement : ${pick}`);
          await downloadFile(pick, dest);
          const probe = probeVideo(dest);
          if (probe.ok) {
            usedUrls.add(pick);
            availability[target.key] = true;
            framesMap[target.key] = Math.max(30, Math.floor(probe.duration * 30) - 2);
            report.push({ key: target.key, ok: true, url: pick, ...probe });
            downloaded = true;
            break;
          }
          if (existsSync(dest)) rmSync(dest, { force: true });
        } catch (err) {
          console.warn(`  Échec sur ${pick}: ${err.message}`);
          if (existsSync(dest)) rmSync(dest, { force: true });
        }
      }
      if (downloaded) break;
    } catch (err) {
      console.warn(`[WARN] ${target.key} (${pageUrl}): ${err.message}`);
    }
  }

  if (!downloaded) {
    availability[target.key] = false;
    framesMap[target.key] = 150;
    report.push({ key: target.key, ok: false });
  }
}

const manifestContent = `// Généré automatiquement par outils/fetch-broll.mjs
export type BrollKey = "smartphone" | "coding" | "server" | "business" | "city-night";

export const BROLL_AVAILABLE: Record<BrollKey, boolean> = ${JSON.stringify(availability, null, 2)};

export const BROLL_FRAMES: Record<BrollKey, number> = ${JSON.stringify(framesMap, null, 2)};
`;

writeFileSync(MANIFEST_PATH, manifestContent);
console.log(`\nManifest écrit : ${MANIFEST_PATH}`);
console.log("Résumé B-roll :", JSON.stringify(report, null, 2));
