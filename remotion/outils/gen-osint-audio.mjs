// Synthétise la bande-son style OSINT (guitare/synthé pincé mystère + vrai silence de tension + bascule studio)
// + 6 bruitages signature dans public-motion/sfx-osint/.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public-motion");
const SFX_DIR = path.join(PUBLIC_DIR, "sfx-osint");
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

let seed = 4242;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

/* ============================================================================
 * 1. BANDE-SON OSINT MYSTÈRE -> STUDIO MODERNE (64.5s)
 * ============================================================================ */
{
  const DUR = 64.5;
  const N = Math.floor(SR * DUR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);

  // Act 1 mystery arpeggio notes (Am -> F -> Dm -> E)
  const act1Arps = [
    [220.0, 261.63, 329.63, 392.0, 329.63, 261.63], // Am7
    [174.61, 220.0, 261.63, 329.63, 261.63, 220.0], // Fmaj7
    [146.83, 220.0, 261.63, 349.23, 261.63, 220.0], // Dm7
    [164.81, 207.65, 246.94, 329.63, 246.94, 207.65], // E7
  ];
  const act1Bass = [55.0, 43.65, 73.42, 41.2];

  // Act 2 studio bright chords (Cmaj9 -> G6/9 -> Am9 -> Fmaj9)
  const act2Chords = [
    [65.41, 130.81, 164.81, 196.0, 293.66],
    [49.0, 146.83, 196.0, 246.94, 293.66],
    [55.0, 130.81, 164.81, 196.0, 246.94],
    [43.65, 130.81, 164.81, 174.61, 261.63],
  ];

  let lpL = 0;
  let lpR = 0;

  for (let i = 0; i < N; i++) {
    const t = i / SR;

    // Vrai silence musical de tension sur 19.12s - 19.65s ("du jour au lendemain, tu ne peux plus les joindre")
    if (t >= 19.12 && t < 19.65) {
      L[i] = 0;
      R[i] = 0;
      continue;
    }

    let sL = 0;
    let sR = 0;

    if (t < 32.0) {
      // --- ACTE I : MYSTÈRE / ENQUÊTE (guitare électrique étouffée + sub-bass feutré) ---
      const inCrashAftermath = t >= 19.65 && t < 21.75;
      const barDur = 3.0; // 4 chords = 12s cycle
      const barIdx = Math.floor(t / barDur) % 4;
      const arp = act1Arps[barIdx];
      const bassF = act1Bass[barIdx];

      // Warm sub drone
      const drone = Math.sin(twoPi * bassF * t) * 0.24 + Math.sin(twoPi * bassF * 2 * t) * 0.08;
      sL += drone;
      sR += drone;

      // Muted plucked guitar/synth arpeggio (every 0.25s)
      if (!inCrashAftermath) {
        const stepDur = 0.25;
        const step = Math.floor(t / stepDur);
        const pos = t % stepDur;
        const f = arp[step % arp.length];
        const env = Math.exp(-pos * 10.5) * Math.min(1, pos / 0.008);
        // Warm low-pass plucked timbre
        const pluck =
          (Math.sin(twoPi * f * pos) * 0.68 +
            Math.sin(twoPi * f * 2 * pos) * 0.22 * Math.exp(-pos * 22) +
            Math.sin(twoPi * f * 3 * pos) * 0.08 * Math.exp(-pos * 35)) *
          env *
          0.32;
        const pan = step % 2 === 0 ? 0.62 : 0.38;
        sL += pluck * pan;
        sR += pluck * (1 - pan);

        // Soft muted bass pulse every 1.0s starting at 4.5s
        if (t >= 4.5) {
          const pPos = t % 1.0;
          if (pPos < 0.3) {
            const pEnv = Math.exp(-pPos * 12);
            const subPulse = Math.sin(twoPi * bassF * pPos) * pEnv * 0.26;
            sL += subPulse;
            sR += subPulse;
          }
        }
      } else {
        // Low ominous 40Hz tension drone after the 0.53s blackout silence
        const rumble = Math.sin(twoPi * 40 * t) * 0.2;
        sL += rumble;
        sR += rumble;
      }

      // Smooth fade back in right after the 19.65s silence
      if (t >= 19.65 && t < 20.0) {
        const g = (t - 19.65) / 0.35;
        sL *= g;
        sR *= g;
      }
      // Subtle dip right before 19.12s
      if (t >= 19.04 && t < 19.12) {
        const g = (19.12 - t) / 0.08;
        sL *= g;
        sR *= g;
      }
    } else {
      // --- ACTE II : STUDIO LUMINEUX & CONFIANT (32.0s - 64.5s) ---
      const localT = t - 32.0;
      const chordLen = 4.0;
      const cIdx = Math.floor(localT / chordLen) % act2Chords.length;
      const nIdx = (cIdx + 1) % act2Chords.length;
      const frac = (localT % chordLen) / chordLen;
      const blend = frac > 0.84 ? (frac - 0.84) / 0.16 : 0;
      const sb = blend * blend * (3 - 2 * blend);
      const cur = act2Chords[cIdx];
      const nxt = act2Chords[nIdx];
      const isManifesto = t >= 44.35 && t < 47.65;

      // Warm electric keyboard pad
      const padMul = isManifesto ? 0.85 : 0.72;
      for (let k = 0; k < cur.length; k++) {
        const f = cur[k] * (1 - sb) + nxt[k] * sb;
        const amp = (k === 0 ? 0.3 : k === 1 ? 0.18 : 0.095) * padMul;
        const det = k === 0 ? 0 : k % 2 === 0 ? 0.4 : -0.4;
        sL += amp * (Math.sin(twoPi * (f + det) * t) + 0.12 * Math.sin(twoPi * f * 2 * t));
        sR += amp * (Math.sin(twoPi * (f - det) * t) + 0.12 * Math.sin(twoPi * f * 2 * t));
      }

      // Minimalist electronic studio beat (dropped during 44.35-47.65s manifesto)
      if (!isManifesto && t < 63.0) {
        const beatLen = 0.545; // ~110 BPM
        const bIdx = Math.floor(localT / beatLen);
        const bPos = localT % beatLen;

        // Warm deep kick
        if ((bIdx % 4 === 0 || bIdx % 4 === 2) && bPos < 0.18) {
          const kF = 48 + 75 * Math.exp(-bPos * 40);
          const kEnv = Math.exp(-bPos * 19);
          const kick = Math.sin(twoPi * kF * bPos) * kEnv * 0.34;
          sL += kick;
          sR += kick;
        }
        // Soft rim/brush snare on 1 & 3
        if ((bIdx % 4 === 1 || bIdx % 4 === 3) && bPos < 0.08) {
          const snEnv = Math.exp(-bPos * 48);
          const sn = (rand() * 0.55 + Math.sin(twoPi * 240 * bPos) * 0.45) * snEnv * 0.11;
          sL += sn;
          sR += sn;
        }
        // Clean Rhodes studio pluck on 8ths
        const pDur = beatLen / 2;
        const pIdx = Math.floor(localT / pDur);
        const pPos = localT % pDur;
        const rf = cur[1 + (pIdx % 4)] * 2;
        const rEnv = Math.exp(-pPos * 10.5);
        const rh = Math.sin(twoPi * rf * pPos) * rEnv * 0.09;
        sL += rh * (pIdx % 2 === 0 ? 1.15 : 0.75);
        sR += rh * (pIdx % 2 === 0 ? 0.75 : 1.15);
      }
    }

    // Gentle lowpass warmth filter on entire score
    lpL = lpL * 0.3 + sL * 0.7;
    lpR = lpR * 0.3 + sR * 0.7;

    const fadeIn = Math.min(1, t / 0.6);
    const fadeOut = Math.min(1, (DUR - t) / 2.0);
    const master = 0.56 * fadeIn * fadeOut;

    L[i] = Math.tanh(lpL * master);
    R[i] = Math.tanh(lpR * master);
  }

  writeWavStereo(path.join(PUBLIC_DIR, "osint-score.wav"), L, R);
  console.log("Bande-son OSINT générée : osint-score.wav");
}

