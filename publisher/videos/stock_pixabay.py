"""Plans illustratifs et photos libres (Pixabay) pour les vidéos face caméra.

Usage :
  python publisher/videos/stock_pixabay.py chercher "working from home laptop" [--photos] [--n 8]
  python publisher/videos/stock_pixabay.py prendre <id> <dossier_assets_du_projet> <nom> [--photo]

Clé API lue dans le coffre de Windows (keyring, service « motivy », nom « pixabay ») ou dans PIXABAY_API_KEY ;
jamais affichée ni écrite dans un fichier. Licence Pixabay : gratuite, attribution non obligatoire
(on la note quand même dans <nom>_source.json).
"""
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

UA = {'User-Agent': 'Mozilla/5.0 motivy'}  # sans identifiant de navigateur, Pixabay répond 403


def cle():
    k = os.environ.get('PIXABAY_API_KEY')
    if not k:
        try:
            import keyring
            k = keyring.get_password('motivy', 'pixabay')
        except Exception:
            k = None
    if not k:
        sys.exit('Clé Pixabay absente : python -c "import keyring,getpass; '
                 'keyring.set_password(\'motivy\',\'pixabay\',getpass.getpass(\'Clé Pixabay : \'))"')
    return k


def api(photos=False, **params):
    url = f"https://pixabay.com/api/{'' if photos else 'videos/'}?" + urllib.parse.urlencode(dict(params, key=cle(), safesearch='true'))
    return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read())


def chercher(q, n=8, photos=False):
    for h in api(photos, q=q, per_page=max(3, n)).get('hits', []):
        if photos:
            print(f"{h['id']}\t{h['imageWidth']}x{h['imageHeight']}\t{h['tags']}\t{h['pageURL']}")
        else:
            v = h['videos'].get('large') or h['videos'].get('medium')
            print(f"{h['id']}\t{h['duration']} s\t{v.get('width')}x{v.get('height')}\t{h['tags']}\t{h['pageURL']}")


def prendre(id_, dossier, nom, photo=False):
    h = api(photo, id=id_)['hits'][0]
    dossier = Path(dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    if photo:
        out = dossier / f'{nom}.jpg'
        out.write_bytes(urllib.request.urlopen(urllib.request.Request(h['largeImageURL'], headers=UA), timeout=60).read())
    else:
        v = h['videos'].get('large') if h['videos'].get('large', {}).get('url') else h['videos']['medium']
        brut = dossier / f'{nom}_brut.mp4'
        brut.write_bytes(urllib.request.urlopen(urllib.request.Request(v['url'], headers=UA), timeout=120).read())
        out = dossier / f'{nom}.mp4'  # sans son, 30 i/s, H.264 : prêt pour le calque
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(brut), '-an', '-r', '30', '-c:v', 'libx264', '-crf', '18',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out)], check=True)
        brut.unlink(missing_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1', '-i', str(out), '-frames:v', '1', str(dossier / f'{nom}_apercu.jpg')])
    (dossier / f'{nom}_source.json').write_text(json.dumps({
        'source': h['pageURL'], 'auteur': h.get('user'), 'licence': 'Pixabay (gratuite, attribution non obligatoire)'},
        ensure_ascii=False, indent=1), encoding='utf-8')
    print(out)


if __name__ == '__main__':
    a = sys.argv
    if len(a) >= 3 and a[1] == 'chercher':
        chercher(a[2], int(a[a.index('--n') + 1]) if '--n' in a else 8, '--photos' in a)
    elif len(a) >= 5 and a[1] == 'prendre':
        prendre(a[2], a[3], a[4], '--photo' in a)
    else:
        sys.exit(__doc__)
