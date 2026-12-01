# Guide Motion Design Pur & Avatar 3D Lip-Sync (HyperFrames)

Ce guide complète `GUIDE_MONTAGE_AGENT.md` pour **les vidéos 100 % motion design ou musicales** (sans rush face-caméra parlé, ex. parodies, explainers visuels, promos, clips statut WhatsApp).
Pour les vidéos face-caméra classiques, continuer à utiliser `tuto_vertical.py` + `parole_overlay.html` (le noyau verrouillé reste intact).

**Projet modèle validé :** `videos/claudes-plan/` (`act1-hook-plan.html` à `act4-md-still.html` + `index.html`).

---

## 1. Grammaire Motion Design (issue du reverse engineering)

1. **Typo cinétique = visuel principal (zéro boîte de sous-titres en bas) :**
   - Aucun bandeau de sous-titre redondant répété en bas.
   - Les mots chantés ou prononcés sont eux-mêmes mis en scène au rythme exact du son (`stt` / temps syllabiques).
   - Mélanger les graisses sur une même phrase : mots de liaison en **Inter 400** clair/sobre, mots d'impact en **Archivo Black** (droite, **0 % italique**) avec halo ou **bloc surligneur animé `scaleX(0→1)`**.
   - Terminologie code/terminal en **JetBrains Mono**.
2. **Caméra 2.5D/3D continue au lieu de diapos empilées (« anti-Canva ») :**
   - Regrouper la vidéo en **3 à 4 Actes continus** (`perspective: 1200px`), chacun couvrant 2+ temps forts reliés par un mouvement de caméra (`pan`, `rotateY`, zoom dans un bouton, dézoom grand angle) guidé par une **courbe / ruban SVG continu**.
   - **Zéro fond à grille carrée** : préférer des halos radiaux sombres (`#080A0F` + lueur corail `#FF6B47`) alternés avec du papier studio chaud (`#FAF8F3 → #CFC9BE`).
3. **Transitions physiques & accessoires réutilisables :**
   - Plongée caméra dans un bouton vers iris circulaire (`act1 → act2`).
   - **Polaroïd accroché par un trombone SVG sur fil pointillé** avec oscillation pendulaire (`act2`).
   - Volets horizontaux qui claquent puis **œil SVG + faisceau laser** et tremblement d'impact (`act2 → act3`).
   - **Wipe polygonal diagonal** (`clip-path: polygon(...)`) puis poursuite latérale (`act3`).
   - Cartes en verre 3D à reflet tournant (`@property --angle` CSS) en cascade (`act4`).
4. **Règles de sécurité visuelles (obligatoires) :**
   - Zéro texte oblique / italique nulle part.
   - Contraste WCAG AA vérifié sur 100 % des textes, texte `>= 28 px` (titres `62–162 px`).
   - Masquer proprement la vue précédente (`display: none`) dès que la caméra ou un wipe l'a totalement sortie du cadre.

---

## 2. Avatar 3D Lip-Sync gratuit (0 €)

Ne jamais coller d'anciens rushes face caméra muets sur une musique anglaise ou un script différent : utiliser l'avatar 3D stylisé de Roger.

- **Sprites déjà prêts à l'emploi :** `publisher/videos/assets/avatar_roger/`
  - `roger_closed.png` (base neutre)
  - `roger_ah.png`, `roger_oh.png`, `roger_ee.png` (bouches alignées à `<= 0.2 px` sur les yeux/lunettes)
  - `roger_shock.png` (réaction choc comique)
- **Pour générer un nouveau costume/set d'avatar :**
  1. Générer la pose neutre fermée puis éditer les 3 bouches (`ah`, `oh`, `ee`) en gardant exactement le même cadrage.
  2. Détourer et aligner au sous-pixel en une commande :
     ```bash
     python publisher/videos/avatar_align.py --closed base.jpg --ah ah.jpg --oh oh.jpg --ee ee.jpg --shock shock.jpg --audio track.wav --out <assets/avatar>
     ```
  3. Toujours inspecter `<out>/_apercu_avatar.jpg`.
- **Intégration HTML/GSAP sans clignotement :**
  - Empiler `roger_closed.png` en permanence à `opacity: 1` sous les variantes `ah`/`oh`/`ee` (`data-layout-ignore`), puis basculer l'opacité des overlays via `tl.set(el, { opacity: 1 }, t0).set(el, { opacity: 0 }, t1)`.
  - Si le personnage est cadré jusqu'au bas ou en milieu d'écran, soit l'ancrer plein bas (`bottom: -20px`), soit ajouter un dégradé vertical doux (`mask-image: linear-gradient(to bottom, #000 84%, transparent 100%)`).

---

## 3. Contrôle & rendu HyperFrames sur ce poste Windows

- La politique Windows peut bloquer Chrome système (`spawn UNKNOWN -4094`). Toujours pointer `HYPERFRAMES_BROWSER_PATH` vers Chromium Playwright :
  ```powershell
  $env:HYPERFRAMES_BROWSER_PATH = (python -c "from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()")
  ```
- Avant tout rendu MP4 complet :
  1. Lancer `node <hyperframes.mjs> check .` → **0 erreur** exigée (`Motion`, `Contrast`, `Audio`, `Layout`, `Craft`).
  2. Capturer `snapshot . --at <temps_cles>` et vérifier visuellement la planche contact.
  3. Lancer `render . -o renders/<nom>.mp4 --fps 30`, puis vérifier le MP4 final avec `ffprobe` (`1080x1920`, `30 fps`, AAC `48000 Hz`) et une planche `ffmpeg`.
