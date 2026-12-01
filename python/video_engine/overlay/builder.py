"""Calque d'habillages : sous-titres mot à mot + scènes du projet, en composition HyperFrames.

Deux sorties à partir des mêmes scènes :
- `overlay` : fond transparent, sans vidéo ni son, rendu en suite d'images PNG puis posé par ffmpeg ;
- `preview` : avec la vidéo, les extraits et le son, pour relire dans le Studio.

Le fichier de scènes du projet est du Python exécuté avec ces fonctions à disposition :
at(mot, après), gfx(début, fin, id, html, js, hide, cls), sfx(t, fichier, volume), broll(t, fichier, durée, début),
callout(id, t0, t1, [(texte, t), ...]), ICON, HIDE, KEYWORDS, DUR_VIDEO, TOTAL, W, H.
"""
import html
import json
import re
import shutil
import unicodedata
from pathlib import Path

from ..config import PALETTES

HERE = Path(__file__).parent
SFX_DIR = Path.home() / '.claude/skills/media-use/audio/assets/sfx'
SFX_LEAD = {'whoosh.mp3': 0.24, 'whoosh-short.mp3': 0.2, 'pop.mp3': 0.11, 'click-soft.mp3': 0.045, 'click.mp3': 0.045,
            'impact-bass-1.mp3': 0.045, 'ping.mp3': 0.32, 'sparkle.mp3': 0.02, 'key-press.mp3': 0.07,
            'whoosh-cinematic.mp3': 1.1, 'chime.mp3': 0.42}
ICON = {
    'check': '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><path d="M14 24.5l7 7 13-14"/></svg>',
    'cross': '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><path d="M16 16l16 16M32 16L16 32"/></svg>',
    'bell': '<svg viewBox="0 0 48 48"><path d="M12 34V22a12 12 0 0 1 24 0v12l3 4H9z"/><path d="M20 42a4 4 0 0 0 8 0"/></svg>',
    'heart': '<svg viewBox="0 0 48 48"><path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z"/></svg>',
    'bubble': '<svg viewBox="0 0 48 48"><path d="M8 10h32v22H22l-9 7v-7H8z"/></svg>',
    'share': '<svg viewBox="0 0 48 48"><path d="M28 9l12 11-12 11v-6c-10 0-16 3-21 11 1-11 7-19 21-20z"/></svg>',
    'users': '<svg viewBox="0 0 48 48"><circle cx="18" cy="16" r="7"/><path d="M5 40c0-8 6-13 13-13s13 5 13 13"/><path d="M31 9a7 7 0 0 1 0 14M35 28c5 1.5 8 5.5 8 12"/></svg>',
    'door': '<svg viewBox="0 0 48 48"><path d="M14 34L34 14M18 14h16v16"/><rect x="6" y="6" width="36" height="36" rx="6"/></svg>',
    'spark': '<svg viewBox="0 0 48 48"><path d="M24 6c1.6 9.2 5 12.7 14 14.5-9 1.8-12.4 5.3-14 14.5-1.6-9.2-5-12.7-14-14.5 9-1.8 12.4-5.3 14-14.5z"/></svg>',
    'shield': '<svg viewBox="0 0 48 48"><path d="M24 5l15 6v11c0 10-6.5 17-15 21C15.5 39 9 32 9 22V11z"/><path d="M17 24l5 5 9-10"/></svg>',
    'bulb': '<svg viewBox="0 0 48 48"><path d="M17 31a12 12 0 1 1 14 0v5H17z"/><path d="M19 42h10"/></svg>',
}


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r"[^a-z0-9']", '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


