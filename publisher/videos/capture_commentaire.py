"""Prépare une capture de commentaire : recadrage sur le seul commentaire + floutage du nom et de la photo.
Usage : python publisher/videos/capture_commentaire.py <capture.png> <x0,y0,x1,y1> [<flou x0,y0,x1,y1> ...]
  - 1er rectangle : zone à garder (le commentaire seul, sans menu ni réactions), en pixels de la capture ;
  - rectangles suivants : zones à flouter (nom, photo de profil), en pixels de la capture d'origine.
Sortie : <capture>_floute.png + <capture>_apercu.jpg (à REGARDER avant de l'utiliser)."""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

src = Path(sys.argv[1])
box = tuple(int(v) for v in sys.argv[2].split(','))
im = Image.open(src).convert('RGB')
for r in sys.argv[3:]:
    b = tuple(int(v) for v in r.split(','))
    im.paste(im.crop(b).filter(ImageFilter.GaussianBlur(22)), b[:2])
out = im.crop(box)
dst = src.with_name(src.stem + '_floute.png')
out.save(dst)
out.convert('RGB').resize((out.width // 2, out.height // 2)).save(src.with_name(src.stem + '_apercu.jpg'))
print(dst)
