"""Image : LUT de look, détourage du sujet, puis un seul passage par plan (recadrage + étalonnage + flou du décor).

Le passage unique remplace les deux étapes des montages précédents (plans étalonnés puis flou) :
ffmpeg décode, recadre et étalonne, Python floute le décor avec le masque, ffmpeg encode.
"""
import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np

N = 33
LOOKS = {
    # courbe maître, teinte ombres, teinte hautes lumières, saturation
    'film': ([(0, 0.03), (0.12, 0.08), (0.3, 0.27), (0.55, 0.56), (0.78, 0.8), (0.92, 0.9), (1, 0.95)],
             (-0.018, 0.004, 0.022), (0.03, 0.012, -0.022), 0.9),
    'sombre': ([(0, 0.02), (0.2, 0.1), (0.45, 0.36), (0.7, 0.62), (1, 0.85)], (-0.02, 0.0, 0.03), (0.02, 0.01, -0.015), 0.85),
    # look marqué : noirs denses, ombres sarcelle, hautes lumières ambrées et adoucies, peau protégée
    'cinema': ([(0, 0.03), (0.1, 0.04), (0.25, 0.14), (0.45, 0.38), (0.65, 0.6), (0.82, 0.72), (1, 0.82)],
               (-0.06, 0.02, 0.06), (0.06, 0.01, -0.06), 0.72),
    'naturel': ([(0, 0.02), (0.25, 0.23), (0.5, 0.5), (0.75, 0.77), (1, 0.97)], (0, 0, 0), (0, 0, 0), 1.0),
}


def _curve(x, pts):
    xs, ys = zip(*pts)
    g = np.linspace(0, 1, 1025)
    y = np.convolve(np.pad(np.interp(g, xs, ys), 30, mode='edge'), np.ones(61) / 61, mode='valid')
    return np.interp(x, g, y)


