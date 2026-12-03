"""Moteur de gestion des Designs entraînés, Bibliothèque B-roll / Drapeaux
et génération Script -> Vidéo Motion Design 100 % sans visage.
"""
from __future__ import annotations

import asyncio
import json
import re
import shutil
import subprocess
import time
from pathlib import Path
from typing import Any

from . import remotion_engine

ROOT_DIR = remotion_engine.ROOT_DIR
REMOTION_DIR = remotion_engine.REMOTION_DIR
PRESETS_FILE = REMOTION_DIR / "presets" / "designs.json"
PUBLIC_MOTION = remotion_engine.PUBLIC_MOTION_DIR
BROLL_DIR = PUBLIC_MOTION / "broll"
SORTIES_DIR = remotion_engine.SORTIES_DIR
STUDIO_PROJECTS_DIR = REMOTION_DIR / "projets" / "_motion_studio"

BUILTIN_FLAGS: list[dict[str, str]] = [
    {"code": "BJ", "nom": "Bénin", "region": "Afrique"},
    {"code": "GA", "nom": "Gabon", "region": "Afrique"},
    {"code": "CI", "nom": "Côte d'Ivoire", "region": "Afrique"},
    {"code": "SN", "nom": "Sénégal", "region": "Afrique"},
    {"code": "CM", "nom": "Cameroun", "region": "Afrique"},
    {"code": "NG", "nom": "Nigéria", "region": "Afrique"},
    {"code": "MA", "nom": "Maroc", "region": "Afrique"},
    {"code": "TG", "nom": "Togo", "region": "Afrique"},
    {"code": "GH", "nom": "Ghana", "region": "Afrique"},
    {"code": "BF", "nom": "Burkina Faso", "region": "Afrique"},
    {"code": "ML", "nom": "Mali", "region": "Afrique"},
    {"code": "RW", "nom": "Rwanda", "region": "Afrique"},
    {"code": "KE", "nom": "Kenya", "region": "Afrique"},
    {"code": "ZA", "nom": "Afrique du Sud", "region": "Afrique"},
    {"code": "CD", "nom": "RDC", "region": "Afrique"},
    {"code": "FR", "nom": "France", "region": "Europe"},
    {"code": "IT", "nom": "Italie", "region": "Europe"},
    {"code": "DE", "nom": "Allemagne", "region": "Europe"},
    {"code": "ES", "nom": "Espagne", "region": "Europe"},
    {"code": "BE", "nom": "Belgique", "region": "Europe"},
    {"code": "CH", "nom": "Suisse", "region": "Europe"},
    {"code": "EE", "nom": "Estonie", "region": "Europe"},
    {"code": "GB", "nom": "Royaume-Uni", "region": "Europe"},
    {"code": "EU", "nom": "Union Européenne", "region": "Europe"},
    {"code": "US", "nom": "États-Unis", "region": "Monde"},
    {"code": "CA", "nom": "Canada", "region": "Monde"},
    {"code": "SG", "nom": "Singapour", "region": "Monde"},
    {"code": "JP", "nom": "Japon", "region": "Monde"},
    {"code": "CN", "nom": "Chine", "region": "Monde"},
    {"code": "BR", "nom": "Brésil", "region": "Monde"},
    {"code": "AE", "nom": "Émirats arabes unis", "region": "Monde"},
]

VOICES = [
    {"id": "fr-FR-DeniseNeural", "label": "Denise — Agence claire (FR)", "lang": "fr"},
    {"id": "fr-FR-HenriNeural", "label": "Henri — Documentaire posé (FR)", "lang": "fr"},
    {"id": "en-US-AndrewNeural", "label": "Andrew — Documentary (EN)", "lang": "en"},
    {"id": "none", "label": "Sans voix off (musique seule)", "lang": "none"},
]

