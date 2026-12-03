# Suite Motion Design Cinéma (Remotion)

En plus du montage face caméra (`Montage`), le moteur `remotion/` intégré à Motivy embarque une suite complète de compositions Motion Design haute qualité (React/TypeScript + Google Fonts Montserrat/Inter/Playfair Display/JetBrains Mono + CinemaOverlays + B-rolls + SFX cinéma/OSINT).

## Compositions disponibles (`remotion/src/motion/Root.tsx`)

| Composition | Format | FPS | Usage | Fichiers sources |
|---|---|---|---|---|
| `MotionDesign` | 1080×1920 (9:16) | 30 | Motion design dynamique multi-actes (hook, montée, autorité, CTA) | `remotion/src/motion/MotionVideo.tsx`, `scenes/` |
| `MotionDoc` | 1080×1920 (9:16) | 30 | Style documentaire cinéma (cartes, coupures presse, evidence board, letterbox, lower-third) | `remotion/src/motion/doc/` |
| `MotionOsint` | 1080×1920 (9:16) | 30 | Enquête OSINT / studio vertical (dossier, censure, laser orbital, graphe Obsidian, scanner, terminal) | `remotion/src/motion/osint/` |
| `MotionOsint16x9` | 1920×1080 (16:9) | 60 | Format YouTube paysage 60 fps ultra-fluide (`motionCurve.ts`, actes larges) | `remotion/src/motion/osint16x9/` |

## Lancer un rendu ou un aperçu

Via MCP :
- `motivy_remotion_motion_render(composition="MotionOsint16x9", apercu=True)` -> génère les images JPEG clés dans `remotion/public-motion/apercu-youtube/`
- `motivy_remotion_motion_render(composition="MotionOsint16x9", apercu=False)` -> rend le MP4 H.264 CRF 18 60 fps dans `remotion/sorties/` (ou `out_path`)

Via terminal (depuis `remotion/`) :
```powershell
node outils/rendu-motion.mjs --comp MotionOsint16x9 --apercu
node outils/rendu-motion.mjs --comp MotionOsint16x9
```

## Outils de production complémentaires (`remotion/outils/`)

- `fetch-broll.mjs` : téléchargement / mise à jour des B-rolls (`public-motion/broll/*.mp4`)
- `capture-portfolio.mjs` : capture desktop/mobile de sites web (`public-motion/portfolio/`)
- `gen-ambient.mjs` : génération de nappe sonore ambiante (`ambient-bed.wav`)
- `gen-doc-audio.mjs` : génération de la bande-son documentaire (`doc-score.wav`)
- `gen-osint-audio.mjs` : génération de la bande-son OSINT (`osint-score.wav`)

## Bibliothèque de 24 bruitages intégrés (libres de droits)

Tous ces sons sont copiés automatiquement dans chaque projet Remotion (`media/sons/`) et utilisables via `"son": "<nom>"` dans `montage.json` ou dans les compositions Motion Design :

- **Montage face caméra (`sons/`)** : `woosh`, `swipe`, `pop`, `tap`, `click`, `ding`, `riser`, `impact`
- **Cinéma / Documentaire (`public-motion/sfx/`)** : `camera-shutter`, `cinema-braam`, `highlighter`, `paper-rip`, `power-down`, `radio-tune`, `riser-cinema`, `teletype`, `tv-glitch`, `whoosh-film`
- **OSINT / Tech (`public-motion/sfx-osint/`)** : `laser-strike`, `node-ping`, `pencil-draw`, `power-cut`, `scanner-hum`, `terminal-keys`
