// Synthétise une bande-son documentaire cinéma (Vox / Johnny Harris / Netflix style)
// + un pack complet de 10 bruitages documentaires organiques dans public-motion/sfx/.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public-motion");
const SFX_DIR = path.join(PUBLIC_DIR, "sfx");
mkdirSync(SFX_DIR, { recursive: true });

const SR = 44100;
const twoPi = Math.PI * 2;

function writeWavStereo(filePath, leftArr, rightArr) {
  const n = leftArr.length;
  const pcm = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, leftArr[i]));
    const r = Math.max(-1, Math.min(1, rightArr[i]));
    pcm.writeInt16LE(Math.round(l * 32767), i * 4);
    pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  writeFileSync(filePath, Buffer.concat([h, pcm]));
}

let seed = 1337;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

/* ============================================================================
 * 1. BANDE-SON DOCUMENTAIRE CINÉMA (64.5s)
 * ============================================================================ */
{
  const DUR = 64.5;
  const N = Math.floor(SR * DUR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);

  const tensionChords = [
    [55.0, 110.0, 130.81, 164.81, 246.94], // Am9
    [49.0, 98.0, 146.83, 196.0, 246.94],   // G6
    [43.65, 87.31, 130.81, 174.61, 220.0], // Fmaj7
    [41.2, 82.41, 123.47, 164.81, 196.0],  // Em7
  ];

  const inspiringChords = [
    [65.41, 130.81, 164.81, 196.0, 293.66, 329.63], // Cmaj9
    [49.0, 146.83, 196.0, 246.94, 293.66, 392.0],   // G6/9
    [55.0, 130.81, 164.81, 196.0, 246.94, 329.63],  // Am9
    [43.65, 130.81, 164.81, 174.61, 261.63, 329.63],// Fmaj9
  ];

  let lpNoiseL = 0;
  let lpNoiseR = 0;

  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const isAct2 = t >= 32.0;
    const isCrashVoid = t >= 19.15 && t < 21.75;
    const isManifesto = t >= 44.35 && t < 47.65;

    // 1. Texture vinyle 35mm subtile
    const rawN = rand();
    lpNoiseL = lpNoiseL * 0.92 + rawN * 0.08;
    lpNoiseR = lpNoiseR * 0.92 + rand() * 0.08;
    const crackle = Math.abs(rawN) > 0.9992 ? rawN * 0.16 : 0;

    let sL = lpNoiseL * 0.025 + crackle;
    let sR = lpNoiseR * 0.025 + crackle;

    // 2. Nappe & cordes graves
    const chords = isAct2 ? inspiringChords : tensionChords;
    const chordLen = 4.0;
    const localT = isAct2 ? t - 32.0 : t;
    const cIdx = Math.floor(localT / chordLen) % chords.length;
    const nIdx = (cIdx + 1) % chords.length;
    const frac = (localT % chordLen) / chordLen;
    const blend = frac > 0.85 ? (frac - 0.85) / 0.15 : 0;
    const sb = blend * blend * (3 - 2 * blend);
    const cur = chords[cIdx];
    const nxt = chords[nIdx];

    const padLevel = isCrashVoid ? 0.25 : isManifesto ? 0.72 : 0.62;
    for (let k = 0; k < cur.length; k++) {
      const f = cur[k] * (1 - sb) + nxt[k] * sb;
      const amp = (k === 0 ? 0.34 : k === 1 ? 0.2 : 0.1) * padLevel;
      const det = k === 0 ? 0 : k % 2 === 0 ? 0.45 : -0.45;
      const waveL =
        Math.sin(twoPi * (f + det) * t) +
        0.18 * Math.sin(twoPi * f * 2 * t) +
        0.05 * Math.sin(twoPi * f * 3 * t);
      const waveR =
        Math.sin(twoPi * (f - det) * t) +
        0.18 * Math.sin(twoPi * f * 2 * t) +
        0.05 * Math.sin(twoPi * f * 3 * t);
      sL += amp * waveL;
      sR += amp * waveR;
    }

    // 3. Tic-tac d'enquête documentaire (120 BPM) + pulsation basse grave
    if ((t >= 4.5 && t < 19.15) || (t >= 21.8 && t < 31.9)) {
      const tickPeriod = 0.5;
      const tickStep = Math.floor(t / tickPeriod);
      const tickPos = t % tickPeriod;
      if (tickPos < 0.03) {
        const env = Math.exp(-tickPos * 220);
        const freq = tickStep % 2 === 0 ? 1850 : 1420;
        const tick = env * (0.5 * Math.sin(twoPi * freq * tickPos) + 0.5 * rand()) * 0.22;
        const pan = tickStep % 2 === 0 ? 0.65 : 0.35;
        sL += tick * pan;
        sR += tick * (1 - pan);
      }
      const pulsePos = t % 1.0;
      if (pulsePos < 0.25) {
        const pEnv = Math.exp(-pulsePos * 14);
        const bassF = cur[0];
        const pSig = pEnv * Math.sin(twoPi * bassF * pulsePos) * 0.28;
        sL += pSig;
        sR += pSig;
      }
    }

    // 4. Arpège progressif (13.3s - 19.12s)
    if (t >= 13.3 && t < 19.12) {
      const stepDur = 0.25;
      const step = Math.floor((t - 13.3) / stepDur);
      const pos = (t - 13.3) % stepDur;
      const noteFreq = cur[1 + (step % 4)] * 2;
      const buildGain = Math.min(1, (t - 13.3) / 4.5) * 0.16;
      const env = Math.exp(-pos * 12);
      const bell = env * Math.sin(twoPi * noteFreq * pos) * buildGain;
      sL += bell * 0.8;
      sR += bell * 1.1;
    }

    // 5. Bascule Acte 2 : Rhodes chaleureux + beat organique moderne (~110 BPM)
    if ((t >= 32.2 && t < 44.3) || (t >= 47.65 && t < 63.2)) {
      const beatLen = 0.545;
      const bIdx = Math.floor((t - 32.0) / beatLen);
      const bPos = (t - 32.0) % beatLen;

      if ((bIdx % 4 === 0 || bIdx % 4 === 2) && bPos < 0.18) {
        const kFreq = 46 + 85 * Math.exp(-bPos * 42);
        const kEnv = Math.exp(-bPos * 18);
        const kick = kEnv * Math.sin(twoPi * kFreq * bPos) * 0.36;
        sL += kick;
        sR += kick;
      }

      if ((bIdx % 4 === 1 || bIdx % 4 === 3) && bPos < 0.1) {
        const snEnv = Math.exp(-bPos * 42);
        const sn = snEnv * (rand() * 0.65 + Math.sin(twoPi * 210 * bPos) * 0.35) * 0.14;
        sL += sn;
        sR += sn;
      }

      const hatPos = (t - 32.0) % (beatLen / 2);
      if (hatPos < 0.03) {
        const hEnv = Math.exp(-hatPos * 160);
        const hat = hEnv * rand() * 0.055;
        sL += hat * 0.85;
        sR += hat * 1.15;
      }

      const arpPos = (t - 32.0) % (beatLen / 2);
      const arpIdx = Math.floor((t - 32.0) / (beatLen / 2));
      const rhFreq = cur[2 + (arpIdx % 4)] * 2;
      const rhEnv = Math.exp(-arpPos * 9.5);
      const rh = rhEnv * (Math.sin(twoPi * rhFreq * arpPos) + 0.15 * Math.sin(twoPi * rhFreq * 2 * arpPos)) * 0.085;
      sL += rh * (arpIdx % 2 === 0 ? 1.1 : 0.7);
      sR += rh * (arpIdx % 2 === 0 ? 0.7 : 1.1);
    }

    // 6. Grondement sub-bass sur la panne (19.15s - 21.75s)
    if (isCrashVoid) {
      const sub = Math.sin(twoPi * 42 * t) * 0.28 * Math.exp(-(t - 19.15) * 0.6);
      sL += sub;
      sR += sub;
    }

    const fadeIn = Math.min(1, t / 0.8);
    const fadeOut = Math.min(1, (DUR - t) / 2.2);
    const master = 0.56 * fadeIn * fadeOut;

    L[i] = Math.tanh(sL * master);
    R[i] = Math.tanh(sR * master);
  }

  writeWavStereo(path.join(PUBLIC_DIR, "doc-score.wav"), L, R);
  console.log("Bande-son documentaire générée : doc-score.wav");
}