COUNTRY_PATTERNS = {
    "bénin": ("BJ", "Bénin"), "benin": ("BJ", "Bénin"),
    "gabon": ("GA", "Gabon"), "côte d'ivoire": ("CI", "Côte d'Ivoire"),
    "sénégal": ("SN", "Sénégal"), "senegal": ("SN", "Sénégal"),
    "cameroun": ("CM", "Cameroun"), "nigéria": ("NG", "Nigéria"),
    "maroc": ("MA", "Maroc"), "togo": ("TG", "Togo"), "mali": ("ML", "Mali"),
    "rwanda": ("RW", "Rwanda"), "kenya": ("KE", "Kenya"), "ghana": ("GH", "Ghana"),
    "france": ("FR", "France"), "italie": ("IT", "Italie"), "allemagne": ("DE", "Allemagne"),
    "espagne": ("ES", "Espagne"), "estonie": ("EE", "Estonie"), "suisse": ("CH", "Suisse"),
    "belgique": ("BE", "Belgique"), "royaume-uni": ("GB", "Royaume-Uni"),
    "états-unis": ("US", "États-Unis"), "usa": ("US", "États-Unis"),
    "canada": ("CA", "Canada"), "singapour": ("SG", "Singapour"),
    "japon": ("JP", "Japon"), "chine": ("CN", "Chine"), "dubaï": ("AE", "Émirats arabes unis"),
}


def list_designs() -> dict[str, Any]:
    data: dict[str, Any] = {"facecam": [], "motion": []}
    if PRESETS_FILE.exists():
        try:
            data = json.loads(PRESETS_FILE.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            pass
    cur_style = remotion_engine.lire_style()
    active_facecam = cur_style.get("presetId") or "konate-pro"

    # Lister aussi les vidéos Motion Design déjà rendues dans remotion/sorties/
    rendered: list[dict[str, Any]] = []
    if SORTIES_DIR.exists():
        for p in sorted(SORTIES_DIR.glob("*.mp4"), key=lambda x: x.stat().st_mtime, reverse=True):
            rendered.append({
                "name": p.stem,
                "filename": p.name,
                "path": str(p.resolve()),
                "size_mb": round(p.stat().st_size / (1024 * 1024), 2),
                "mtime": int(p.stat().st_mtime),
            })

    return {
        "facecam": data.get("facecam", []),
        "motion": data.get("motion", []),
        "active_facecam": active_facecam,
        "voices": VOICES,
        "rendered_motions": rendered,
    }


def apply_facecam_design(design_id: str) -> dict[str, Any]:
    designs = list_designs()
    match = next((d for d in designs["facecam"] if d.get("id") == design_id), None)
    if not match:
        raise ValueError(f"Design face caméra inconnu : {design_id}")
    patch = dict(match.get("style") or {})
    patch["presetId"] = design_id
    updated = remotion_engine.ecrire_style(patch)
    return {"ok": True, "design": match, "style": updated}


def list_brolls() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    sources = [
        ("studio", BROLL_DIR),
        ("perso", remotion_engine.ASSETS_DIR / "broll"),
    ]
    seen: set[str] = set()
    for src_label, folder in sources:
        if not folder.exists():
            continue
        thumbs_dir = folder / "_thumbs"
        thumbs_dir.mkdir(parents=True, exist_ok=True)
        for p in sorted(folder.glob("*.mp4"), key=lambda x: x.name.lower()):
            if p.name.lower() in seen:
                continue
            seen.add(p.name.lower())
            thumb = thumbs_dir / f"{p.stem}.jpg"
            if not thumb.exists() and shutil.which("ffmpeg"):
                try:
                    subprocess.run(
                        ["ffmpeg", "-y", "-v", "error", "-ss", "1.0", "-i", str(p), "-frames:v", "1", "-vf", "scale=480:-2", "-q:v", "4", str(thumb)],
                        capture_output=True,
                        timeout=15,
                    )
                except Exception:
                    pass
            out.append({
                "name": p.stem,
                "filename": p.name,
                "rel": f"broll/{p.name}",
                "source": src_label,
                "path": str(p.resolve()),
                "thumb": str(thumb.resolve()) if thumb.exists() else None,
                "size_mb": round(p.stat().st_size / (1024 * 1024), 2),
            })
    return out


def list_flags() -> list[dict[str, str]]:
    return BUILTIN_FLAGS


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", (text or "motion").lower()).strip("-")
    return (s[:40] or "motion") + "-" + str(int(time.time()) % 10000)


def _synthesize_voiceover(script: str, voice: str, out_mp3: Path) -> tuple[float, list[dict[str, Any]]]:
    import edge_tts  # type: ignore

    words: list[dict[str, Any]] = []

    async def _run() -> None:
        comm = edge_tts.Communicate(script, voice, rate="+6%", boundary="WordBoundary")
        out_mp3.parent.mkdir(parents=True, exist_ok=True)
        with out_mp3.open("wb") as f:
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    st = chunk["offset"] / 10_000_000
                    du = chunk["duration"] / 10_000_000
                    words.append({"t": chunk["text"], "start": round(st, 3), "end": round(st + du, 3)})

    asyncio.run(_run())
    dur = (words[-1]["end"] + 1.0) if words else max(12.0, len(script.split()) * 0.42)
    try:
        raw = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(out_mp3)],
            text=True,
        ).strip()
        dur = round(float(raw) + 0.8, 2)
    except Exception:
        pass
    return dur, words