class Overlay:
    def __init__(self, p, plan):
        self.p, self.plan = p, plan
        self.words = plan['words']
        self.dur = plan['duration']
        self.total = round(self.dur + p.tail, 3)
        self.gfx_list, self.sfx_list, self.broll_list, self.hide = [], [], [], []
        self.screen_list = []
        self.ns = {}

    # ------------------------------------------------------------ fonctions offertes aux scènes
    def at(self, word, after=0.0, end=False):
        k = norm(word)
        for w in self.words:
            if w['s'] >= after - 1e-6 and norm(w['w']).startswith(k):
                return round(w['e'] if end else w['s'], 3)
        raise ValueError(f'mot introuvable dans la transcription : « {word} » après {after} s')

    def gfx(self, start, end, gid, body, js, hide=False, cls=''):
        if end <= start:
            raise ValueError(f'habillage {gid} : fin ({end}) avant le début ({start})')
        self.gfx_list.append((round(start, 3), round(end, 3), gid, body, js, cls))
        if hide:
            self.hide.append((start, end))

    def sfx(self, t, name, vol=0.35, media=0.0, lead=None):
        off = SFX_LEAD.get(name, 0) if lead is None else lead
        self.sfx_list.append((round(max(0, t - off), 3), name, vol, media))

    def broll(self, t, clip, dur=2.2, ms=0.6, whoosh=True):
        clip = f'b{clip}.mp4' if isinstance(clip, int) else clip
        self.broll_list.append((round(t, 3), dur, clip, ms))
        if whoosh:
            self.sfx(t, 'whoosh-short.mp3', 0.14)

    def screen(self, t, clip, dur, ms=0.0, rect=(60, 330, 960, 928), zoom=None, title=''):
        """Capture d'écran incrustée par ffmpeg à taille native dans une fenêtre de navigateur dessinée par le calque.
        zoom = (début, fin, facteur, fx, fy) en secondes relatives au plan : poussée lissée vers le point (fx, fy)."""
        x, y, w, h = rect
        self.screen_list.append(dict(t=round(t, 3), d=dur, clip=clip, ms=ms, rect=list(rect), zoom=zoom))
        k = len(self.screen_list) - 1
        self.gfx(t, t + dur, f'g-scr{k}', f'''
  <div class="scr" id="scr{k}" style="left:{x}px;top:{y - 58}px;width:{w}px;height:{h + 58}px">
    <div class="scr-bar"><i></i><i></i><i></i><span class="scr-url">{title}</span></div></div>''', f'''
  tl.fromTo('#scr{k}', {{opacity: 0}}, {{opacity: 1, duration: 0.25, ease: 'power2.out'}}, {t});
  tl.to('#scr{k}', {{opacity: 0, duration: 0.25, ease: 'power2.in'}}, {t + dur - 0.25});''')
        self.sfx(t, 'whoosh-short.mp3', 0.14)

    def callout(self, gid, t0, t1, lines, accent_last=True, pos='mid'):
        h = ''.join(f'<div class="cl{" acc" if accent_last and j == len(lines) - 1 else ""}" id="{gid}{j}">{l}</div>'
                    for j, (l, _) in enumerate(lines))
        js = ' '.join(f"slamIn('#{gid}{j}', {tj - 0.08});" for j, (_, tj) in enumerate(lines))
        self.gfx(t0 - 0.1, t1, gid, f'<div class="callout {pos}">{h}</div>', js + f" leave('#{gid} .callout', {t1 - 0.35});")
        for _, tj in lines:
            self.sfx(tj, 'pop.mp3', 0.16)

    def run_scenes(self):
        W, H = self.p.size
        ns = dict(at=self.at, gfx=self.gfx, sfx=self.sfx, broll=self.broll, screen=self.screen, callout=self.callout, norm=norm, ICON=ICON,
                  HIDE=self.hide, DUR_VIDEO=self.dur, TOTAL=self.total, W=W, H=H, PUNCH=[], KEYWORDS=set(), PLAN=self.plan)
        code = (self.p.root / self.p.scenes).read_text(encoding='utf-8')
        exec(compile(code, str(self.p.root / self.p.scenes), 'exec'), ns)
        self.ns = ns

    # ------------------------------------------------------------ sous-titres
    def captions(self):
        portrait = self.p.format == '9:16'
        maxw, maxc = (3, 16) if portrait else (5, 30)
        kws = self.ns.get('KEYWORDS', set())
        out, cur = [], []
        for w in self.words:
            if any(a - 0.05 <= w['s'] < b for a, b in self.hide):
                if cur:
                    out.append(cur)
                    cur = []
                continue
            if cur:
                gap = w['s'] - cur[-1]['e']
                chars = sum(len(x['w']) + 1 for x in cur) + len(w['w'])
                if (len(cur) >= maxw or chars > maxc or gap > 0.4 or (cur[-1]['w'][-1] in '.?!,' and len(cur) >= 2)
                        or w['role'] != cur[-1]['role'] or w['s'] < cur[-1]['s'] or cur[-1]['w'][-1] in '.?!'):
                    out.append(cur)
                    cur = []
            cur.append(w)
        if cur:
            out.append(cur)
        res = []
        for k, c in enumerate(out):
            s = c[0]['s'] - 0.04
            nxt = out[k + 1][0]['s'] - 0.04 if k + 1 < len(out) else c[-1]['e'] + 0.5
            e = min(nxt, c[-1]['e'] + 0.6)
            for a, b in self.hide:
                if s < a < e:
                    e = a
            res.append(dict(s=round(s, 3), e=round(e, 3),
                            words=[dict(w=x['w'], s=round(x['s'], 3), kw=norm(x['w']) in kws) for x in c]))
        return res

    # ------------------------------------------------------------ composition
    def write(self, mode):
        """mode = 'overlay' (transparent, sans médias) ou 'preview' (avec vidéo et son)."""
        p = self.p
        W, H = p.size
        out = p.work / mode
        (out / 'assets').mkdir(parents=True, exist_ok=True)
        (out / 'hyperframes.json').write_text(json.dumps({'paths': {'assets': 'assets'}, 'media': {'autoProxy': True}}))
        src_assets = p.root / 'assets'
        if src_assets.exists():
            shutil.copytree(src_assets, out / 'assets', dirs_exist_ok=True)
        for f in ('Fredoka.ttf', 'Geist.ttf', 'IBMPlexMono-Medium.ttf', 'PlusJakartaSans.ttf'):
            src = HERE.parent.parent / 'fonts' / f
            if src.exists():
                (out / 'assets' / 'fonts').mkdir(exist_ok=True)
                shutil.copy(src, out / 'assets' / 'fonts' / f)
        caps = self.captions()
        cap_html = ''.join(
            f'<div class="cap" id="cap{i}">'
            + ' '.join(f'<span class="w{" kw" if w["kw"] else ""}">{html.escape(w["w"])}</span>' for w in c['words'])
            + '</div>' for i, c in enumerate(caps))
        gfx_html, gfx_js = [], []
        for k, (s, e, gid, body, js, cls) in enumerate(self.gfx_list):
            z = 4 if cls == 'under-cam' else (30 if cls == 'over' else 20)
            gfx_html.append(f'<div id="{gid}" class="clip gfx {cls}" data-start="{s}" data-duration="{round(e - s, 3)}" '
                            f'data-track-index="{10 + k}" style="z-index:{z}">{body}</div>')
            gfx_js.append(js)
        media = ''
        if mode == 'preview':
            shutil.copy(p.work / 'aroll.mp4', out / 'assets' / 'aroll.mp4')
            media = (f'<div id="cam"><div id="camzoom"><div id="campunch"><video id="aroll" class="clip" src="assets/aroll.mp4" '
                     f'data-start="0" data-duration="{self.dur}" data-track-index="0" playsinline data-has-audio="true"></video>'
                     f'</div></div></div>')
            for k, (t, d, f, ms) in enumerate(self.broll_list):
                media += (f'<div class="brw"><video id="br{k}" class="clip" src="assets/broll/{f}" data-start="{t}" '
                          f'data-duration="{d}" data-media-start="{ms}" data-track-index="{200 + k}" muted playsinline></video></div>')
            for k, sc in enumerate(self.screen_list):
                x, y, w, h = sc['rect']
                media += (f'<video id="sv{k}" class="clip" src="assets/screens/{sc["clip"]}" data-start="{sc["t"]}" '
                          f'data-duration="{sc["d"]}" data-media-start="{sc["ms"]}" data-track-index="{300 + k}" muted playsinline '
                          f'style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;object-fit:cover"></video>')
        palette = ' '.join(f'{k}: {v};' for k, v in PALETTES[p.palette].items())
        css = ((HERE / 'style.css').read_text(encoding='utf-8')
               + (HERE / f"format_{p.format.replace(':', 'x')}.css").read_text(encoding='utf-8')
               + f'\n      :root {{ {palette} }}\n')
        if mode == 'overlay':
            css += '      html, body, #root { background: transparent !important; } #grain, #scrim { display: none; }\n'
        extra_css = p.root / 'scenes.css'
        if extra_css.exists():
            css += extra_css.read_text(encoding='utf-8')
        caps_js = json.dumps([dict(s=c['s'], e=c['e'], w=[x['s'] for x in c['words']]) for c in caps])
        doc = f'''<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
{css}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{self.total}" data-width="{W}" data-height="{H}">
      {media}
      <div id="scrim"></div>
      <div id="grain"></div>
      {''.join(gfx_html)}
      <div id="captions">{cap_html}</div>
    </div>
    <script>
      const CAPS = {caps_js};
      const TOTAL = {self.total};
{(HERE / 'runtime.js').read_text(encoding='utf-8')}
      {' '.join(gfx_js)}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
        (out / 'index.html').write_text(doc, encoding='utf-8')
        meta = dict(total=self.total, duration=self.dur, sfx=self.sfx_list, broll=self.broll_list, screens=self.screen_list, captions=len(caps),
                    graphics=len(self.gfx_list))
        (p.work / 'overlay_meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')
        return out, meta


def build(p, plan, modes=('overlay',)):
    ov = Overlay(p, plan)
    ov.run_scenes()
    return [ov.write(m) for m in modes]