/* ============================================================================
 * 2. PACK DE 10 BRUITAGES DOCUMENTAIRES (moteur/public-motion/sfx/)
 * ============================================================================ */
function makeSfx(name, durSec, fn) {
  const N = Math.floor(SR * durSec);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  fn(L, R, N);
  writeWavStereo(path.join(SFX_DIR, `${name}.wav`), L, R);
}

makeSfx("radio-tune", 0.55, (L, R, N) => {
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.sin((t / 0.55) * Math.PI) ** 1.4;
    const sweep = Math.sin(twoPi * (900 + t * 2400) * t) * 0.18;
    const n = rand();
    lp = lp * 0.45 + n * 0.55;
    const band = (n - lp) * 0.65;
    L[i] = (band + sweep) * env * 0.6;
    R[i] = (band * 0.9 - sweep * 0.7) * env * 0.6;
  }
});

makeSfx("tv-glitch", 0.42, (L, R, N) => {
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 6.5);
    const gate = Math.floor(t * 48) % 3 === 0 ? 1 : 0.25;
    const buzz = Math.sign(Math.sin(twoPi * 118 * t)) * 0.35;
    const staticNoise = rand() * 0.7;
    const sig = (buzz + staticNoise) * gate * env * 0.75;
    L[i] = sig;
    R[i] = sig * (gate > 0.5 ? 0.8 : 1.0);
  }
});

