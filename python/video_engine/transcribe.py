"""Transcription avec horodatage par mot (Whisper large v3 via l'API Groq).

Le fichier est découpé en morceaux d'environ 45 s, coupés dans des silences : sur un long fichier,
Whisper « décroche » et invente une fin (« Sous-titres par ... »). Ces lignes inventées sont filtrées.

Clé : variable GROQ_API_KEY. Sans clé locale, VIDEO_GROQ_SSH=<hôte> fait l'appel depuis ce serveur,
qui lit sa propre clé dans le .env de Motivy (la clé ne transite jamais par ici).
"""
import json
import os
import re
import subprocess

import httpx
import numpy as np

PROMPT = os.environ.get('MOTIVY_STT_PROMPT', 'Euh, alors euh... Salut à tous.')  # noms propres du créateur : à mettre ici pour aider Whisper
SERVER_ENV = os.environ.get('MOTIVY_SERVER_ENV', '')  # .env distant (facultatif) qui contient la clé Groq
CHUNK = 45.0
HALLU = re.compile(r'sous-titr|amara|merci d.avoir regard|abonnez-vous à la cha', re.I)


def _cut_points(env, total):
    """Coupes au silence le plus profond entre 35 et 55 s après la précédente."""
    cuts, t = [0.0], 0.0
    while total - t > CHUNK + 10:
        a, b = int((t + 35) * 100), int(min(t + 55, total - 5) * 100)
        win = env[a:b]
        smooth = np.convolve(win, np.ones(30) / 30, mode='same')
        t = (a + int(np.argmin(smooth))) / 100
        cuts.append(t)
    cuts.append(total)
    return cuts


def _call(p, mp3, prompt):
    key = os.environ.get('GROQ_API_KEY')
    if key:
        with open(mp3, 'rb') as f:
            r = httpx.post('https://api.groq.com/openai/v1/audio/transcriptions', timeout=600,
                           headers={'Authorization': f'Bearer {key}'},
                           files={'file': (mp3.name, f, 'audio/mpeg')},
                           data={'model': 'whisper-large-v3', 'language': 'fr', 'temperature': '0',
                                 'response_format': 'verbose_json', 'timestamp_granularities[]': 'word', 'prompt': prompt})
        r.raise_for_status()
        return r.json()
    host = os.environ.get('VIDEO_GROQ_SSH')
    if not host:
        raise RuntimeError('Ni GROQ_API_KEY ni VIDEO_GROQ_SSH : impossible de transcrire.')
    remote = f'/tmp/{p.name}_{mp3.stem}.mp3'
    subprocess.run(['scp', '-q', '-o', 'BatchMode=yes', str(mp3), f'{host}:{remote}'], check=True)
    cmd = (f'K=$(grep -h "^GROQ_API_KEY=" {SERVER_ENV} | head -1 | cut -d= -f2- | tr -d "\\"\\r"); '
           f'curl -s https://api.groq.com/openai/v1/audio/transcriptions -H "Authorization: Bearer $K" '
           f'-F file=@{remote} -F model=whisper-large-v3 -F language=fr -F temperature=0 '
           f'-F response_format=verbose_json -F "timestamp_granularities[]=word" -F "prompt={prompt}"; rm -f {remote}')
    r = subprocess.run(['ssh', '-o', 'BatchMode=yes', host, cmd], capture_output=True, text=True, encoding='utf-8', check=True)
    return json.loads(r.stdout[r.stdout.index('{'):])


def transcribe(p, take, prompt=PROMPT):
    wav = p.work / f'voice_{take.id}.wav'
    env = np.load(p.work / f'env_{take.id}.npy')
    total = len(env) / 100
    cuts = _cut_points(env, total)
    words, texts = [], []
    for k in range(len(cuts) - 1):
        a, b = cuts[k], cuts[k + 1]
        mp3 = p.work / f'asr_{take.id}_{k}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-to', f'{b:.2f}', '-i', str(wav), '-ar', '16000',
                        '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
        # le texte déjà transcrit sert de contexte au morceau suivant
        ctx = (prompt + ' ' + ' '.join(texts)[-300:]).strip()
        data = _call(p, mp3, ctx)
        mp3.unlink(missing_ok=True)
        seg_text = data.get('text', '')
        kept = []
        for w in data.get('words', []):
            if HALLU.search(w['word']):
                break
            kept.append(dict(word=w['word'], start=round(w['start'] + a, 3), end=round(w['end'] + a, 3)))
        # coupe aussi la fin inventée quand elle tient en plusieurs mots
        joined = ' '.join(x['word'] for x in kept)
        m = HALLU.search(joined)
        if m:
            kept = kept[:len(joined[:m.start()].split())]
        words += kept
        texts.append(' '.join(x['word'].strip() for x in kept) or seg_text)
    data = dict(text=' '.join(texts), words=words, chunks=cuts)
    (p.work / f'transcript_{take.id}.json').write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
    return data