def write_lut(look, path):
    pts, sh_t, hi_t, sat = LOOKS[look]
    r = np.linspace(0, 1, N)
    b, g, rr = np.meshgrid(r, r, r, indexing='ij')
    rgb = np.stack([rr, g, b], -1).reshape(-1, 3)
    out = _curve(rgb, pts)
    lum = out @ np.array([0.2126, 0.7152, 0.0722])
    sh = np.clip(1 - lum / 0.4, 0, 1)[..., None] ** 1.4
    hi = np.clip((lum - 0.45) / 0.55, 0, 1)[..., None]
    out = out + sh * np.array(sh_t) + hi * np.array(hi_t)
    lum = (out @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
    # peau : teintes 5-45° gardent leur saturation, le reste est désaturé (split sarcelle / orangé)
    r_, g_, b_ = rgb[:, 0], rgb[:, 1], rgb[:, 2]
    hue = (np.degrees(np.arctan2(np.sqrt(3) * (g_ - b_), 2 * r_ - g_ - b_)) + 360) % 360
    skin = np.clip(1 - np.abs(hue - 25) / 25, 0, 1) * np.clip((r_ - b_) * 6, 0, 1)
    k = (sat + (1.05 - sat) * skin)[:, None] if look == 'cinema' else sat
    out = np.clip(lum + (out - lum) * k, 0, 1)
    with open(path, 'w') as f:
        f.write(f'LUT_3D_SIZE {N}\n')
        f.writelines(f'{v[0]:.5f} {v[1]:.5f} {v[2]:.5f}\n' for v in out)


def grade_chain(p, cam):
    x, y, w, h = p.cams[cam]
    ow, oh = p.size
    lut = f'look_{p.look}.cube'  # chemin relatif : ffmpeg tourne dans work/, les filtres gèrent mal les accents
    if p.look == 'cinema':
        # clarté (contraste local à grand rayon), halation plus présente, vignette plus serrée, grain fin
        return (f"crop={w}:{h}:{x}:{y},scale={ow}:{oh}:flags=bicubic,format=gbrp,lut3d='{lut}',format=yuv444p,unsharp=13:13:0.55,format=gbrp,split[a][h];"
                f"[h]curves=all='0/0 0.68/0 1/0.75',gblur=sigma=22[hh];"
                f"[a][hh]blend=all_mode=screen:all_opacity=0.3,vignette=angle=0.95,format=yuv444p,unsharp=5:5:0.3,"
                f"noise=alls=6:allf=t,format=rgb24")
    return (f"crop={w}:{h}:{x}:{y},scale={ow}:{oh}:flags=bicubic,format=gbrp,lut3d='{lut}',split[a][h];"
            f"[h]curves=all='0/0 0.7/0 1/0.6',gblur=sigma=18[hh];"
            f"[a][hh]blend=all_mode=screen:all_opacity=0.22,vignette=angle=0.55,format=yuv444p,unsharp=5:5:0.35,"
            f"noise=alls=5:allf=t,format=rgb24")


# ---------------------------------------------------------------- détourage
def matte(p, plan):
    """Détoure le sujet à `matte_fps` images/s sur les seules plages utilisées. Écrit work/matte.mov + matte.json."""
    meta_path = p.work / 'matte.json'
    if (p.work / 'matte.mov').exists() and meta_path.exists():
        return json.loads(meta_path.read_text())
    sw, sh = _source_size(p.takes[0].file)
    mw, mh = (sw // 2, sh // 2)
    parts, meta, base = [], {}, 0
    for t in p.takes:
        used = [s for s in plan['shots'] if s['take'] == t.id]
        if not used:
            continue
        a = max(0.0, min(s['src_s'] for s in used) - 0.5)
        b = max(s['src_e'] for s in used) + 0.5
        part = p.work / f'matte_src_{t.id}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', str(t.file),
                        '-vf', f'fps={p.matte_fps},scale={mw}:{mh}', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast',
                        str(part)], check=True)
        n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-show_entries', 'stream=nb_read_frames',
                                '-of', 'csv=p=0', str(part)], capture_output=True, text=True).stdout.strip())
        meta[t.id] = [base, a, n]
        base += n
        parts.append(part)
    concat = p.work / 'matte_src.mp4'
    if len(parts) == 1:
        os.replace(parts[0], concat)
    else:
        lst = p.work / 'matte_list.txt'
        lst.write_text(''.join(f"file '{x.as_posix()}'\n" for x in parts))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(concat)], check=True)
    subprocess.run(f'npx hyperframes remove-background "{concat}" -o "{p.work / "matte.mov"}"', shell=True, check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    meta = dict(takes=meta, fps=p.matte_fps, size=[mw, mh], source=[sw, sh])
    meta_path.write_text(json.dumps(meta))
    return meta


def _source_size(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_side_data=rotation',
                        '-of', 'json', str(f)], capture_output=True, text=True, check=True)
    s = json.loads(r.stdout)['streams'][0]
    w, h = s['width'], s['height']
    rot = abs(int(next((d.get('rotation', 0) for d in s.get('side_data_list', []) if 'rotation' in d), 0)))
    return (h, w) if rot == 90 else (w, h)


def _load_matte(p, meta):
    qw, qh = meta['source'][0] // 4, meta['source'][1] // 4
    r = subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'prores', '-i', str(p.work / 'matte.mov'), '-vf', f'alphaextract,scale={qw}:{qh}',
                        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True)
    master = np.frombuffer(r.stdout, np.uint8).reshape(-1, qh, qw).copy()
    for f in master:
        _fill_holes(f)
    return master


