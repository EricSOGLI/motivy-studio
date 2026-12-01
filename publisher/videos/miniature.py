"""Miniatures d'une vidéo face caméra, dans le style du montage (3 formats).

Usage : python publisher/videos/miniature.py <config.json>
Config : portrait (PNG détouré), sortie (dossier), couleur, tag, ligne (1re ligne du titre),
surligne (mot surligné), sous (HTML, <br> autorisé), et au choix :
  fond  : photo floutée sous un dégradé de la couleur (style AS World Tech) ;
  sombre: couleur de fond unie avec halo de la couleur (style WhatMedia), + logo (SVG ou image, option).
"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
F = (ROOT / 'assets' / 'fonts').as_uri()
cfg = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
out = Path(cfg['sortie'])
out.mkdir(parents=True, exist_ok=True)
C = cfg.get('couleur', '#872323')
portrait = Path(cfg['portrait']).resolve().as_uri()
FORMATS = {  # nom: (largeur, hauteur, taille titre, hauteur portrait, position texte)
    'miniature_16x9': (1920, 1080, 128, 900, 'left:110px;top:150px;width:1050px'),
    'miniature_carre': (1080, 1080, 104, 560, 'left:70px;top:80px;width:940px'),
    'miniature_4x5': (1080, 1350, 112, 660, 'left:70px;top:90px;width:940px'),
    # couverture TikTok / Reels : texte dans la bande centrale 3:4 (grille du profil), sous les onglets
    'miniature_9x16': (1080, 1920, 136, 880, 'left:70px;top:330px;width:940px'),
}
FORMATS = {k: v for k, v in FORMATS.items() if not cfg.get('formats') or k.split('_', 1)[1] in cfg['formats']}
if cfg.get('fond'):
    fond = Path(cfg['fond']).resolve().as_uri()
    BG = (f".bg{{position:absolute;inset:-40px;background:url({fond}) center/cover;filter:blur(14px) brightness(.5) saturate(.9)}}"
          f".tint{{position:absolute;inset:0;background:linear-gradient(100deg,{C} 0%,{C}d9 38%,rgba(20,6,6,.25) 75%)}}")
    TAG = f"background:#fff;color:{C}"
    HL = f"background:#fff;color:{C}"
else:
    s = cfg.get('sombre', '#0B0F1A')
    BG = (f".bg{{position:absolute;inset:0;background:radial-gradient(70% 90% at 78% 30%,{cfg.get('halo', C + '66')},transparent 70%),"
          f"radial-gradient(50% 60% at 0% 100%,{C}26,transparent 70%),{s}}}"
          f".tint{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),"
          f"linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:80px 80px}}")
    TAG = f"background:{C};color:{cfg.get('texte_surligne', '#fff')}"
    HL = f"background:{C};color:{cfg.get('texte_surligne', '#fff')}"
logo = ''
if cfg.get('logo'):
    lp = Path(cfg['logo'])
    logo = lp.read_text(encoding='utf-8') if lp.suffix == '.svg' else f'<img src="{lp.resolve().as_uri()}">'

for name, (w, h, fs, ph, pos) in FORMATS.items():
    html = f"""<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:G;src:url({F}/Inter.woff2) format('woff2');font-weight:100 900}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:{w}px;height:{h}px;overflow:hidden;position:relative;background:#140606;color:#fff;font-family:G}}
{BG}
.txt{{position:absolute;{pos}}}
.tag{{display:inline-flex;align-items:center;gap:14px;font:700 26px G;letter-spacing:.12em;{TAG};padding:8px 14px}}
.tag svg,.tag img{{width:34px;height:34px}}
h1{{margin-top:34px;font:900 {fs}px/.98 G;letter-spacing:-.045em;text-shadow:0 6px 30px rgba(0,0,0,.25)}}
h1 span{{display:block}}
.hl{{display:inline-block;{HL};padding:6px 18px 0;margin-top:14px}}
.sub{{margin-top:30px;font:500 {int(fs * .3)}px/1.25 G;opacity:.95}}
.me{{position:absolute;right:{int(w * .03)}px;bottom:0;height:{ph}px;
 filter:drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 20px 50px rgba(0,0,0,.5))}}
</style><div class="bg"></div><div class="tint"></div>
<img class="me" src="{portrait}">
<div class="txt"><div class="tag">{logo}{cfg['tag']}</div>
<h1><span>{cfg['ligne']}</span><span class="hl">{cfg['surligne']}</span></h1>
<div class="sub">{cfg['sous']}</div></div>"""
    f = out / '_tmp.html'
    f.write_text(html, encoding='utf-8')
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.goto(f.resolve().as_uri())
        pg.wait_for_timeout(800)
        pg.screenshot(path=str(out / f'{name}.png'))
        b.close()
    f.unlink()
print('ok')
