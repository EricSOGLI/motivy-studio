# Musique originale générée par synthèse (aucun échantillon externe) : lit de fond calme, pulsation douce.
# Usage : python music.py <sortie.wav> <durée_s> <bpm> <énergie 0..1>
import sys
import wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a, d, s, r, sr=SR):
    a, d, r = int(a * sr), int(d * sr), int(r * sr)
    sus = max(n - a - d - r, 0)
    e = np.concatenate([np.linspace(0, 1, a, False), np.linspace(1, s, d, False),
                        np.full(sus, s), np.linspace(s, 0, r)])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))


_cache = {}


def cached(fn, *args):
    k = (fn.__name__,) + tuple(round(a, 4) for a in args)
    if k not in _cache:
        _cache[k] = fn(*args)
    return _cache[k]


def pad_note(f, dur, bright=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for det in (-0.07, 0.0, 0.06):  # trois voix désaccordées, scie additive filtrée
        ff = f * 2 ** (det / 12)
        ph = rng.uniform(0, 2 * np.pi)
        for k in range(1, 18):
            fk = ff * k
            if fk > 9000:
                break
            g = (1 / k) / (1 + (fk / (900 + 2600 * bright)) ** 2)
            out += g * np.sin(2 * np.pi * fk * t + ph * k)
    lfo = 1 + 0.06 * np.sin(2 * np.pi * 0.23 * t)
    return out * env_adsr(n, 1.2, 0.8, 0.8, 1.6) * lfo


def keys_note(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    mod = 0.9 * np.exp(-t * 3.5) * np.sin(2 * np.pi * f * 2 * t)  # petit FM façon piano électrique
    x = np.sin(2 * np.pi * f * t + mod) + 0.18 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 6)
    return x * np.exp(-t * 1.6) * env_adsr(n, 0.004, 0.1, 1, 0.25)


def kick():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    fr = 44 + 70 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.sin(ph) * np.exp(-t * 7.5) + 0.15 * np.exp(-t * 300) * rng.standard_normal(n)


def hat(open_=False):
    n = int((0.22 if open_ else 0.06) * SR)
    t = np.arange(n) / SR
    x = np.diff(rng.standard_normal(n + 1)) * 0.5
    x = np.diff(np.concatenate([[0], x]))
    return x * np.exp(-t * (18 if open_ else 70))


def rim():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 820 * t) * 0.6 + rng.standard_normal(n) * 0.4) * np.exp(-t * 45)


def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += g * x[: j - i]


def reverb(x, secs=2.6, wet=0.28):
    n = int(secs * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 3.2)
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x + wet * y


def build(dur, bpm, energy):
    beat = 60 / bpm
    bar = 4 * beat
    total = int(dur * SR)
    pads = np.zeros(total)
    keys = np.zeros(total)
    bass = np.zeros(total)
    drums = np.zeros(total)
    side = np.ones(total)
    # Progression : Am9, Fmaj7, Cmaj7, G6 (une mesure chacun)
    chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64, 67], [55, 59, 62, 64, 69]]
    roots = [45, 41, 48, 43]
    arp = [0, 2, 3, 4, 3, 2, 1, 2]
    nbars = int(np.ceil(dur / bar))
    for b in range(nbars):
        t0 = b * bar
        c = chords[b % 4]
        sect = b / max(nbars - 1, 1)
        drums_on = 2 <= b < nbars - 2
        for note in c[:4]:
            place(pads, cached(pad_note, midi(note), bar + 1.4, 0.25 + 0.3 * energy), t0, 0.05)
        place(bass, np.sin(2 * np.pi * midi(roots[b % 4]) * np.arange(int(bar * SR)) / SR)
              * env_adsr(int(bar * SR), 0.02, 0.3, 0.7, 0.4), t0, 0.32 if drums_on else 0.18)
        if b >= 1:
            for i, step in enumerate(arp):
                if energy < 0.5 and i % 2:
                    continue
                place(keys, cached(keys_note, midi(c[step] + 12), beat * 1.5), t0 + i * beat / 2, 0.085)
        if drums_on:
            for q in range(4):
                tq = t0 + q * beat
                if q in (0, 2) or (energy > 0.6 and q == 3 and b % 2):
                    place(drums, kick(), tq, 0.55)
                    i = int(tq * SR)
                    dk = int(0.32 * SR)
                    if i < total:
                        seg = 1 - 0.55 * np.exp(-np.arange(min(dk, total - i)) / SR * 9)
                        side[i:i + len(seg)] = np.minimum(side[i:i + len(seg)], seg)
                if q in (1, 3):
                    place(drums, rim(), tq, 0.12)
                for h in range(2 if energy < 0.6 else 4):
                    place(drums, hat(open_=(h == 1 and q == 3)), tq + h * beat / (2 if energy < 0.6 else 4),
                          0.022 + 0.01 * (h % 2 == 0))
    mix = reverb(pads * side, 3.2, 0.35) + reverb(keys, 2.4, 0.3) * side ** 0.5 + bass * side + reverb(drums, 1.2, 0.12)
    fade_in, fade_out = int(1.5 * SR), int(3.0 * SR)
    mix[:fade_in] *= np.linspace(0, 1, fade_in)
    mix[-fade_out:] *= np.linspace(1, 0, fade_out) ** 1.5
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    mix /= np.abs(mix).max() / 0.85
    return mix


if __name__ == '__main__':
    out, dur, bpm, en = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
    m = build(dur, bpm, en)
    st = np.stack([m, np.roll(m, int(0.011 * SR)) * 0.96], 1)  # légère largeur stéréo
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(out, dur)
