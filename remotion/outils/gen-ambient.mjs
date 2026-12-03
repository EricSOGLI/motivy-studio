// Prépare les médias de la vidéo motion design dans moteur/public-motion/
// et synthétise une nappe musicale cinématique discrète (ambient-bed.wav).
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTEUR = path.resolve(__dirname, "..");
const ROOT = path.resolve(MOTEUR, "..");
const PUBLIC_DIR = path.join(MOTEUR, "public-motion");
const SONS_SRC = path.join(MOTEUR, "sons");
const SONS_DST = path.join(PUBLIC_DIR, "sons");
const VID_DIR = path.join(ROOT, "vid");

mkdirSync(SONS_DST, { recursive: true });

// 1. Copier la voix-off ElevenLabs
const mp3 = readdirSync(VID_DIR).find((f) => f.toLowerCase().endsWith(".mp3"));
if (!mp3) {
  console.error("Aucun fichier .mp3 trouvé dans vid/");
  process.exit(1);
}
copyFileSync(path.join(VID_DIR, mp3), path.join(PUBLIC_DIR, "voiceover.mp3"));
console.log(`Voix-off copiée : ${mp3}`);

// 2. Copier les bruitages
for (const f of readdirSync(SONS_SRC)) {
  if (f.endsWith(".wav") || f.endsWith(".mp3")) {
    copyFileSync(path.join(SONS_SRC, f), path.join(SONS_DST, f));
  }
}
console.log("Bruitages copiés.");

// 3. Synthétiser une nappe musicale ambiante propre (64.5s, 44100 Hz, stéréo 16-bit PCM)
const SR = 44100;
const DURATION = 64.5;
const SAMPLES = Math.floor(SR * DURATION);
const CHANNELS = 2;

// Accords en Hz
const chordsAct1 = [
  [55.0, 110.0, 130.81, 164.81, 246.94], // Am9 (tension moderne)
  [43.65, 110.0, 130.81, 174.61, 220.0], // Fmaj7
  [49.0, 98.0, 146.83, 196.0, 246.94],   // G6
  [41.2, 123.47, 164.81, 196.0, 246.94], // Em7
];

const chordsAct2 = [
  [65.41, 130.81, 164.81, 196.0, 293.66], // Cmaj9 (lumineux, ouverture)
  [49.0, 146.83, 196.0, 246.94, 293.66],  // Gsus/add9
  [55.0, 130.81, 164.81, 196.0, 246.94],  // Am9
  [43.65, 130.81, 164.81, 174.61, 261.63],// Fmaj7
];

const pcm = Buffer.alloc(SAMPLES * CHANNELS * 2);

// Pré-calculer des phases simples sans clic
const twoPi = Math.PI * 2;
const chordLen = 4.0; // changement d'accord toutes les 4s

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const isAct2 = t >= 32.0;
  const localT = isAct2 ? t - 32.0 : t;
  const chordSet = isAct2 ? chordsAct2 : chordsAct1;
  const chordIdx = Math.floor(localT / chordLen) % chordSet.length;
  const nextIdx = (chordIdx + 1) % chordSet.length;
  const posInChord = (localT % chordLen) / chordLen;

  // Crossfade doux entre accords (sur les derniers 18% de chaque mesure)
  const blend = posInChord > 0.82 ? (posInChord - 0.82) / 0.18 : 0;
  const smoothBlend = blend * blend * (3 - 2 * blend);

  const cur = chordSet[chordIdx];
  const nxt = chordSet[nextIdx];

  let left = 0;
  let right = 0;

  // Pad chaud (sinus + légère 2e harmonique douce, léger detune stéréo)
  for (let n = 0; n < cur.length; n++) {
    const f1 = cur[n];
    const f2 = nxt[n];
    const amp = n === 0 ? 0.34 : n === 1 ? 0.2 : 0.12;
    const detune = n === 0 ? 0 : (n % 2 === 0 ? 0.35 : -0.35);

    const w1L = Math.sin(twoPi * (f1 + detune) * t) + 0.12 * Math.sin(twoPi * f1 * 2 * t);
    const w1R = Math.sin(twoPi * (f1 - detune) * t) + 0.12 * Math.sin(twoPi * f1 * 2 * t);
    const w2L = Math.sin(twoPi * (f2 + detune) * t) + 0.12 * Math.sin(twoPi * f2 * 2 * t);
    const w2R = Math.sin(twoPi * (f2 - detune) * t) + 0.12 * Math.sin(twoPi * f2 * 2 * t);

    left += amp * (w1L * (1 - smoothBlend) + w2L * smoothBlend);
    right += amp * (w1R * (1 - smoothBlend) + w2R * smoothBlend);
  }

  // Pulsation sub-bass très subtile (100 BPM = 0.6s/beat)
  const beatPos = (t % 0.6) / 0.6;
  const pulseEnv = Math.exp(-beatPos * 7.5);
  const pulseFreq = isAct2 ? 65.41 : 55.0;
  const pulse = 0.22 * pulseEnv * Math.sin(twoPi * pulseFreq * t);

  // Shimmer délicat en Acte 2 (éclat positif)
  let shimmer = 0;
  if (isAct2) {
    const arpStep = Math.floor(localT / 0.3) % 4;
    const arpFreq = cur[1 + (arpStep % 4)] * 2;
    const arpPos = (localT % 0.3) / 0.3;
    const arpEnv = Math.exp(-arpPos * 5.5) * Math.min(1, (t - 32.0) / 1.5);
    shimmer = 0.065 * arpEnv * Math.sin(twoPi * arpFreq * t);
  }

  // Transition douce autour de 32.0s
  let actDip = 1.0;
  if (Math.abs(t - 32.0) < 0.35) {
    actDip = 0.55 + 0.45 * (Math.abs(t - 32.0) / 0.35);
  }

  // Fade in / fade out global
  const fadeIn = Math.min(1, t / 1.2);
  const fadeOut = Math.min(1, (DURATION - t) / 1.8);
  const master = 0.48 * actDip * fadeIn * fadeOut;

  const sL = Math.max(-1, Math.min(1, (left + pulse + shimmer) * master));
  const sR = Math.max(-1, Math.min(1, (right + pulse - shimmer * 0.8) * master));

  const offset = i * 4;
  pcm.writeInt16LE(Math.round(sL * 32767), offset);
  pcm.writeInt16LE(Math.round(sR * 32767), offset + 2);
}

// Header WAV RIFF
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(CHANNELS, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * CHANNELS * 2, 28);
header.writeUInt16LE(CHANNELS * 2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);

const outWav = path.join(PUBLIC_DIR, "ambient-bed.wav");
writeFileSync(outWav, Buffer.concat([header, pcm]));
console.log(`Nappe musicale générée : ${outWav}`);
