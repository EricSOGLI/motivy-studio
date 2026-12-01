"""Voix : extraction, nettoyage (RNNoise, égalisation, compression), normalisation à -16 LUFS, enveloppe d'énergie."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import numpy as np

RNNOISE = Path(__file__).with_name('rnnoise_sh.rnnn')
CHAIN = ('highpass=f=75,volume=18dB,arnndn=m={m}:mix=0.9,afftdn=nr=8:nf=-50:tn=1,'
         'equalizer=f=230:t=q:w=1.2:g=-3,equalizer=f=3200:t=q:w=1.4:g=3,highshelf=f=9000:g=1.5,deesser=i=0.35,'
         'agate=threshold=0.012:ratio=2.5:range=0.12:attack=4:release=180,'
         'acompressor=threshold=-22dB:ratio=2.8:attack=6:release=140:makeup=1.5')


def run(args):
    return subprocess.run(args, capture_output=True, text=True, check=True)


def clean_voice(p, take):
    """Écrit work/voice_<prise>.wav (48 kHz mono, -16 LUFS) et work/env_<prise>.npy (énergie par 10 ms)."""
    w = p.work
    raw, proc, out = w / f'voice_raw_{take.id}.wav', w / f'voice_proc_{take.id}.wav', w / f'voice_{take.id}.wav'
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(take.file), '-vn', '-ac', '1', '-ar', '48000', str(raw)])
    # les filtres ffmpeg gèrent mal les chemins absolus Windows : modèle copié dans work/, appelé en relatif
    shutil.copy(RNNOISE, w / 'rnnoise.rnnn')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', CHAIN.format(m='rnnoise.rnnn'), '-ar', '48000',
                    str(proc)], capture_output=True, text=True, check=True, cwd=w)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(proc), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json',
                        '-f', 'null', '-'], capture_output=True, text=True)
    m = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    ln = (f"loudnorm=I=-16:TP=-1.5:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(proc), '-af', ln, '-ar', '48000', str(out)])
    envelope(out, w / f'env_{take.id}.npy')
    for f in (raw, proc):
        f.unlink(missing_ok=True)
    return out


def envelope(wav, npy):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav), '-f', 's16le', '-ac', '1', '-ar', '48000', '-'],
                       capture_output=True, check=True)
    a = np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
    hop = 480
    fr = a[:len(a) // hop * hop].reshape(-1, hop)
    np.save(npy, 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9))


def islands(env, lo, hi, thr=-38, fill=0.10, minlen=0.06):
    """Plages de parole entre lo et hi (secondes), à partir de l'enveloppe d'énergie."""
    a, b = int(lo * 100), int(hi * 100)
    m = env[a:b] > thr
    out, i = [], 0
    while i < len(m):
        if m[i]:
            j = i
            while j < len(m) and m[j]:
                j += 1
            out.append([(a + i) / 100, (a + j) / 100])
            i = j
        else:
            i += 1
    merged = []
    for s, e in out:
        if merged and s - merged[-1][1] < fill:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    return [x for x in merged if x[1] - x[0] >= minlen]


def loudness(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True)
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    pk = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)
    return (float(i[-1]) if i else None), (float(pk[-1]) if pk else None)
