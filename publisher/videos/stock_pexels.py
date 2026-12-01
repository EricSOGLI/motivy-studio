"""Plans illustratifs libres (Pexels) pour les vidéos face caméra.

Usage :
  python publisher/videos/stock_pexels.py chercher "person working laptop at home" [--n 8]
  python publisher/videos/stock_pexels.py prendre <id_video> <dossier_assets_du_projet> <nom>

La clé API est lue dans le coffre de Windows (keyring, service « motivy », nom « pexels ») ou dans la variable
d'environnement PEXELS_API_KEY ; elle n'est jamais affichée ni écrite dans un fichier.
Licence Pexels : utilisation gratuite, attribution non obligatoire (on la note quand même dans <nom>_source.json).
"""
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

API = 'https://api.pexels.com/videos'


def cle():
    k = os.environ.get('PEXELS_API_KEY')
    if not k:
        try:
            import keyring
            k = keyring.get_password('motivy', 'pexels')
        except Exception:
            k = None
    if not k:
        sys.exit('Clé Pexels absente : python -c "import keyring,getpass; '
                 'keyring.set_password(\'motivy\',\'pexels\',getpass.getpass(\'Clé Pexels : \'))"')
    return k


def get(url):
    req = urllib.request.Request(url, headers={'Authorization': cle(), 'User-Agent': 'motivy/1.0'})
    return json.loads(urllib.request.urlopen(req, timeout=30).read())


def chercher(q, n=8):
    d = get(f'{API}/search?' + urllib.parse.urlencode({'query': q, 'per_page': n, 'size': 'medium'}))
    for v in d.get('videos', []):
        f = max(v['video_files'], key=lambda x: (x.get('height') or 0) * (x.get('width') or 0))
        print(f"{v['id']}\t{v['duration']} s\t{f.get('width')}x{f.get('height')}\t{v['url']}\timage : {v['image']}")


def prendre(vid, dossier, nom):
    v = get(f'{API}/videos/{vid}')
    fichiers = [f for f in v['video_files'] if (f.get('height') or 0) >= 720 and f.get('file_type') == 'video/mp4']
    f = min(fichiers or v['video_files'], key=lambda x: abs((x.get('height') or 0) - 1080))
    dossier = Path(dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    brut = dossier / f'{nom}_brut.mp4'
    urllib.request.urlretrieve(f['link'], brut)
    out = dossier / f'{nom}.mp4'  # sans son, 30 i/s, H.264 : prêt pour le calque
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(brut), '-an', '-r', '30', '-c:v', 'libx264', '-crf', '18',
                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out)], check=True)
    brut.unlink(missing_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1', '-i', str(out), '-frames:v', '1', str(dossier / f'{nom}_apercu.jpg')])
    (dossier / f'{nom}_source.json').write_text(json.dumps({
        'source': v['url'], 'auteur': v.get('user', {}).get('name'), 'licence': 'Pexels (gratuite, attribution non obligatoire)',
        'duree': v['duration']}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(out)


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'chercher':
        chercher(sys.argv[2], int(sys.argv[sys.argv.index('--n') + 1]) if '--n' in sys.argv else 8)
    elif len(sys.argv) == 5 and sys.argv[1] == 'prendre':
        prendre(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        sys.exit(__doc__)
