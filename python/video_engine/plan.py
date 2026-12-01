"""Plan de montage : blocs gardés -> morceaux sans silences -> plans (cadre alterné) -> mots sur la timeline de sortie.

Règles tirées des montages précédents :
- silences de plus de `gap` secondes coupés, petite marge avant et après chaque phrase ;
- plages exclues (hésitations, doublons entre prises) toujours coupées ;
- un plan ne dépasse pas `max_shot` secondes : on change d'angle sur une frontière de mot ;
- jamais le même cadre de part et d'autre d'une coupe ;
- bornes calées sur l'image (30 i/s) pour garder son et image synchrones.
"""
import json
import subprocess

import numpy as np

from .audio import islands

PRE, POST, FPS = 0.07, 0.12, 30


def duration(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def _blocks(p):
    blocks = [list(b) for b in p.blocks] or [[t.id, 0.0, duration(t.file), 'main'] for t in p.takes]
    out = []
    for tk, s, e, role in blocks:
        cur = [(s, e)]
        for xt, a, b in p.exclude:
            if str(xt) != str(tk):
                continue
            nxt = []
            for x, y in cur:
                if b <= x or a >= y:
                    nxt.append((x, y))
                    continue
                if a > x:
                    nxt.append((x, a))
                if b < y:
                    nxt.append((b, y))
            cur = nxt
        out += [(str(tk), x, y, role) for x, y in cur if y - x > 0.1]
    return out


def build(p):
    envs = {t.id: np.load(p.work / f'env_{t.id}.npy') for t in p.takes}
    words = {t.id: json.loads((p.work / f'transcript_{t.id}.json').read_text(encoding='utf-8'))['words'] for t in p.takes}
    cams, tight = p.cam_order, p.cam_order[-1]

    pieces = []
    for tk, s, e, role in _blocks(p):
        merged = []
        for a, b in islands(envs[tk], s, e):
            if merged and a - merged[-1][1] < p.gap:
                merged[-1][1] = b
            else:
                merged.append([a, b])
        pieces += [[tk, max(s, a - PRE), min(e, b + POST), role] for a, b in merged if b - a >= 0.35]

    shots, ci, last_role, run = [], 0, None, 0.0
    for tk, a, b, role in pieces:
        if not shots or run >= 1.4 or role != last_role:
            ci = (ci + 1) % len(cams)
        cam = cams[ci]
        if shots and shots[-1]['take'] == tk and shots[-1]['cam'] == cam and abs(shots[-1]['src_e'] - a) < 0.02:
            shots[-1]['src_e'] = b
        else:
            shots.append(dict(take=tk, cam=cam, src_s=a, src_e=b, role=role))
        run = shots[-1]['src_e'] - shots[-1]['src_s']
        last_role = role

    final = []
    for sh in shots:
        segs = [sh]
        while segs[-1]['src_e'] - segs[-1]['src_s'] > p.max_shot:
            cur = segs[-1]
            mid = cur['src_s'] + min(p.max_shot * 0.7, (cur['src_e'] - cur['src_s']) / 2)
            cand = [w['start'] for w in words[cur['take']] if cur['src_s'] + 1.5 < w['start'] < cur['src_e'] - 1.5]
            if not cand:
                break
            cut = min(cand, key=lambda x: abs(x - mid))
            segs[-1] = dict(cur, src_e=cut)
            segs.append(dict(cur, src_s=cut, cam=cams[0] if cur['cam'] == tight else tight))
        final.extend(segs)
    for i in range(1, len(final)):
        if final[i]['cam'] == final[i - 1]['cam']:
            final[i]['cam'] = cams[0] if final[i]['cam'] == tight else tight

    t = 0.0
    for sh in final:
        sh['src_s'] = round(round(sh['src_s'] * FPS) / FPS, 4)
        sh['src_e'] = round(round(sh['src_e'] * FPS) / FPS, 4)
        sh['out_s'] = round(t, 4)
        t += sh['src_e'] - sh['src_s']
        sh['out_e'] = round(t, 4)

    outw = []
    for k, sh in enumerate(final):
        grp = []
        same = [x for x in final if x['take'] == sh['take']]
        for wi, w in enumerate(words[sh['take']]):
            ws, we = w['start'], max(w['end'], w['start'] + 0.1)
            o = min(we, sh['src_e']) - max(ws, sh['src_s'])
            best = max(min(we, x['src_e']) - max(ws, x['src_s']) for x in same)
            if o < 0.05 or (o < 0.4 * (we - ws) and o < best):
                continue
            raw = w['word'].strip()
            txt = p.fix.get(raw, raw)
            if not txt:
                continue
            st = sh['out_s'] + max(ws, sh['src_s']) - sh['src_s']
            en = sh['out_s'] + min(we, sh['src_e']) - sh['src_s']
            grp.append(dict(w=txt, s=round(st, 3), e=round(max(en, st + 0.08), 3), role=sh['role'], i=wi, k=k))
        for j in range(1, len(grp)):
            if grp[j]['s'] < grp[j - 1]['s'] + 0.06:
                grp[j]['s'] = round(grp[j - 1]['s'] + 0.06, 3)
        outw += grp
    ded = []
    for x in outw:
        if ded and ded[-1]['i'] == x['i'] and abs(x['s'] - ded[-1]['e']) < 0.05 and final[x['k']]['take'] == final[ded[-1]['k']]['take']:
            ded[-1]['e'] = x['e']
            continue
        ded.append(x)

    plan = dict(duration=round(t, 3), shots=final, words=ded)
    (p.work / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
    return plan
