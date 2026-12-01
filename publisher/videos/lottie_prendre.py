"""Récupère une animation Lottie (.json ou .lottie), la vérifie et produit un aperçu de 6 images.
Usage : python publisher/videos/lottie_prendre.py <url ou fichier> <dossier_assets> <nom> [--nb]
Sortie : <dossier_assets>/<nom>.json + <nom>_apercu.png (6 images de l'animation, à REGARDER).
  --nb : convertit toutes les couleurs en niveaux de gris (palette noir et blanc de Roger).

Où chercher : lottiefiles.com (animations gratuites, licence Lottie Simple : usage commercial autorisé).
Sur la page d'une animation, « Download » > « Lottie JSON » (ou l'URL .json / .lottie publique).
Choisir : style plat, 1 ou 2 couleurs, sans texte, qui illustre UNE idée (micro, ampoule, téléphone, coche...)."""
import io
import json
import sys
import urllib.request
import zipfile
from pathlib import Path

src, dossier, nom = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
nb = '--nb' in sys.argv
if src.startswith('http'):
    raw = urllib.request.urlopen(urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
else:
    raw = Path(src).read_bytes()
if raw[:2] == b'PK':  # format .lottie = zip contenant animations/*.json
    z = zipfile.ZipFile(io.BytesIO(raw))
    raw = z.read(next(n for n in z.namelist() if n.startswith('animations/') and n.endswith('.json')))
d = json.loads(raw)
assert all(k in d for k in ('fr', 'op', 'layers')), 'ce fichier n\'est pas une animation Lottie'

textes, couleurs = [], []


def parcours(o):
    if isinstance(o, dict):
        if o.get('ty') == 5:
            textes.append(o.get('nm'))
        if o.get('ty') == 1 and isinstance(o.get('sc'), str) and len(o['sc']) == 7:  # calque uni (fond)
            r, g, b = (int(o['sc'][i:i + 2], 16) for i in (1, 3, 5))
            if nb:
                v = round(0.299 * r + 0.587 * g + 0.114 * b)
                o['sc'] = f'#{v:02x}{v:02x}{v:02x}'
            couleurs.append([r / 255, g / 255, b / 255])
        if o.get('ty') in ('fl', 'st') and isinstance(o.get('c', {}).get('k'), list):
            k = o['c']['k']
            if k and isinstance(k[0], (int, float)):
                if nb:
                    g = 0.299 * k[0] + 0.587 * k[1] + 0.114 * k[2]
                    k[0] = k[1] = k[2] = g
                couleurs.append(k[:3])
        for v in o.values():
            parcours(v)
    elif isinstance(o, list):
        for v in o:
            parcours(v)


parcours(d)
dossier.mkdir(parents=True, exist_ok=True)
dst = dossier / f'{nom}.json'
dst.write_text(json.dumps(d, separators=(',', ':')), encoding='utf-8')
sat = max((max(c) - min(c) for c in couleurs), default=0)
print(f'{dst}  durée {(d["op"] - d.get("ip", 0)) / d["fr"]:.1f} s, {d.get("w")}x{d.get("h")}, '
      f'saturation max {sat:.2f}{" (couleurs : refaire avec --nb)" if sat > 0.25 else ""}'
      f'{", CALQUES TEXTE : " + str(textes) + " (à éviter)" if textes else ""}')

# aperçu : 6 images de l'animation côte à côte
from playwright.sync_api import sync_playwright  # noqa: E402

lib = (Path(__file__).resolve().parent / 'assets' / 'lottie.min.js').resolve().as_uri()
page_html = (f'<html><body style="margin:0;background:#fff;display:flex">'
             + ''.join(f'<div id="a{i}" style="width:300px;height:300px"></div>' for i in range(6))
             + f'<script src="{lib}"></script><script>const D={json.dumps(d)};'
             'for(let i=0;i<6;i++){const a=lottie.loadAnimation({container:document.getElementById("a"+i),renderer:"svg",'
             'loop:false,autoplay:false,animationData:JSON.parse(JSON.stringify(D))});a.goToAndStop(a.totalFrames*i/6,true)}'
             '</script></body></html>')
tmp = dossier / f'_{nom}_apercu.html'
tmp.write_text(page_html, encoding='utf-8')
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1800, 'height': 300})
    pg.goto(tmp.resolve().as_uri())
    pg.wait_for_timeout(500)
    pg.screenshot(path=str(dossier / f'{nom}_apercu.png'))
    b.close()
tmp.unlink()
print(dossier / f'{nom}_apercu.png')
