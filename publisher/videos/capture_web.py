"""Filme une page web (Playwright) pour l'utiliser en plan « navigateur » : le sujet DOIT se voir dans la vidéo.
Usage : python publisher/videos/capture_web.py <url> <sortie.mp4> [durée=8] [défilement_px=0] [--mobile]
Navigateur 1600x900, vidéo H.264 -g 1 prête pour un évènement {"type": "plan", "cadre": "navigateur", "url": ...}.
Aussi : <sortie>_apercu.jpg (à REGARDER : pas de bannière cookies, pas de donnée personnelle)."""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

MOBILE = '--mobile' in sys.argv  # écran de téléphone (plan « telephone ») au lieu du navigateur 1600x900
if MOBILE:
    sys.argv.remove('--mobile')
url, out = sys.argv[1], Path(sys.argv[2])
duree = float(sys.argv[3]) if len(sys.argv) > 3 else 8
scroll = int(sys.argv[4]) if len(sys.argv) > 4 else 0
tmp = Path(tempfile.mkdtemp())
with sync_playwright() as p:
    b = p.chromium.launch()
    if MOBILE:
        # pas d'enregistrement vidéo ici : Playwright filme en taille CSS (430 px) et remplit le reste en gris ;
        # on photographie plutôt chaque image en double résolution pendant un défilement doux (plus bas)
        ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, is_mobile=True, has_touch=True,
                            locale='fr-FR')
    else:
        ctx = b.new_context(viewport={'width': 1600, 'height': 900}, record_video_dir=str(tmp),
                            record_video_size={'width': 1600, 'height': 900}, locale='fr-FR')
    pg = ctx.new_page()
    pg.goto(url, wait_until='domcontentloaded', timeout=60000)
    for txt in ('Tout accepter', 'Accept all', 'Tout refuser', 'Reject all', "J'accepte", 'Accepter'):
        try:
            pg.get_by_role('button', name=txt).first.click(timeout=1500)
            break
        except Exception:
            pass
    pg.wait_for_timeout(3000)
    # fenêtres qui s'ouvrent par-dessus (pub, abonnement, newsletter) : Échap puis bouton de fermeture
    pg.keyboard.press('Escape')
    for sel in ('[aria-label*="lose" i]', '[aria-label*="ermer" i]', 'button:has-text("×")', '.modal .close', '[class*="close" i]'):
        try:
            el = pg.locator(sel).first
            if el.is_visible(timeout=300):
                el.click(timeout=800)
                pg.wait_for_timeout(400)
        except Exception:
            pass
    if MOBILE:  # 30 images/s, défilement adouci (entrée et sortie lentes), captures nettes en 860x1864
        pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
        n = int(duree * 30)
        for i in range(n):
            x = i / max(1, n - 1)
            pg.evaluate(f'window.scrollTo(0,{scroll * (3 * x * x - 2 * x * x * x):.1f})')
            pg.screenshot(path=str(tmp / f'f{i:04d}.png'))
        pg.screenshot(path=str(out.with_name(out.stem + '_apercu.jpg')), type='jpeg', quality=70)
        ctx.close()
        b.close()
        out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', str(tmp / 'f%04d.png'), '-vf', 'format=yuv420p',
                        '-c:v', 'libx264', '-crf', '17', '-g', '1', str(out)], check=True)
        shutil.rmtree(tmp, ignore_errors=True)
        print(out)
        sys.exit(0)
    pas = max(1, int(duree * 10))
    for i in range(pas):
        if scroll:
            pg.mouse.wheel(0, scroll / pas)
        pg.wait_for_timeout(100)
    pg.screenshot(path=str(out.with_name(out.stem + '_apercu.jpg')), type='jpeg', quality=70)
    vid = pg.video.path()
    ctx.close()
    b.close()
out.parent.mkdir(parents=True, exist_ok=True)
# on garde les dernières `duree` secondes (page chargée), en H.264 30 i/s, image clé partout
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid],
                         capture_output=True, text=True).stdout or duree)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(max(0, d - duree)), '-i', vid, '-an', '-vf', 'fps=30,format=yuv420p',
                '-c:v', 'libx264', '-crf', '18', '-g', '1', str(out)], check=True)
shutil.rmtree(tmp, ignore_errors=True)
print(out)
