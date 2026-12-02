"""Reçoit les vidéos de l'iPhone sur le PC, par le Wi-Fi (même réseau).
Usage : python publisher/videos/recevoir.py [dossier=~/Videos/Motivy] [port=8790]
Affiche un lien + un QR code (fichier recevoir_qr.png ouvert à l'écran). Sur l'iPhone : ouvrir le lien dans Safari,
choisir les vidéos (« Taille réelle » si iOS le propose, pour garder la qualité 4K), envoyer.
Sécurité : le lien contient un code secret à usage de cette session ; seul l'envoi de fichiers est possible,
dans le seul dossier choisi. Arrêter avec Ctrl+C quand les vidéos sont arrivées."""
import hmac
import os
import re
import secrets
import socket
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

DOSSIER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Videos' / 'Motivy'
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8790
CODE = secrets.token_urlsafe(12)
MAX = 8 * 1024 ** 3  # 8 Go par fichier
VIDEOS = {'.mov', '.mp4', '.m4v', '.hevc', '.mkv', '.webm', '.avi', '.3gp'}  # seules les vidéos sont acceptées

PAGE = """<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Envoyer vers le PC</title>
<style>body{font:17px -apple-system,system-ui,sans-serif;margin:0;padding:28px 20px;background:#0b0b0b;color:#fff}
h1{font-size:26px;margin:0 0 6px}p{color:#aaa;margin:0 0 24px}
label{display:block;background:#fff;color:#000;text-align:center;font-weight:700;padding:18px;border-radius:16px}
input{display:none}.f{margin-top:18px;padding:14px;border-radius:12px;background:#1a1a1a}
.b{height:8px;border-radius:4px;background:#333;margin-top:8px;overflow:hidden}.b i{display:block;height:100%;width:0;background:#4be08a}
.ok{color:#4be08a}.ko{color:#ff6b6b}</style></head><body>
<h1>Envoyer vers le PC</h1><p>Les vidéos arrivent dans « __DOSSIER__ ». Garde l'écran allumé pendant l'envoi.</p>
<label>Choisir des vidéos<input id="f" type="file" multiple accept="video/*,image/*"></label><div id="l"></div>
<script>
const f=document.getElementById('f'),l=document.getElementById('l');
f.onchange=async()=>{for(const file of f.files){await envoie(file)}};
function envoie(file){return new Promise(r=>{
 const d=document.createElement('div');d.className='f';d.innerHTML=`<div>${file.name} · ${(file.size/1e6).toFixed(0)} Mo</div><div class="b"><i></i></div><div class="s"></div>`;l.appendChild(d);
 const x=new XMLHttpRequest();x.open('PUT','/__CODE__/envoi');x.setRequestHeader('X-Nom',encodeURIComponent(file.name));
 x.upload.onprogress=e=>{d.querySelector('i').style.width=(100*e.loaded/e.total)+'%'};
 x.onload=()=>{const s=d.querySelector('.s');if(x.status==200){s.className='s ok';s.textContent='Reçu sur le PC : '+x.responseText}else{s.className='s ko';s.textContent='Échec : '+x.responseText}r()};
 x.onerror=()=>{d.querySelector('.s').className='s ko';d.querySelector('.s').textContent='Connexion perdue';r()};x.send(file)})}
</script></body></html>"""


def nom_sur(nom):
    nom = re.sub(r'[^\w.\- ]', '_', Path(nom).name).strip() or 'video.mov'
    cible = DOSSIER / nom
    i = 1
    while cible.exists():
        cible = DOSSIER / f'{Path(nom).stem}_{i}{Path(nom).suffix}'
        i += 1
    return cible


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _rep(self, code, txt, ctype='text/plain; charset=utf-8'):
        b = txt.encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if hmac.compare_digest(self.path, f'/{CODE}'):
            return self._rep(200, PAGE.replace('__CODE__', CODE).replace('__DOSSIER__', str(DOSSIER)),
                             'text/html; charset=utf-8')
        self._rep(404, 'introuvable')

    def do_PUT(self):
        if not hmac.compare_digest(self.path, f'/{CODE}/envoi'):
            return self._rep(403, 'lien invalide')
        n = int(self.headers.get('Content-Length', 0))
        if not 0 < n <= MAX:
            return self._rep(413, 'taille refusée')
        nom = unquote(self.headers.get('X-Nom', 'video.mov'))
        if Path(nom).suffix.lower() not in VIDEOS:
            return self._rep(415, 'seules les vidéos sont acceptées')
        cible = nom_sur(nom)
        tmp = cible.with_name(cible.name + '.part')
        reste = n
        with open(tmp, 'wb') as out:
            while reste:
                bloc = self.rfile.read(min(4 * 1024 ** 2, reste))
                if not bloc:
                    break
                out.write(bloc)
                reste -= len(bloc)
        if reste:
            tmp.unlink(missing_ok=True)
            return self._rep(400, 'envoi incomplet')
        os.replace(tmp, cible)
        print(f'  reçu : {cible.name} ({n / 1e6:.0f} Mo)', flush=True)
        print(f'RECU: {cible}', flush=True)  # lu par l'app Motivy Desktop
        self._rep(200, cible.name)


def ip_locale():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        return s.getsockname()[0]
    finally:
        s.close()


if __name__ == '__main__':
    DOSSIER.mkdir(parents=True, exist_ok=True)
    url = f'http://{ip_locale()}:{PORT}/{CODE}'
    print(f'URL: {url}', flush=True)
    print(f'Lien à ouvrir sur l\'iPhone (même Wi-Fi) :\n  {url}\nDossier : {DOSSIER}\nCtrl+C pour arrêter.', flush=True)
    try:
        import qrcode
        f = Path(os.environ.get('MOTIVY_QR_OUT') or Path(__file__).with_name('recevoir_qr.png'))
        qrcode.make(url).save(f)
        if not os.environ.get('MOTIVY_NO_OPEN'):
            os.startfile(f)
    except Exception:
        pass
    # n'écoute que sur l'adresse du Wi-Fi (pas sur les autres cartes réseau du PC)
    ThreadingHTTPServer((ip_locale(), PORT), H).serve_forever()
