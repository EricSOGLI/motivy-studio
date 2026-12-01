"""Moteur vidéo Motivy, en ligne de commande.

    python -m video_engine <projet.json> [étape ...] [--refaire étape,...]

Étapes, dans l'ordre : voix, transcription, plan, plans, musique, calque, assemblage, controle, apercu.
Sans étape : tout le pipeline sauf l'aperçu. Une étape déjà faite est sautée, sauf si --refaire la nomme.
"""
import json
import subprocess
import sys
import time
import wave

import numpy as np

from . import audio, compose, config, image, music, plan as planner, transcribe
from .overlay import builder

STEPS = ['voix', 'transcription', 'plan', 'plans', 'musique', 'calque', 'assemblage', 'controle']


def log(msg):
    print(msg, flush=True)


def main(argv):
    sys.stdout.reconfigure(encoding='utf-8')
    proj = config.load(argv[0])
    args = argv[1:]
    redo = set()
    if '--refaire' in args:
        i = args.index('--refaire')
        redo = set(args[i + 1].split(','))
        args = args[:i] + args[i + 2:]
    steps = args or STEPS
    w = proj.work
    times = {}

    def step(name, done, fn):
        if name not in steps:
            return
        if done() and name not in redo:
            log(f'· {name} : déjà fait')
            return
        t0 = time.time()
        log(f'▶ {name}')
        fn()
        times[name] = round(time.time() - t0, 1)
        log(f'✓ {name} : {times[name]} s')

    step('voix', lambda: all((w / f'voice_{t.id}.wav').exists() for t in proj.takes),
         lambda: [audio.clean_voice(proj, t) for t in proj.takes])
    step('transcription', lambda: all((w / f'transcript_{t.id}.json').exists() for t in proj.takes),
         lambda: [transcribe.transcribe(proj, t) for t in proj.takes])
    step('plan', lambda: (w / 'plan.json').exists(), lambda: planner.build(proj))
    plan = json.loads((w / 'plan.json').read_text(encoding='utf-8')) if (w / 'plan.json').exists() else None
    step('plans', lambda: (w / 'aroll.mkv').exists(),
         lambda: (image.render_shots(proj, plan), compose.aroll(proj, plan)))

    def do_music():
        total = plan['duration'] + proj.tail
        m = music.build(total + 0.3, proj.music.get('bpm', 92), proj.music.get('energy', 0.5))
        st = np.stack([m, np.roll(m, int(0.011 * music.SR)) * 0.96], 1)
        with wave.open(str(w / 'music.wav'), 'wb') as f:
            f.setnchannels(2)
            f.setsampwidth(2)
            f.setframerate(music.SR)
            f.writeframes((st * 32767).astype(np.int16).tobytes())
    step('musique', lambda: (w / 'music.wav').exists(), do_music)

    def do_overlay():
        (out, meta), = builder.build(proj, plan, ('overlay',))
        frames = w / 'overlay_frames'
        if frames.exists():
            for f in frames.glob('*.png'):
                f.unlink()
        subprocess.run(f'npx hyperframes render --format png-sequence -o "{frames}" -f 30', shell=True, check=True,
                       cwd=out, stdout=subprocess.DEVNULL)
    step('calque', lambda: (w / 'overlay_frames' / 'frame_000001.png').exists(), do_overlay)

    final = proj.root / 'rendus' / f'{proj.name}.mp4'

    def do_compose():
        final.parent.mkdir(exist_ok=True)
        meta = json.loads((w / 'overlay_meta.json').read_text(encoding='utf-8'))
        compose.final(proj, meta, final)
    step('assemblage', lambda: final.exists(), do_compose)

    def do_check():
        info = compose.probe(final)
        lufs, peak = audio.loudness(final)
        v = next(s for s in info['streams'] if s['codec_type'] == 'video')
        rep = dict(fichier=str(final), largeur=v['width'], hauteur=v['height'], duree=float(info['format']['duration']),
                   lufs=lufs, crete_db=peak, temps_s=times)
        (w / 'controle.json').write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding='utf-8')
        log(json.dumps(rep, ensure_ascii=False, indent=1))
    step('controle', lambda: False, do_check)

    if 'apercu' in args:
        builder.build(proj, plan, ('preview',))
        log(f'aperçu : {w / "preview"}  (npx hyperframes preview dans ce dossier)')


if __name__ == '__main__':
    main(sys.argv[1:])
