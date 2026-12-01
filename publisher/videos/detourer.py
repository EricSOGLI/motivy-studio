"""Détoure une vraie photo d'objet (fond transparent) pour la scène « objets ».
Usage : python publisher/videos/detourer.py <url ou fichier> <dossier_assets> <nom>
Sortie : <dossier_assets>/<nom>_detoure.png (recadré au plus près) + <nom>_apercu.jpg sur damier, à REGARDER.

Sources libres de droits (à préférer dans cet ordre) :
  - Pexels (pexels.com), Pixabay (pixabay.com), Unsplash (unsplash.com) : usage commercial gratuit, sans attribution ;
  - Wikimedia Commons : vérifier la licence (CC0 / CC BY : citer l'auteur dans la description si CC BY).
Choisir une photo de l'objet seul, sur fond uni, de face, bien nette. Jamais de marque inventée ni de prix inventé."""
import io
import sys
import urllib.request
from pathlib import Path

from PIL import Image
from rembg import new_session, remove

src, dossier, nom = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
if src.startswith('http'):
    req = urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'})
    data = urllib.request.urlopen(req, timeout=60).read()
else:
    data = Path(src).read_bytes()
im = Image.open(io.BytesIO(data)).convert('RGB')
im.thumbnail((1600, 1600))
out = remove(im, session=new_session('isnet-general-use'), alpha_matting=True)
out = out.crop(out.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox())
dossier.mkdir(parents=True, exist_ok=True)
dst = dossier / f'{nom}_detoure.png'
out.save(dst)
# aperçu sur damier pour vérifier le détourage à l'œil
dam = Image.new('RGB', out.size, '#ffffff')
for y in range(0, out.height, 32):
    for x in range((y // 32 % 2) * 32, out.width, 64):
        dam.paste('#dddddd', (x, y, x + 32, y + 32))
dam.paste(out, mask=out.getchannel('A'))
dam.thumbnail((600, 600))
dam.save(dossier / f'{nom}_apercu.jpg')
print(dst, out.size)
