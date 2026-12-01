"""Vérifie la découpe sur le son seul, avant tout rendu vidéo.
Usage : python publisher/videos/verif_son.py <projet.json>
Assemble les segments gardés (avec la vitesse), mesure les pauses qui restent et retranscrit par tranches de 30 s
(sur un long fichier, Whisper saute ou fusionne des mots)."""
import json
import subprocess
import sys
import time
import wave
from pathlib import Path

import httpx
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import face_edit as fe  # noqa: E402

cfg = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
work = Path(cfg['travail'])
face = dict(cfg['face'])
rng = cfg['parties'][0]['face']
c = dict(face, debut=rng[0], fin=rng[1])
segs = fe.keep_segments(c, fe.silences(c, work), fe.probe(c['source']))
v = face.get('vitesse', 1.0)
fc = ''.join(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[s{i}];' for i, (a, b, _) in enumerate(segs))
fc += ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1,atempo={v}[o]'
out = work / 'verif.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(work / 'voix.wav'), '-filter_complex', fc, '-map', '[o]',
                '-ac', '1', '-ar', '16000', str(out)], check=True)
w = wave.open(str(out))
a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
hop = 320
db = np.array([20 * np.log10(np.sqrt((a[i:i + hop] ** 2).mean()) + 1e-9) for i in range(0, len(a) - hop, hop)])
gaps, st = [], None
for i, q in enumerate(db < -50):
    if q and st is None:
        st = i
    if not q and st is not None:
        if (i - st) * 0.02 >= 0.25:
            gaps.append(round((i - st) * 0.02, 2))
        st = None
print(f'{len(segs)} segments, {len(a) / 16000:.1f} s ; pauses de plus de 0,25 s restantes : {len(gaps)} {gaps[:12]}')
env = Path(__file__).resolve().parents[2] / 'laravel' / '.env'
key = next(l.split('=', 1)[1].strip().strip('"') for l in env.read_text(encoding='utf-8').splitlines() if l.startswith('GROQ_API_KEY='))
textes = []
for t0 in range(0, int(len(a) / 16000) + 1, 30):
    seg = a[t0 * 16000:(t0 + 30) * 16000]  # tranches jointives, sans chevauchement : une répétition est réelle
    buf = work / '_v.wav'
    with wave.open(str(buf), 'wb') as o:
        o.setnchannels(1)
        o.setsampwidth(2)
        o.setframerate(16000)
        o.writeframes((seg * 32767).astype(np.int16).tobytes())
    if cfg.get('transcription') == 'local':
        import stt
        txt = stt.transcrire(buf, mots=False)['text']
        print(f'[{t0:3d}s] {txt}')
        textes.append(txt)
        continue
    for essai in range(8):
        r = httpx.post('https://api.groq.com/openai/v1/audio/transcriptions', headers={'Authorization': 'Bearer ' + key},
                       files={'file': ('v.wav', buf.read_bytes(), 'audio/wav')},
                       data={'model': 'whisper-large-v3', 'language': 'fr', 'temperature': '0'}, timeout=120)
        if r.status_code == 200:
            break
        time.sleep(min(30, 3 * (essai + 1)))
    txt = r.json().get("text", "").strip()
    print(f'[{t0:3d}s] {txt}')
    textes.append(txt)
# doublons : un groupe de 2 mots ou plus répété à moins de 6 mots d'écart = reprise probable
import re as _re
mots = _re.findall(r"[\w'’-]+", ' '.join(textes).lower())
vus = set()
for n in (3, 2):
    for i in range(len(mots) - n):
        g = mots[i:i + n]
        if any(len(m) < 3 for m in g):
            continue
        for j in range(i + n, min(len(mots) - n, i + n + 6) + 1):
            if mots[j:j + n] == g and ' '.join(g) not in vus:
                vus.add(' '.join(g))
                print('DOUBLON PROBABLE :', ' '.join(mots[max(0, i - 3):j + n + 3]))
# mots du script absents du son monté (fins de mots ou passages rognés par la coupe) : 2 mots consécutifs ou plus
if cfg.get('script'):
    import difflib
    import unicodedata

    def _nm(x):
        x = unicodedata.normalize('NFD', x.lower())
        return _re.sub(r'[^a-z0-9]', '', ''.join(ch for ch in x if unicodedata.category(ch) != 'Mn'))

    texte_entier = ' '.join(textes)
    try:  # transcription d'une traite : les tranches de 30 s « avalent » des phrases à leurs jonctions
        import stt
        texte_entier = stt.transcrire(str(out), mots=False)['text']
    except Exception:
        pass
    dit = [_nm(m) for m in _re.split(r"[\s'’-]+", texte_entier) if _nm(m)]
    sc = [_nm(m) for m in _re.split(r"[\s'’-]+", cfg['script']) if _nm(m)]
    perdus = [' '.join(sc[b1:b2]) for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, dit, sc, autojunk=False).get_opcodes()
              if op in ('insert', 'replace') and (b2 - b1) - (a2 - a1) >= 2]
    print(f'MOTS PERDUS : {len(perdus)} {perdus[:10]}' if perdus else 'MOTS PERDUS : 0')