/* ============================================================================
 * 2. 6 BRUITAGES SIGNATURE OSINT (moteur/public-motion/sfx-osint/)
 * ============================================================================ */
function makeSfx(name, durSec, fn) {
  const N = Math.floor(SR * durSec);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  fn(L, R, N);
  writeWavStereo(path.join(SFX_DIR, `${name}.wav`), L, R);
}

// 1. laser-strike.wav (orbital beam strike on Libreville)
makeSfx("laser-strike", 0.65, (L, R, N) => {
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const f = 1400 * Math.exp(-t * 14) + 58;
    phase += (twoPi * f) / SR;
    const env = Math.exp(-t * 4.5);
    const boom = Math.sin(twoPi * (72 * Math.exp(-t * 6) + 38) * t) * Math.exp(-t * 4.0) * 0.6;
    const zing = Math.sin(phase) * env * 0.48 + rand() * Math.exp(-t * 22) * 0.3;
    L[i] = Math.tanh(boom + zing);
    R[i] = Math.tanh(boom + zing * 0.94);
  }
});

// 2. scanner-hum.wav (vertical glowing scanner pass)
makeSfx("scanner-hum", 0.8, (L, R, N) => {
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const p = t / 0.8;
    const env = Math.sin(p * Math.PI) ** 1.3;
    const tone =
      Math.sin(twoPi * (160 + p * 90) * t) * 0.3 +
      Math.sin(twoPi * (320 + p * 180) * t) * 0.16;
    L[i] = tone * env * (1.15 - p * 0.3) * 0.65;
    R[i] = tone * env * (0.85 + p * 0.3) * 0.65;
  }
});