def _split_sentences(script: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+|\n+", script.strip()) if p.strip()]
    if not parts:
        return ["Votre message en Motion Design."]
    # Fusionner les micro-phrases si trop nombreuses (>6 scènes)
    merged: list[str] = []
    for p in parts:
        if merged and len(merged[-1]) < 35 and len(merged) + (len(parts) - len(merged)) > 5:
            merged[-1] = f"{merged[-1]} {p}"
        else:
            merged.append(p)
    return merged[:7]


def _detect_country(text: str) -> tuple[str, str] | None:
    low = text.lower()
    for k, val in COUNTRY_PATTERNS.items():
        if k in low:
            return val
    return None


def _build_scenes_from_script(
    title: str,
    script: str,
    duration_s: float,
    design_id: str,
    selected_brolls: list[str],
) -> list[dict[str, Any]]:
    sentences = _split_sentences(script)
    n = len(sentences)
    avail_brolls = selected_brolls or [b["rel"] for b in list_brolls()] or []
    total_chars = max(1, sum(len(s) for s in sentences))

    scenes: list[dict[str, Any]] = []
    cursor = 0.0
    for i, sent in enumerate(sentences):
        share = max(2.6, (len(sent) / total_chars) * duration_s)
        start_s = round(cursor, 2)
        end_s = round(duration_s if i == n - 1 else min(duration_s - 2.0, cursor + share), 2)
        if end_s <= start_s + 1.2:
            end_s = round(start_s + 2.2, 2)
        cursor = end_s

        broll = avail_brolls[i % len(avail_brolls)] if avail_brolls else None
        stat_m = re.search(r"(\+?\d[\d\s,.]*\s?(?:%|k|m|x|×|\$|€|h|min|s))", sent, flags=re.IGNORECASE)
        country = _detect_country(sent)

        if i == 0:
            scenes.append({
                "kind": "hook",
                "startS": start_s,
                "endS": end_s,
                "eyebrow": title[:28] or "MOTION DESIGN",
                "title": sent[:76],
                "broll": broll if design_id in {"cinema-doc-60", "osint-enquete"} else None,
                "sfx": "sons/swipe.wav" if design_id == "liquid-glass" else "sfx/whoosh-film.wav",
            })
        elif i == n - 1:
            # Extraire 3 mots-clés percutants pour les pilules finales
            words_clean = [re.sub(r"[^a-zA-ZÀ-ÿ0-9'-]", "", w) for w in sent.split()]
            adjs = [w for w in words_clean if len(w) >= 5][-3:] or ["clair", "fluide", "efficace"]
            scenes.append({
                "kind": "pill_finale",
                "startS": start_s,
                "endS": end_s,
                "title": sent[:72],
                "pills": adjs,
                "sfx": "sons/ding.wav",
            })
        elif country:
            scenes.append({
                "kind": "country_flag",
                "startS": start_s,
                "endS": end_s,
                "countryCode": country[0],
                "countryName": country[1],
                "title": sent[:72],
                "broll": broll,
                "sfx": "sfx-osint/node-ping.wav",
            })
        elif stat_m:
            kind = "stat_curve" if design_id == "liquid-glass" or i % 2 == 0 else "broll_stat"
            scenes.append({
                "kind": kind,
                "startS": start_s,
                "endS": end_s,
                "eyebrow": "CHIFFRE CLÉ",
                "stat": stat_m.group(1).strip(),
                "statLabel": "Impact mesuré",
                "title": sent[:74],
                "broll": broll,
                "sfx": "sons/pop.wav",
            })
        elif any(sep in sent.lower() for sep in [" au lieu de ", " mais ", " contre ", " vs "]):
            parts = re.split(r"\bau lieu de\b|\bmais\b|\bcontre\b|\bvs\b", sent, maxsplit=1, flags=re.IGNORECASE)
            scenes.append({
                "kind": "compare",
                "startS": start_s,
                "endS": end_s,
                "title": "Avant vs Maintenant",
                "leftLabel": "Avant",
                "leftText": parts[0].strip()[:60],
                "rightLabel": "Résultat",
                "rightText": (parts[1].strip() if len(parts) > 1 else sent)[:60],
                "broll": broll,
                "sfx": "sons/swipe.wav",
            })
        elif "," in sent or ":" in sent:
            chunks = [c.strip(" .") for c in re.split(r"[,:;•]", sent) if len(c.strip()) > 3]
            kind = "steps_3d" if len(chunks) == 3 else "liquid_list"
            scenes.append({
                "kind": kind,
                "startS": start_s,
                "endS": end_s,
                "eyebrow": f"ÉTAPE 0{i}",
                "title": chunks[0][:56] if chunks else sent[:56],
                "items": [c[:44] for c in (chunks[1:4] if len(chunks) > 3 else chunks[:3])],
                "broll": broll,
                "sfx": "sons/click.wav",
            })
        else:
            scenes.append({
                "kind": "liquid_list" if design_id == "liquid-glass" else "broll_stat",
                "startS": start_s,
                "endS": end_s,
                "eyebrow": f"0{i} / 0{n}",
                "stat": f"0{i}",
                "title": sent[:74],
                "items": [sent[:64]],
                "broll": broll,
                "sfx": "sons/tap.wav",
            })
    return scenes


def create_faceless_video(
    title: str,
    script: str,
    design_id: str = "liquid-glass",
    voice: str = "fr-FR-DeniseNeural",
    fmt: str = "vertical",
    brolls: list[str] | None = None,
    preview_only: bool = False,
) -> dict[str, Any]:
    if not script.strip():
        raise ValueError("Écris un script pour générer ta vidéo Motion Design.")

    slug = _slugify(title or "motion-design")
    pdir = STUDIO_PROJECTS_DIR / slug
    pdir.mkdir(parents=True, exist_ok=True)

    # 1. Voix off naturelle (dans public-motion/ pour staticFile())
    vo_rel: str | None = None
    words: list[dict[str, Any]] = []
    if voice and voice != "none":
        vo_name = f"vo-studio-{slug}.mp3"
        vo_path = PUBLIC_MOTION / vo_name
        duration_s, words = _synthesize_voiceover(script.strip(), voice, vo_path)
        vo_rel = vo_name
    else:
        duration_s = round(max(12.0, min(60.0, len(script.split()) * 0.45)), 1)

    # 2. Musique par défaut selon le design choisi
    designs = list_designs()
    d_meta = next((d for d in designs["motion"] if d.get("id") == design_id), None)
    music_name = (d_meta or {}).get("musiqueDefaut") or "ambient-bed.wav"
    music_rel = music_name if (PUBLIC_MOTION / music_name).exists() else None
    fps = 30  # 30fps rapide & fluide pour génération à la demande (60fps dispo sur démos)

    # 3. Scènes dynamiques
    scenes = _build_scenes_from_script(
        title=title.strip() or "Motion Design",
        script=script.strip(),
        duration_s=duration_s,
        design_id=design_id,
        selected_brolls=brolls or [],
    )

    plan = {
        "title": title.strip() or "Motion Design",
        "design": design_id,
        "format": "horizontal" if fmt in {"16:9", "horizontal"} else "vertical",
        "fps": fps,
        "durationS": duration_s,
        "voiceover": vo_rel,
        "music": music_rel,
        "words": words,
        "scenes": scenes,
    }
    plan_file = pdir / "plan.json"
    plan_file.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")

    out_mp4 = SORTIES_DIR / f"{slug}.mp4"
    apercu_dir = pdir / "apercu"

    cmd = ["node", "outils/rendu-studio.mjs", "--plan", str(plan_file), "--apercu", str(apercu_dir)]
    if not preview_only:
        cmd.extend(["--out", str(out_mp4)])

    res = subprocess.run(cmd, cwd=str(REMOTION_DIR), capture_output=True, text=True, timeout=600)
    if res.returncode != 0:
        raise RuntimeError((res.stderr or res.stdout or "Échec rendu Motion Studio")[-800:])

    previews = sorted(str(p.resolve()) for p in apercu_dir.glob("*.jpg")) if apercu_dir.exists() else []
    return {
        "ok": True,
        "slug": slug,
        "design": design_id,
        "duration_s": duration_s,
        "scenes_count": len(scenes),
        "plan": str(plan_file.resolve()),
        "previews": previews,
        "video": str(out_mp4.resolve()) if out_mp4.exists() else None,
    }
