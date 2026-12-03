"""Mode « Remotion Pro » : branche l'app Desktop Motivy et le serveur MCP sur le moteur
Remotion + whisper.cpp + Motion Design (remotion/).

Un projet de ce mode a :
  vidéos/<slug>/projet.json          : fiche Motivy (style_mode = remotion)
  remotion/projets/<slug>/           : espace Remotion (montage.json, transcription.txt, apercu/, retours.md)
  vidéos/<slug>/rendus/<slug>.mp4    : rendu final MP4 H.264 (lisible dans l'app Desktop)
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import time
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
REMOTION_DIR = ROOT_DIR / "remotion"
PROJETS_DIR = REMOTION_DIR / "projets"
ASSETS_DIR = REMOTION_DIR / "3-assets"
SORTIES_DIR = REMOTION_DIR / "sorties"
STYLE_FILE = REMOTION_DIR / "style.json"
PUBLIC_MOTION_DIR = REMOTION_DIR / "public-motion"

MODE = "remotion"
ETAPES = ["preparer", "verifier", "apercu", "rendu"]
MOTION_COMPOSITIONS = ["MotionLiquid30", "MotionOcean30", "MotionEditorial", "MotionOsint", "MotionOsint16x9", "MotionDoc", "MotionDesign"]

FORMAT_MAP = {
    "9:16": "vertical",
    "16:9": "horizontal",
    "1:1": "carre",
    "vertical": "vertical",
    "horizontal": "horizontal",
    "carre": "carre",
}

LOOK_MAP = {
    "naturel": "naturel",
    "net": "naturel",
    "moody": "moody",
    "cinema": "moody",
    "sombre": "moody",
    "chaud": "chaud",
    "film": "chaud",
    "lumineux": "chaud",
    "noir-blanc": "noir-blanc",
}

DEFAULT_STYLE: dict[str, Any] = {
    "format": "vertical",
    "sousTitres": {
        "mode": "boite",
        "position": 0.62,
        "police": "Montserrat",
        "maxMots": 3,
        "majuscules": False,
    },
    "couleur": "#FFD400",
    "texteSurCouleur": "#111111",
    "coupes": "naturel",
    "zooms": "cycle",
    "effets": ["chiffres", "icones", "listes", "images"],
    "sons": "bruitages",
    "look": "naturel",
}

ALLOWED_MONTAGE_KEYS = {"cadrage", "segments", "mots", "style", "effets", "musique"}
_STORYBOARDS: dict[str, dict[str, Any]] = {}


def _detect_browser() -> str | None:
    if os.name == "nt":
        candidates = [
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        ]
    else:
        candidates = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/usr/bin/google-chrome",
            "/usr/bin/chromium",
        ]
    for c in candidates:
        if Path(c).exists():
            return c
    return None


def _whisper_status() -> dict[str, Any]:
    exe = REMOTION_DIR / "whisper.cpp" / ("main.exe" if os.name == "nt" else "main")
    modele_txt = REMOTION_DIR / "modele.txt"
    modele = modele_txt.read_text(encoding="utf-8").strip() if modele_txt.exists() else "large-v3-turbo"
    modele_bin = REMOTION_DIR / "whisper.cpp" / f"ggml-{modele}.bin"
    return {
        "installed": exe.exists() and modele_bin.exists(),
        "exe": str(exe) if exe.exists() else None,
        "model": modele,
        "model_ready": modele_bin.exists(),
    }


def lire_style() -> dict[str, Any]:
    if STYLE_FILE.exists():
        try:
            data = json.loads(STYLE_FILE.read_text(encoding="utf-8"))
            merged = dict(DEFAULT_STYLE)
            merged.update(data)
            return merged
        except (OSError, ValueError):
            pass
    return dict(DEFAULT_STYLE)


def ecrire_style(patch: dict[str, Any]) -> dict[str, Any]:
    cur = lire_style()
    for k, v in (patch or {}).items():
        if v is None:
            continue
        if k == "sousTitres" and isinstance(v, dict):
            st = dict(cur.get("sousTitres") or {})
            st.update(v)
            cur["sousTitres"] = st
        elif k == "format" and isinstance(v, str):
            cur["format"] = FORMAT_MAP.get(v, v)
        elif k == "look" and isinstance(v, str):
            cur["look"] = LOOK_MAP.get(v, v)
        else:
            cur[k] = v
    STYLE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STYLE_FILE.write_text(json.dumps(cur, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return cur


def lister_sfx() -> list[dict[str, Any]]:
    sources = [
        ("remotion", REMOTION_DIR / "sons"),
        ("cinema", PUBLIC_MOTION_DIR / "sfx"),
        ("osint", PUBLIC_MOTION_DIR / "sfx-osint"),
        ("custom", ASSETS_DIR / "sons"),
    ]
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for cat, folder in sources:
        if not folder.exists():
            continue
        for p in sorted(folder.iterdir(), key=lambda x: x.name.lower()):
            if p.is_file() and p.suffix.lower() in {".wav", ".mp3", ".ogg", ".m4a"}:
                key = f"{cat}:{p.name.lower()}"
                if key in seen:
                    continue
                seen.add(key)
                out.append({
                    "name": p.name,
                    "stem": p.stem,
                    "category": cat,
                    "source": f"remotion:{cat}",
                    "path": str(p.resolve()),
                    "size": p.stat().st_size,
                })
    return out


def info() -> dict[str, Any]:
    broll_dir = PUBLIC_MOTION_DIR / "broll"
    brolls = sorted(p.name for p in broll_dir.glob("*.mp4")) if broll_dir.exists() else []
    sfx = lister_sfx()
    return {
        "engine": MODE,
        "installed": (REMOTION_DIR / "node_modules" / "remotion").exists(),
        "remotion_dir": str(REMOTION_DIR.resolve()),
        "node_path": shutil.which("node"),
        "browser": _detect_browser(),
        "whisper": _whisper_status(),
        "style": lire_style(),
        "compositions": MOTION_COMPOSITIONS,
        "effects": [
            "titre", "chiffre", "icone", "liste", "image", "logo", "zoom",
            "article", "broll", "carte", "drapeau", "comparaison", "graphique",
            "flash", "mur", "pilules", "duo", "balayage",
            "badgeVerre", "recherche", "dates", "contact", "ecran",
        ],
        "sfx_count": len(sfx),
        "sfx": sfx,
        "brolls": brolls,
    }


def dossier_projet(slug: str) -> Path:
    return PROJETS_DIR / slug


def fichier_montage(slug: str) -> Path:
    return dossier_projet(slug) / "montage.json"


def _subtitle_position(fmt: str, mode: str) -> float:
    table = {
        "vertical": {"boite": 0.62, "karaoke": 0.60, "phrase": 0.80},
        "horizontal": {"boite": 0.84, "karaoke": 0.82, "phrase": 0.88},
        "carre": {"boite": 0.74, "karaoke": 0.72, "phrase": 0.86},
    }
    return table.get(fmt, table["vertical"]).get(mode, 0.62)


def creer(
    pdir: Path,
    slug: str,
    titre: str,
    videos: list[Path],
    script: str = "",
    fmt: str = "9:16",
    look: str = "naturel",
    music_path: str | None = None,
) -> dict[str, Any]:
    if not videos:
        raise ValueError("Le mode Remotion Pro demande au moins une vidéo source.")
    PROJETS_DIR.mkdir(parents=True, exist_ok=True)
    rem_fmt = FORMAT_MAP.get(fmt, "vertical")
    rem_look = LOOK_MAP.get(look, "naturel")

    # Met à jour style.json par défaut si nécessaire tout en préservant les autres réglages utilisateur
    style = lire_style()
    style["format"] = rem_fmt
    style["look"] = rem_look
    st = dict(style.get("sousTitres") or {})
    st["position"] = _subtitle_position(rem_fmt, st.get("mode", "boite"))
    style["sousTitres"] = st
    ecrire_style(style)

    fiche = {
        "name": slug,
        "title": titre,
        "style_mode": MODE,
        "format": fmt,
        "look": rem_look,
        "palette": style.get("couleur", "#FFD400"),
        "takes": [{"id": str(i + 1), "file": str(v)} for i, v in enumerate(videos)],
        "script": script,
        "music_file": music_path,
        "remotion_project": str(dossier_projet(slug)),
    }
    (pdir / "projet.json").write_text(json.dumps(fiche, ensure_ascii=False, indent=2), encoding="utf-8")
    return fiche


def lire(slug: str) -> dict[str, Any]:
    mf = fichier_montage(slug)
    if not mf.exists():
        return {}
    return json.loads(mf.read_text(encoding="utf-8"))


def modifier(slug: str, pdir: Path, patch: dict[str, Any]) -> dict[str, Any]:
    mf = fichier_montage(slug)
    proj_file = pdir / "projet.json"
    fiche = json.loads(proj_file.read_text(encoding="utf-8")) if proj_file.exists() else {}

    # Toujours mettre à jour les métadonnées fiche si fournies
    for meta_key in ("script", "title", "format", "look"):
        if meta_key in patch and patch[meta_key] is not None:
            fiche[meta_key] = patch[meta_key]
    if proj_file.exists():
        proj_file.write_text(json.dumps(fiche, ensure_ascii=False, indent=2), encoding="utf-8")

    if not mf.exists():
        if "style" in patch and isinstance(patch["style"], dict):
            ecrire_style(patch["style"])
        return fiche

    m = json.loads(mf.read_text(encoding="utf-8"))
    for k, v in patch.items():
        if v is None:
            continue
        if k in ALLOWED_MONTAGE_KEYS:
            if k == "style" and isinstance(v, dict):
                cur_s = dict(m.get("style") or {})
                for sk, sv in v.items():
                    if sk == "sousTitres" and isinstance(sv, dict):
                        cur_st = dict(cur_s.get("sousTitres") or {})
                        cur_st.update(sv)
                        cur_s["sousTitres"] = cur_st
                    else:
                        cur_s[sk] = sv
                m["style"] = cur_s
            else:
                m[k] = v
        elif k == "look" and isinstance(v, str):
            m.setdefault("style", {})["look"] = LOOK_MAP.get(v, v)
        elif k == "palette" and isinstance(v, str) and v.startswith("#"):
            m.setdefault("style", {})["couleur"] = v

    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return m


def statut(pdir: Path, fiche: dict[str, Any]) -> dict[str, Any]:
    slug = pdir.name
    rdir = dossier_projet(slug)
    mf = rdir / "montage.json"
    tr = rdir / "transcription.txt"
    apercu_dir = rdir / "apercu"
    apercu_json = apercu_dir / "apercu.json"
    sortie = pdir / "rendus" / f"{slug}.mp4"
    planche = pdir / "work" / "planche_controle.jpg"
    retours_md = rdir / "retours.md"

    m: dict[str, Any] = {}
    if mf.exists():
        try:
            m = json.loads(mf.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            m = {}

    apercu_imgs: list[str] = []
    if apercu_dir.exists():
        apercu_imgs = sorted(str(p.resolve()) for p in apercu_dir.glob("*.jpg"))

    duree_montee = round(
        sum(max(0.0, float(b) - float(a)) for a, b in (m.get("segments") or [])),
        2,
    ) if m else None

    return {
        "steps": {
            "preparer": mf.exists() and tr.exists(),
            "verifier": mf.exists() and (apercu_json.exists() or sortie.exists()),
            "apercu": apercu_json.exists(),
            "rendu": sortie.exists(),
        },
        "final_mp4": str(sortie) if sortie.exists() else None,
        "contact_sheet": str(planche) if planche.exists() else (apercu_imgs[0] if apercu_imgs else None),
        "preview_ready": apercu_json.exists(),
        "apercu_images": apercu_imgs,
        "retours": retours_md.read_text(encoding="utf-8") if retours_md.exists() else None,
        "plan": {
            "duration": duree_montee,
            "shots": len(m.get("segments") or []),
            "words": len(m.get("mots") or []),
            "evenements": len(m.get("effets") or []),
        } if m else None,
        "remotion_project": str(rdir),
    }


def transcription(pdir: Path) -> dict[str, Any]:
    slug = pdir.name
    rdir = dossier_projet(slug)
    tr_file = rdir / "transcription.txt"
    mots_file = rdir / "mots.json"
    sil_file = rdir / "silences.json"
    m = lire(slug)
    mots = json.loads(mots_file.read_text(encoding="utf-8")) if mots_file.exists() else m.get("mots", [])
    silences = json.loads(sil_file.read_text(encoding="utf-8")) if sil_file.exists() else []
    return {
        "transcription_txt": tr_file.read_text(encoding="utf-8") if tr_file.exists() else None,
        "mots": mots,
        "silences": silences,
        "segments": m.get("segments", []),
        "effets": m.get("effets", []),
        "style": m.get("style", lire_style()),
        "montage_path": str(fichier_montage(slug)),
    }


def _extract_prompt_hints(script: str) -> str:
    if not script.strip():
        return ""
    # Extrait les noms propres / acronymes utiles pour guider whisper.cpp
    tokens = re.findall(r"\b[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ0-9_-]{2,}\b", script)
    uniq: list[str] = []
    for tok in tokens:
        if tok not in uniq:
            uniq.append(tok)
    return ", ".join(uniq[:25])


def commandes(pdir: Path, etapes: list[str], redo: list[str] | None = None) -> list[tuple[str, list[str]]]:
    slug = pdir.name
    fiche = json.loads((pdir / "projet.json").read_text(encoding="utf-8"))
    takes = fiche.get("takes") or []
    rush = takes[0]["file"] if takes else ""
    sortie = pdir / "rendus" / f"{slug}.mp4"
    redo_set = set(redo or [])
    chosen = [e for e in (etapes or ETAPES) if e in ETAPES]
    out: list[tuple[str, list[str]]] = []

    if "preparer" in chosen:
        if not rush:
            raise ValueError("Aucune vidéo source associée à ce projet Remotion.")
        cmd = ["node", "outils/preparer.mjs", rush, "--nom", slug]
        hints = _extract_prompt_hints(fiche.get("script") or "")
        if hints:
            cmd += ["--prompt", hints]
        if "preparer" in redo_set:
            cmd.append("--force")
        out.append(("remotion : préparation (copie -14 LUFS + whisper.cpp + coupes)", cmd))

    if "verifier" in chosen:
        out.append(("remotion : vérification montage.json", ["node", "outils/verifier.mjs", slug]))

    if "apercu" in chosen:
        out.append(("remotion : aperçus des moments clés", ["node", "outils/rendu.mjs", slug, "--apercu"]))

    if "rendu" in chosen:
        out.append(("remotion : rendu MP4 HD", ["node", "outils/rendu.mjs", slug, "--sortie", str(sortie)]))

    return out


def lancer_storyboard(slug: str, ouvrir: bool = True) -> dict[str, Any]:
    rdir = dossier_projet(slug)
    apercu_json = rdir / "apercu" / "apercu.json"
    if not apercu_json.exists():
        raise FileNotFoundError(
            f"Pas encore d'aperçu pour « {slug} ». Lance d'abord l'étape « apercu »."
        )

    existing = _STORYBOARDS.get(slug)
    if existing and existing["proc"].poll() is None:
        return {"slug": slug, "url": existing["url"], "running": True, "retours_file": str(rdir / "retours.md")}

    cmd = ["node", "outils/storyboard.mjs", slug]
    if not ouvrir:
        cmd.append("--pas-ouvrir")

    proc = subprocess.Popen(
        cmd,
        cwd=str(REMOTION_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    url = ""
    assert proc.stdout is not None
    deadline = time.time() + 8.0
    while time.time() < deadline:
        line = proc.stdout.readline()
        if not line:
            if proc.poll() is not None:
                break
            time.sleep(0.05)
            continue
        if "STORYBOARD OUVERT :" in line:
            url = line.split("STORYBOARD OUVERT :", 1)[1].strip()
            break

    if not url:
        proc.kill()
        raise RuntimeError("Le serveur storyboard n'a pas démarré.")

    _STORYBOARDS[slug] = {"proc": proc, "url": url}
    return {"slug": slug, "url": url, "running": True, "retours_file": str(rdir / "retours.md")}


def lire_retours(slug: str) -> dict[str, Any]:
    rdir = dossier_projet(slug)
    md_file = rdir / "retours.md"
    json_file = rdir / "retours.json"
    return {
        "slug": slug,
        "has_retours": md_file.exists(),
        "retours_md": md_file.read_text(encoding="utf-8") if md_file.exists() else None,
        "retours_json": json.loads(json_file.read_text(encoding="utf-8")) if json_file.exists() else None,
    }


def lire_storyboard_data(slug: str) -> dict[str, Any]:
    """Lit apercu.json et résout les chemins absolus pour le Storyboard natif dans l'app Desktop."""
    rdir = dossier_projet(slug)
    apercu_dir = rdir / "apercu"
    apercu_json = apercu_dir / "apercu.json"
    if not apercu_json.exists():
        return {"slug": slug, "ready": False, "moments": [], "retours": lire_retours(slug)}
    data = json.loads(apercu_json.read_text(encoding="utf-8"))
    moments = []
    for mo in data.get("moments") or []:
        img_path = (apercu_dir / mo["fichier"]).resolve()
        moments.append({**mo, "image_path": str(img_path)})
    return {
        "slug": slug,
        "ready": True,
        "format": data.get("format", "vertical"),
        "couleur": data.get("couleur", "#FFD400"),
        "dureeRushS": data.get("dureeRushS", 0),
        "dureeMonteeS": data.get("dureeMonteeS", 0),
        "moments": moments,
        "retours": lire_retours(slug),
    }