makeSfx("camera-shutter", 0.22, (L, R, N) => {
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const click1 = t < 0.03 ? Math.exp(-t * 190) * (rand() * 0.8 + Math.sin(twoPi * 2600 * t) * 0.3) : 0;
    const click2 =
      t >= 0.055 && t < 0.11
        ? Math.exp(-(t - 0.055) * 140) * (rand() * 0.75 + Math.sin(twoPi * 1900 * t) * 0.25)
        : 0;
    L[i] = (click1 + click2) * 0.85;
    R[i] = (click1 * 0.92 + click2 * 1.0) * 0.85;
  }
});

makeSfx("highlighter", 0.48, (L, R, N) => {
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.sin((t / 0.48) * Math.PI) ** 0.7;
    const n = rand();
    lp1 = lp1 * 0.72 + n * 0.28;
    lp2 = lp2 * 0.92 + lp1 * 0.08;
    const mid = (lp1 - lp2) * 2.2;
    const pan = t / 0.48;
    L[i] = mid * env * (1 - pan * 0.5) * 0.7;
    R[i] = mid * env * (0.5 + pan * 0.5) * 0.7;
  }
});

makeSfx("paper-rip", 0.36, (L, R, N) => {
  let prev = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.sin((t / 0.36) * Math.PI) * (0.7 + 0.3 * Math.sin(twoPi * 38 * t));
    const n = rand();
    const hp = n - prev * 0.7;
    prev = n;
    L[i] = hp * env * 0.6;
    R[i] = hp * env * 0.55;
  }
});

makeSfx("power-down", 1.15, (L, R, N) => {
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const freq = 420 * Math.exp(-t * 3.8) + 32;
    phase += (twoPi * freq) / SR;
    const env = Math.exp(-t * 2.6);
    const drop = Math.sin(phase) * 0.65 * env;
    const subHit = Math.sin(twoPi * (68 * Math.exp(-t * 4) + 34) * t) * Math.exp(-t * 3.2) * 0.7;
    const crack = t < 0.14 ? rand() * Math.exp(-t * 28) * 0.45 : 0;
    L[i] = Math.tanh(drop + subHit + crack);
    R[i] = Math.tanh(drop * 0.95 + subHit + crack * 0.9);
  }
});

makeSfx("cinema-braam", 1.35, (L, R, N) => {
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.025);
    const decay = Math.exp(-t * 2.4);
    const f = 55;
    const brass =
      Math.sin(twoPi * f * t) * 0.65 +
      Math.sin(twoPi * f * 2 * t) * 0.35 +
      Math.sin(twoPi * (f * 3 + 0.8) * t) * 0.18 +
      Math.sin(twoPi * (f * 4 - 0.6) * t) * 0.1;
    const sub = Math.sin(twoPi * 36 * t) * 0.5;
    const sig = Math.tanh((brass + sub) * 1.4) * attack * decay * 0.82;
    L[i] = sig;
    R[i] = sig;
  }
});

makeSfx("riser-cinema", 1.8, (L, R, N) => {
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const p = t / 1.8;
    const env = p ** 2.4 * (p > 0.96 ? (1 - p) / 0.04 : 1);
    const n = rand();
    const cut = 0.97 - p * 0.65;
    lp = lp * cut + n * (1 - cut);
    const f = 110 + p * p * 780;
    phase += (twoPi * f) / SR;
    const tone = Math.sin(phase) * 0.3;
    L[i] = (lp * 0.75 + tone) * env * 0.75;
    R[i] = (lp * 0.7 + tone * 0.95) * env * 0.75;
  }
});

makeSfx("whoosh-film", 0.45, (L, R, N) => {
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const p = t / 0.45;
    const env = Math.sin(p * Math.PI) ** 1.6;
    const n = rand();
    lp = lp * 0.84 + n * 0.16;
    const sub = Math.sin(twoPi * (140 - p * 85) * t) * 0.35;
    L[i] = (lp * 1.3 + sub) * env * 0.75 * (1.15 - p * 0.3);
    R[i] = (lp * 1.3 + sub) * env * 0.75 * (0.85 + p * 0.3);
  }
});

makeSfx("teletype", 0.6, (L, R, N) => {
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const step = t % 0.055;
    const env = step < 0.015 ? Math.exp(-step * 280) : 0;
    const sig = env * (Math.sin(twoPi * 2400 * step) * 0.4 + rand() * 0.6) * 0.45 * (1 - t / 0.65);
    L[i] = sig;
    R[i] = sig * 0.9;
  }
});

console.log("Pack de 10 bruitages documentaires généré dans public-motion/sfx/ !");