// 3. pencil-draw.wav (marker/crayon sketch stroke)
makeSfx("pencil-draw", 0.42, (L, R, N) => {
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.sin((t / 0.42) * Math.PI) ** 0.7;
    const n = rand();
    lp1 = lp1 * 0.65 + n * 0.35;
    lp2 = lp2 * 0.9 + lp1 * 0.1;
    const scratch = (lp1 - lp2) * 2.4;
    const pan = t / 0.42;
    L[i] = scratch * env * (1 - pan * 0.45) * 0.75;
    R[i] = scratch * env * (0.55 + pan * 0.45) * 0.75;
  }
});

// 4. node-ping.wav (crystalline Obsidian node pop)
makeSfx("node-ping", 0.32, (L, R, N) => {
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 14);
    const sig = (Math.sin(twoPi * 880 * t) * 0.6 + Math.sin(twoPi * 1320 * t) * 0.3) * env * 0.55;
    L[i] = sig;
    R[i] = sig * 0.95;
  }
});

// 5. power-cut.wav (blackout disconnect at 19.15s)
makeSfx("power-cut", 0.9, (L, R, N) => {
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const f = 540 * Math.exp(-t * 5.2) + 34;
    phase += (twoPi * f) / SR;
    const env = Math.exp(-t * 3.4);
    const sub = Math.sin(twoPi * 44 * t) * Math.exp(-t * 3.8) * 0.72;
    const zap = t < 0.08 ? rand() * Math.exp(-t * 35) * 0.55 : 0;
    L[i] = Math.tanh(Math.sin(phase) * env * 0.5 + sub + zap);
    R[i] = Math.tanh(Math.sin(phase) * env * 0.48 + sub + zap * 0.9);
  }
});

// 6. terminal-keys.wav (mechanical terminal typing burst)
makeSfx("terminal-keys", 0.75, (L, R, N) => {
  const hits = [0.02, 0.09, 0.15, 0.23, 0.3, 0.38, 0.47, 0.55, 0.64];
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let sum = 0;
    for (let k = 0; k < hits.length; k++) {
      const dt = t - hits[k];
      if (dt >= 0 && dt < 0.025) {
        const f = 1900 + (k % 3) * 320;
        sum += Math.exp(-dt * 240) * (Math.sin(twoPi * f * dt) * 0.4 + rand() * 0.6) * 0.55;
      }
    }
    L[i] = sum;
    R[i] = sum * 0.92;
  }
});

console.log("Pack de 6 bruitages OSINT généré dans public-motion/sfx-osint/ !");