def enregistrer_retours(
    slug: str,
    tout_est_bon: bool,
    general: str = "",
    changements: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Enregistre retours.json et retours.md depuis le Storyboard natif."""
    rdir = dossier_projet(slug)
    rdir.mkdir(parents=True, exist_ok=True)
    changements = [c for c in (changements or []) if (c.get("changement") or "").strip()]
    payload = {
        "toutEstBon": bool(tout_est_bon and not changements and not (general or "").strip()),
        "general": (general or "").strip(),
        "changements": changements,
    }
    (rdir / "retours.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    def _mmss(s: float) -> str:
        m = int(s // 60)
        rem = s - m * 60
        return f"{m:02d}:{rem:04.1f}"

    lines = ["# Retours sur le storyboard", "", f"Tout est bon : {'oui' if payload['toutEstBon'] else 'non'}", ""]
    if changements:
        lines += ["## Changements, image par image", ""]
        for c in changements:
            ef = c.get("effet")
            ef_txt = "pas d'effet" if ef is None else f"effet n° {int(ef) + 1} de montage.json"
            lines.append(
                f"- {c.get('fichier', '')} ({_mmss(float(c.get('sortieS', 0)))} dans la vidéo, "
                f"{_mmss(float(c.get('rushS', 0)))} du rush, {ef_txt}, {c.get('quoi', '')}) : {c.get('changement', '')}"
            )
        lines.append("")
    if payload["general"]:
        lines += ["## Sur toute la vidéo", "", payload["general"], ""]
    md = "\n".join(lines)
    (rdir / "retours.md").write_text(md, encoding="utf-8")
    return {"slug": slug, "saved": True, "retours_json": payload, "retours_md": md}


def lister_medias() -> dict[str, Any]:
    """Liste la bibliothèque locale (24+ SFX, B-rolls, musiques, images, logos)."""
    def _scan(folder: Path, exts: set[str], source: str) -> list[dict[str, Any]]:
        if not folder.exists():
            return []
        return [
            {"name": p.name, "path": str(p.resolve()), "size": p.stat().st_size, "source": source}
            for p in sorted(folder.iterdir(), key=lambda x: x.name.lower())
            if p.is_file() and p.suffix.lower() in exts
        ]

    brolls = _scan(PUBLIC_MOTION_DIR / "broll", {".mp4", ".mov", ".webm"}, "motion") + _scan(
        ASSETS_DIR / "broll", {".mp4", ".mov", ".webm"}, "custom"
    )
    return {
        "sfx": lister_sfx(),
        "brolls": brolls,
        "musiques": _scan(ASSETS_DIR / "musique", {".mp3", ".wav", ".m4a", ".aac"}, "custom"),
        "images": _scan(ASSETS_DIR / "images", {".png", ".jpg", ".jpeg", ".webp"}, "custom"),
        "logos": _scan(ASSETS_DIR / "logos", {".png", ".jpg", ".jpeg", ".webp", ".svg"}, "custom"),
        "assets_dir": str(ASSETS_DIR.resolve()),
    }


def importer_media(category: str, source_path: str) -> dict[str, Any]:
    allowed = {"images", "logos", "musique", "sons", "broll"}
    if category not in allowed:
        raise ValueError(f"Catégorie média invalide : {category} (choix : {', '.join(sorted(allowed))})")
    src = Path(source_path).expanduser().resolve()
    if not src.exists() or not src.is_file():
        raise FileNotFoundError(f"Fichier introuvable : {source_path}")
    dest_dir = ASSETS_DIR / category
    dest_dir.mkdir(parents=True, exist_ok=True)
    safe_name = re.sub(r"[^a-zA-Z0-9._-]+", "-", src.name).strip("-") or src.name
    dest = dest_dir / safe_name
    shutil.copy2(src, dest)
    return {"category": category, "name": safe_name, "rel": f"{category}/{safe_name}", "path": str(dest.resolve())}


def commande_recouper(pdir: Path, seuil_db: float = -35.0, coupes: str | None = None) -> tuple[str, list[str]]:
    slug = pdir.name
    fiche = json.loads((pdir / "projet.json").read_text(encoding="utf-8"))
    takes = fiche.get("takes") or []
    if not takes:
        raise ValueError("Aucune vidéo source associée à ce projet.")
    if coupes:
        modifier(slug, pdir, {"style": {"coupes": coupes}})
    cmd = ["node", "outils/preparer.mjs", takes[0]["file"], "--nom", slug, "--recouper", "--seuil", str(seuil_db)]
    return f"remotion : recalcul coupes (seuil {seuil_db} dB)", cmd


def commande_whisper_model(modele: str = "small") -> tuple[str, list[str]]:
    if modele not in {"small", "large-v3-turbo", "medium", "base"}:
        raise ValueError(f"Modèle Whisper non reconnu : {modele}")
    return f"whisper.cpp : installation modèle {modele}", ["node", "outils/installer.mjs", "--modele", modele]


def commande_motion_design(
    composition: str = "MotionOsint",
    apercu: bool = False,
    out_path: str | None = None,
) -> tuple[str, list[str], Path]:
    if composition not in MOTION_COMPOSITIONS:
        raise ValueError(
            f"Composition inconnue : {composition}. Choix : {', '.join(MOTION_COMPOSITIONS)}"
        )
    SORTIES_DIR.mkdir(parents=True, exist_ok=True)
    default_names = {
        "MotionDesign": "motion-design.mp4",
        "MotionDoc": "motion-doc.mp4",
        "MotionOsint": "motion-osint-9x16.mp4",
        "MotionOsint16x9": "motion-osint-16x9-60fps.mp4",
    }
    target = Path(out_path).resolve() if out_path else (SORTIES_DIR / default_names[composition])
    cmd = ["node", "outils/rendu-motion.mjs", "--comp", composition]
    if apercu:
        cmd.append("--apercu")
    else:
        cmd += ["--out", str(target)]
    label = f"motion-design ({composition}{' · aperçu' if apercu else ' · MP4 HD'})"
    return label, cmd, target