def _fill_holes(a):
    """Bouche les trous fermés du masque (verres de lunettes, reflets) : tout ce que le décor n'atteint pas est le sujet."""
    solid = cv2.morphologyEx((a > 96).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    h, w = solid.shape
    flood = np.pad(solid, 1)
    cv2.floodFill(flood, np.zeros((h + 4, w + 4), np.uint8), (0, 0), 2)
    holes = flood[1:-1, 1:-1] == 0
    a[holes] = 255


def _alpha_at(master, meta, take, t):
    base, t0, n = meta['takes'][take]
    f = base + (t - t0) * meta['fps']
    f = min(max(f, base), base + n - 1)
    i = int(np.floor(f))
    j = min(i + 1, base + n - 1)
    k = float(f - i)
    return master[i].astype(np.float32) * (1 - k) + master[j].astype(np.float32) * k


# ---------------------------------------------------------------- un passage par plan
def render_shot(p, sh, master, meta, dst):
    ow, oh = p.size
    frames = round((sh['src_e'] - sh['src_s']) * 30)
    take = p.take(sh['take'])
    sig = float(p.blur.get(sh['cam'], 0))
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{sh['src_s']:.4f}", '-t', f'{frames / 30 + 0.2:.4f}',
                            '-i', str(take.file), '-filter_complex', f"[0:v]fps=30,{grade_chain(p, sh['cam'])}[o]",
                            '-map', '[o]', '-frames:v', str(frames), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                           stdout=subprocess.PIPE, cwd=p.work)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ow}x{oh}', '-r', '30',
                            '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-g', '15', '-pix_fmt', 'yuv420p',
                            str(dst) + '.tmp.mp4'], stdin=subprocess.PIPE)
    x, y, w, h = p.cams[sh['cam']]
    q = 4
    M = np.float32([[ow / (w / q), 0, -x / q * ow / (w / q)], [0, oh / (h / q), -y / q * oh / (h / q)]])
    kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    kern2 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
    hw, hh = ow // 2, oh // 2
    n = ow * oh * 3
    for i in range(frames):
        buf = dec.stdout.read(n)
        if len(buf) < n:
            break
        if sig <= 0 or master is None:
            enc.stdin.write(buf)
            continue
        img = np.frombuffer(buf, np.uint8).reshape(oh, ow, 3).astype(np.float32)
        a = _alpha_at(master, meta, sh['take'], sh['src_s'] + i / 30)
        m = cv2.GaussianBlur(cv2.warpAffine(a, M, (ow, oh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) / 255.0, (0, 0), 2.0)
        small = cv2.resize(img, (hw, hh), interpolation=cv2.INTER_AREA)
        ms = cv2.resize(m, (hw, hh), interpolation=cv2.INTER_AREA)
        bgw = 1.0 - np.clip(cv2.dilate(ms, kern) * 1.4, 0, 1)
        num = cv2.GaussianBlur(small * bgw[..., None], (0, 0), sig)
        den = cv2.GaussianBlur(bgw, (0, 0), sig)[..., None] + 1e-4
        wgt = np.clip(den * 4, 0, 1)
        bg = (num / den) * wgt + cv2.GaussianBlur(small, (0, 0), sig) * (1 - wgt)
        bg = cv2.resize(bg, (ow, oh), interpolation=cv2.INTER_LINEAR)
        near = cv2.GaussianBlur(cv2.dilate(ms, kern2), (0, 0), 22)
        keep = np.maximum(m, cv2.resize(np.clip(near * 1.6, 0, 1), (ow, oh)))[..., None]
        enc.stdin.write(np.clip(img * keep + bg * (1 - keep), 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close()
    enc.wait()
    dec.wait()
    os.replace(str(dst) + '.tmp.mp4', dst)


def render_shots(p, plan, workers=3):
    write_lut(p.look, p.work / f'look_{p.look}.cube')
    need_matte = any(float(v) > 0 for v in p.blur.values())
    meta = matte(p, plan) if need_matte else None
    master = _load_matte(p, meta) if need_matte else None
    d = p.work / 'shots'
    d.mkdir(exist_ok=True)

    def one(sh):
        dst = d / f"{sh['take']}_{sh['cam']}_{sh['src_s']:.4f}_{sh['src_e']:.4f}.mp4"
        if not dst.exists():
            render_shot(p, sh, master, meta, dst)
        return dst

    with ThreadPoolExecutor(workers) as ex:
        return list(ex.map(one, plan['shots']))
