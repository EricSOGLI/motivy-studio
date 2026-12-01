"""Bibliothèque d'effets sonores synthétisés (libres de droits : générés ici, aucune licence tierce).
Usage : python publisher/videos/sfx_gen.py  -> publisher/videos/assets/sfx/*.wav (48 kHz, stéréo)
Sons : whoosh (entrée de carte plein écran), whoosh_court, pop (pastille, mot-clé), tick (mot qui tombe),
clic (bouton de maquette), ding (fin positive), impact (zoom rapproché, punchline), swipe (changement d'étape)."""
import wave
from pathlib import Path

import numpy as np

SR = 48000
OUT = Path(__file__).resolve().parent / 'assets' / 'sfx'
rng = np.random.default_rng(7)


def env(n, a, d, curve=3.0):
    t = np.linspace(0, 1, n)
    att = np.clip(t / max(a, 1e-4), 0, 1)
    dec = np.clip((1 - t) / max(d, 1e-4), 0, 1) ** curve
    return att * dec


def lowpass(x, k):
    """Passe-bas simple (moyenne glissante, k échantillons)."""
    if k <= 1:
        return x
    if k >= len(x):
        return np.full(len(x), x.mean())
    c = np.cumsum(np.insert(x, 0, 0))
    y = (c[k:] - c[:-k]) / k
    return np.concatenate([y, np.zeros(k - 1)])


def sweep_noise(dur, f0, f1, a=0.35, d=0.6):
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    # filtre passe-bande glissant : différence de deux passe-bas dont la coupure monte puis descend
    out = np.zeros(n)
    blocks = 64
    for i in range(blocks):
        s, e = i * n // blocks, (i + 1) * n // blocks
        f = f0 + (f1 - f0) * np.sin(np.pi * i / blocks)
        k = max(2, int(SR / f / 2))
        seg = noise[max(0, s - k):e]
        y = lowpass(seg, k) - lowpass(seg, k * 4)
        out[s:e] = y[-(e - s):]
    return out * env(n, a, d, 2.0)


def tone(dur, f0, f1=None, a=0.005, d=0.9, harm=(1, 0.3, 0.1)):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = np.linspace(f0, f1 or f0, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(w * np.sin(ph * (h + 1)) for h, w in enumerate(harm))
    return x * env(n, a, d, 4.0) * (1 if t.size else 0)


def mix(*xs):
    n = max(len(x) for x in xs)
    return sum(np.pad(x, (0, n - len(x))) for x in xs)


def norm(x, peak=0.8):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def save(name, x, width=0.0):
    OUT.mkdir(parents=True, exist_ok=True)
    x = norm(x)
    l, r = x, np.roll(x, int(width * SR)) if width else x
    data = (np.stack([l, r], 1) * 32767).astype(np.int16)
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


save('whoosh', sweep_noise(0.55, 300, 4200, 0.45, 0.55), 0.004)
save('whoosh_court', sweep_noise(0.28, 600, 5000, 0.35, 0.65), 0.003)
save('swipe', sweep_noise(0.22, 1500, 7000, 0.15, 0.85))
save('pop', mix(tone(0.12, 900, 420, 0.002, 0.95, (1, 0.15)), 0.15 * sweep_noise(0.12, 2000, 6000, 0.01, 0.9)))
save('tick', tone(0.05, 2200, 1800, 0.001, 0.98, (1, 0.2)))
save('clic', mix(tone(0.04, 3200, 2600, 0.001, 0.98, (1,)), 0.4 * sweep_noise(0.04, 4000, 8000, 0.001, 0.98)))
save('ding', mix(tone(0.9, 1318, None, 0.003, 0.97, (1, 0.25, 0.08)), 0.5 * tone(0.9, 1975, None, 0.003, 0.97, (1, 0.1))))
save('impact', mix(tone(0.45, 120, 45, 0.003, 0.9, (1, 0.4, 0.15)), 0.25 * sweep_noise(0.3, 200, 900, 0.005, 0.9)))
print('ok', sorted(p.name for p in OUT.glob('*.wav')))
