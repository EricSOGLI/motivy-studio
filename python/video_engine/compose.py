"""Assemblage par ffmpeg : A-roll (plans + voix), puis vidéo finale (extraits + calque + musique + effets sonores).

Remplace le rendu « tout dans le navigateur » : seul le calque d'habillages passe par HyperFrames.
"""
import json
import subprocess

from .overlay.builder import SFX_DIR

FPS = 30


def aroll(p, plan):
    """Plans étalonnés bout à bout + voix nettoyée, micro-fondus aux coupes. Écrit work/aroll.mp4."""
    shots = plan['shots']
    ow, oh = p.size
    args, fc, n = ['ffmpeg', '-v', 'error', '-y'], [], len(shots)
    for sh in shots:
        args += ['-i', str(p.work / 'shots' / f"{sh['take']}_{sh['cam']}_{sh['src_s']:.4f}_{sh['src_e']:.4f}.mp4")]
    tids = [t.id for t in p.takes]
    for t in tids:
        args += ['-i', str(p.work / f'voice_{t}.wav')]
    for i, sh in enumerate(shots):
        frames = round((sh['src_e'] - sh['src_s']) * FPS)
        d = frames / FPS
        fc.append(f'[{i}:v]trim=end_frame={frames},setpts=PTS-STARTPTS,fps={FPS},scale={ow}:{oh},setsar=1[v{i}]')
        fc.append(f"[{n + tids.index(sh['take'])}:a]atrim=start={sh['src_s']:.4f}:duration={d:.5f},asetpts=PTS-STARTPTS,"
                  f'afade=t=in:d=0.012,afade=t=out:st={d - 0.015:.5f}:d=0.015[a{i}]')
    fc.append(''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]')
    script = p.work / 'aroll_filter.txt'
    script.write_text(';'.join(fc), encoding='utf-8')
    args += ['-/filter_complex', str(script), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'fast',
             '-crf', '16', '-g', '15', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', str(p.work / 'aroll.mkv')]
    subprocess.run(args, check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p.work / 'aroll.mkv'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                    '-movflags', '+faststart', str(p.work / 'aroll.mp4')], check=True)
    return p.work / 'aroll.mkv'


def final(p, meta, out, crf=20):
    """Vidéo finale. Musique creusée sous la voix (compression déclenchée par la voix), mixage à -14 LUFS."""
    ow, oh = p.size
    total = meta['total']
    args = ['ffmpeg', '-v', 'error', '-stats', '-y', '-i', str(p.work / 'aroll.mkv'),
            '-framerate', str(FPS), '-i', str(p.work / 'overlay_frames' / 'frame_%06d.png'),
            '-i', str(p.work / 'music.wav')]
    fc = [f'[0:v]tpad=stop_mode=clone:stop_duration={p.tail}[base0]']
    cur, idx = 'base0', 3
    for k, (t, d, f, ms) in enumerate(meta['broll']):
        args += ['-ss', f'{ms:.3f}', '-t', f'{d:.3f}', '-i', str(p.root / 'assets' / 'broll' / f)]
        fc.append(f'[{idx}:v]scale={ow}:{oh}:force_original_aspect_ratio=increase,crop={ow}:{oh},fps={FPS},'
                  f'setpts=PTS-STARTPTS+{t}/TB[b{k}]')
        fc.append(f"[{cur}][b{k}]overlay=eof_action=pass:enable='between(t,{t},{t + d})'[base{k + 1}]")
        cur = f'base{k + 1}'
        idx += 1
    for k, sc in enumerate(meta.get('screens', [])):
        t, d, (x, y, w, h) = sc['t'], sc['d'], sc['rect']
        args += ['-ss', f"{sc['ms']:.3f}", '-t', f'{d:.3f}', '-i', str(p.root / 'assets' / 'screens' / sc['clip'])]
        zf = 'scale=iw:ih'
        if sc.get('zoom'):
            a, b, z, fx, fy = sc['zoom']
            u = f"clip((t-{a})/{b - a},0,1)"
            zz = f"(1+{z - 1}*({u})*({u})*(3-2*{u}))"
            zf = (f"scale=w='trunc({w}*{zz}/2)*2':h='trunc({h}*{zz}/2)*2':eval=frame:flags=lanczos,"
                  f"crop={w}:{h}:x='(iw-{w})*{fx}':y='(ih-{h})*{fy}'")
        fc.append(f"[{idx}:v]fps={FPS},setpts=PTS-STARTPTS,scale={w}:{h},{zf},format=yuva420p,"
                  f"fade=in:st=0:d=0.25:alpha=1,fade=out:st={d - 0.25:.3f}:d=0.25:alpha=1,setpts=PTS+{t}/TB[s{k}]")
        fc.append(f"[{cur}][s{k}]overlay={x}:{y}:eof_action=pass:enable='between(t,{t},{t + d})'[sbase{k}]")
        cur = f'sbase{k}'
        idx += 1
    fc.append(f'[{cur}][1:v]overlay=format=auto:shortest=0,format=yuv420p[vout]')
    # Son : voix, musique creusée sous la voix, effets sonores
    fc.append('[0:a]apad,asplit=2[voice][key]')
    lvl = p.music.get('level', 0.32)
    fc.append(f'[2:a]volume={lvl},afade=t=out:st={total - 2.5}:d=2.5[mus]')
    fc.append('[mus][key]sidechaincompress=threshold=0.04:ratio=6:attack=25:release=350:makeup=1[duck]')
    mix = ['[voice]', '[duck]']
    for k, (t, f, vol, ms) in enumerate(meta['sfx']):
        args += ['-ss', f'{ms:.3f}', '-i', str(SFX_DIR / f)]
        delay = int(t * 1000)
        fc.append(f'[{idx}:a]volume={vol},adelay={delay}|{delay},apad[s{k}]')
        mix.append(f'[s{k}]')
        idx += 1
    fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,atrim=0:{total},"
              f'loudnorm=I=-14:TP=-1.5:LRA=9[aout]')
    script = p.work / 'final_filter.txt'
    script.write_text(';\n'.join(fc), encoding='utf-8')
    args += ['-/filter_complex', str(script), '-map', '[vout]', '-map', '[aout]', '-t', str(total),
             '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-r', str(FPS),
             '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', str(out)]
    subprocess.run(args, check=True)
    return out


def probe(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration',
                        '-of', 'json', str(path)], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)
