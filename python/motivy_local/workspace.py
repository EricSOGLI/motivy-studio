"""Gestion unifiée du workspace Motivy (projets vidéo, visuels, carrousels, alertes Radar).

Partagé entre l'application Desktop (FastAPI local) et le serveur MCP (`motivy_mcp.py`).
"""
from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import threading
import time
import unicodedata
import uuid
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
PYTHON_DIR = ROOT_DIR / "python"
VIDEOS_DIR = ROOT_DIR / "vidéos"
IMAGES_DIR = ROOT_DIR / "images"
DETOURES_DIR = IMAGES_DIR / "detoures"
OUTPUTS_DIR = PYTHON_DIR / "outputs"
CAROUSEL_OUT_DIR = ROOT_DIR / "publisher" / "carousels" / "_desktop"
HISTORY_FILE = OUTPUTS_DIR / "desktop_history.json"

if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))
if str(ROOT_DIR / "scripts") not in sys.path:
    sys.path.insert(0, str(ROOT_DIR / "scripts"))

from . import config as _cfg
from . import director
from . import motion
from . import remotion_engine

_JOBS_LOCK = threading.Lock()
_JOBS: dict[str, dict[str, Any]] = {}
_EVENTS_LOCK = threading.Lock()
_EVENT_SEQ = 0
_EVENTS: list[dict[str, Any]] = []
_EVENTS_COND = threading.Condition(_EVENTS_LOCK)


TOKEN_FILE = Path(os.environ.get("MOTIVY_TOKEN_FILE") or Path.home() / ".motivy" / "api_token")


def api_token() -> str:
    try:
        return TOKEN_FILE.read_text(encoding="utf-8").strip()
    except OSError:
        return ""


def emit_event(kind: str, payload: dict[str, Any] | None = None, forward_http: bool = True) -> None:
    global _EVENT_SEQ
    with _EVENTS_COND:
        _EVENT_SEQ += 1
        _EVENTS.append({"seq": _EVENT_SEQ, "type": kind, "payload": payload or {}, "ts": time.time()})
        if len(_EVENTS) > 100:
            del _EVENTS[:-100]
        _EVENTS_COND.notify_all()
    if forward_http:
        def _ping():
            try:
                import urllib.request
                req = urllib.request.Request(
                    "http://127.0.0.1:8765/api/desktop/notify",
                    data=json.dumps({"type": kind, "payload": payload or {}}).encode("utf-8"),
                    headers={"Content-Type": "application/json", "X-Motivy-Token": api_token()},
                    method="POST",
                )
                urllib.request.urlopen(req, timeout=0.4).close()
            except Exception:
                pass
        threading.Thread(target=_ping, daemon=True).start()


def wait_events(since_seq: int, timeout: float = 20.0) -> list[dict[str, Any]]:
    with _EVENTS_COND:
        pending = [e for e in _EVENTS if e["seq"] > since_seq]
        if pending:
            return pending
        _EVENTS_COND.wait(timeout=timeout)
        return [e for e in _EVENTS if e["seq"] > since_seq]


def _slugify(text: str) -> str:
    norm = unicodedata.normalize("NFD", text.lower())
    ascii_txt = "".join(c for c in norm if unicodedata.category(c) != "Mn")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_txt).strip("-")
    return slug or f"projet-{uuid.uuid4().hex[:6]}"


def _load_groq_env() -> dict[str, str]:
    env = os.environ.copy()
    if not env.get("GROQ_API_KEY"):
        env_file = ROOT_DIR / "laravel" / ".env"
        if env_file.exists():
            for line in env_file.read_text(encoding="utf-8", errors="ignore").splitlines():
                if line.startswith("GROQ_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        env["GROQ_API_KEY"] = val
                        break
    if not env.get("GROQ_API_KEY"):  # clé rangée dans le coffre du système (keyring, service « motivy »)
        try:
            import keyring
            k = keyring.get_password("motivy", "groq")
            if k:
                env["GROQ_API_KEY"] = k
        except Exception:
            pass
    if not env.get("GROQ_API_KEY") and _cfg.valeur("ssh_groq"):
        env.setdefault("VIDEO_GROQ_SSH", _cfg.valeur("ssh_groq"))
    return env


def _probe_video(path: Path) -> dict[str, Any]:
    r = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-select_streams", "v:0",
            "-show_entries", "stream=width,height,r_frame_rate:format=duration",
            "-of", "json", str(path),
        ],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(r.stdout)
    stream = (info.get("streams") or [{}])[0]
    fmt_info = info.get("format") or {}
    return {
        "width": int(stream.get("width") or 1080),
        "height": int(stream.get("height") or 1920),
        "duration": round(float(fmt_info.get("duration") or 0.0), 2),
    }


def _default_cams(src_w: int, src_h: int, target_fmt: str) -> dict[str, list[int]]:
    tw, th = (1920, 1080) if target_fmt == "16:9" else (1080, 1920)
    target_ar = tw / th
    src_ar = src_w / max(1, src_h)

    if abs(src_ar - target_ar) < 0.05:
        wide = [0, 0, src_w, src_h]
    elif src_ar > target_ar:
        cw = int(round(src_h * target_ar))
        wide = [(src_w - cw) // 2, 0, cw, src_h]
    else:
        ch = int(round(src_w / target_ar))
        wide = [0, max(0, (src_h - ch) // 3), src_w, ch]

    wx, wy, ww, wh = wide
    mw = int(round(ww * 0.82))
    mh = int(round(wh * 0.82))
    mx = wx + (ww - mw) // 2
    my = wy + int(round((wh - mh) * 0.3))
    return {"W": wide, "M": [mx, my, mw, mh]}


def _project_dir(slug: str) -> Path:
    safe = Path(slug).name
    if not safe or safe in {".", ".."} or safe != slug:
        raise ValueError(f"Slug de projet invalide : {slug}")
    return VIDEOS_DIR / safe


def _project_status(proj_dir: Path) -> dict[str, Any]:
    proj_file = proj_dir / "projet.json"
    data = json.loads(proj_file.read_text(encoding="utf-8"))
    if data.get("style_mode") == remotion_engine.MODE:
        with _JOBS_LOCK:
            active_job = next((j for j in reversed(list(_JOBS.values()))
                               if j["slug"] == proj_dir.name and j["status"] == "running"), None)
        mf = remotion_engine.fichier_montage(proj_dir.name)
        base = {
            "slug": proj_dir.name,
            "name": data.get("title") or proj_dir.name,
            "style_mode": remotion_engine.MODE,
            "sfx_level": "bruitages",
            "format": data.get("format", "9:16"),
            "look": data.get("look", "naturel"),
            "palette": data.get("palette", "#FFD400"),
            "takes": data.get("takes", []),
            "assets_photos": [],
            "voiceover_audio": None,
            "music_file": data.get("music_file"),
            "script": data.get("script", ""),
            "has_scenes": mf.exists(),
            "preview_ready": False,
            "active_job": active_job,
            "updated_at": max(proj_file.stat().st_mtime, mf.stat().st_mtime if mf.exists() else 0),
        }
        base.update(remotion_engine.statut(proj_dir, data))
        return base
    if data.get("style_mode") == motion.MODE:
        with _JOBS_LOCK:
            active_job = next((j for j in reversed(list(_JOBS.values()))
                               if j["slug"] == proj_dir.name and j["status"] == "running"), None)
        cm = motion.chemin_moteur(proj_dir.name)
        base = {"slug": proj_dir.name, "name": data.get("title") or proj_dir.name, "style_mode": motion.MODE,
                "sfx_level": "sobre", "format": "9:16", "look": "motion", "palette": "nb", "takes": data.get("takes", []),
                "assets_photos": [], "voiceover_audio": None, "music_file": None, "script": data.get("script", ""),
                "has_scenes": False, "preview_ready": False, "active_job": active_job,
                "updated_at": max(proj_file.stat().st_mtime, cm.stat().st_mtime if cm.exists() else 0)}
        base.update(motion.statut(proj_dir, data))
        return base
    work = proj_dir / "work"
    takes = data.get("takes") or []
    tids = [str(t["id"]) for t in takes]
    final_mp4 = proj_dir / "rendus" / f"{data.get('name', proj_dir.name)}.mp4"
    contact_jpg = work / "planche_controle.jpg"

    steps = {
        "voix": bool(tids) and all((work / f"voice_{tid}.wav").exists() for tid in tids),
        "transcription": bool(tids) and all((work / f"transcript_{tid}.json").exists() for tid in tids),
        "plan": (work / "plan.json").exists(),
        "plans": (work / "aroll.mkv").exists(),
        "musique": (work / "music.wav").exists(),
        "calque": (work / "overlay_frames" / "frame_000001.png").exists(),
        "assemblage": final_mp4.exists(),
        "controle": (work / "controle.json").exists(),
    }

    plan_summary = None
    if (work / "plan.json").exists():
        try:
            plan_data = json.loads((work / "plan.json").read_text(encoding="utf-8"))
            plan_summary = {
                "duration": plan_data.get("duration"),
                "shots": len(plan_data.get("shots") or []),
                "words": len(plan_data.get("words") or []),
            }
        except (OSError, ValueError, AttributeError):
            pass

    controle = None
    if (work / "controle.json").exists():
        try:
            controle = json.loads((work / "controle.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            pass

    with _JOBS_LOCK:
        active_job = next(
            (j for j in reversed(list(_JOBS.values())) if j["slug"] == proj_dir.name and j["status"] == "running"),
            None,
        )

    return {
        "slug": proj_dir.name,
        "name": data.get("title") or data.get("name", proj_dir.name),
        "style_mode": data.get("style_mode", "motion"),
        "sfx_level": data.get("sfx_level", "sobre"),
        "format": data.get("format", "9:16"),
        "look": data.get("look", "cinema"),
        "palette": data.get("palette", "orange"),
        "takes": takes,
        "assets_photos": data.get("assets_photos", []),
        "voiceover_audio": data.get("voiceover_audio"),
        "music_file": data.get("music_file"),
        "script": data.get("script", ""),
        "has_scenes": (proj_dir / data.get("scenes", "scenes.py")).exists(),
        "steps": steps,
        "plan": plan_summary,
        "final_mp4": str(final_mp4) if final_mp4.exists() else None,
        "contact_sheet": str(contact_jpg) if contact_jpg.exists() else None,
        "preview_ready": (work / "preview" / "index.html").exists(),
        "controle": controle,
        "active_job": active_job,
        "updated_at": proj_file.stat().st_mtime,
    }


def list_projects() -> list[dict[str, Any]]:
    if not VIDEOS_DIR.exists():
        return []
    projects = []
    for p in VIDEOS_DIR.iterdir():
        if p.is_dir() and (p / "projet.json").exists():
            try:
                projects.append(_project_status(p))
            except Exception:
                continue
    projects.sort(key=lambda x: x["updated_at"], reverse=True)
    return projects


def get_project(slug: str) -> dict[str, Any]:
    pdir = _project_dir(slug)
    proj_file = pdir / "projet.json"
    if not proj_file.exists():
        raise FileNotFoundError(f"Projet introuvable : {slug}")
    status = _project_status(pdir)
    config_data = json.loads(proj_file.read_text(encoding="utf-8"))
    scenes_path = pdir / config_data.get("scenes", "scenes.py")
    scenes_css_path = pdir / "scenes.css"
    mode = config_data.get("style_mode")
    if mode == remotion_engine.MODE:
        status["config"] = remotion_engine.lire(slug) or config_data
    elif mode == motion.MODE:
        status["config"] = motion.lire(slug)
    else:
        status["config"] = config_data
    status["scenes_code"] = scenes_path.read_text(encoding="utf-8") if scenes_path.exists() else ""
    status["scenes_css"] = scenes_css_path.read_text(encoding="utf-8") if scenes_css_path.exists() else ""
    return status


def create_video_project(
    name: str,
    video_paths: list[str] | None = None,
    fmt: str = "9:16",
    script: str = "",
    palette: str = "orange",
    look: str = "cinema",
    slug: str | None = None,
    style_mode: str = "motion",
    sfx_level: str = "sobre",
    photo_paths: list[str] | None = None,
    voiceover_path: str | None = None,
    music_path: str | None = None,
    plage: list[float] | None = None,
) -> dict[str, Any]:
    if style_mode == "motion_roger":  # ancien nom
        style_mode = motion.MODE
    if style_mode not in (motion.MODE, remotion_engine.MODE):
        raise ValueError(
            f"style_mode invalide : choisir « {remotion_engine.MODE} » (Remotion Pro) ou « {motion.MODE} » (Motivy Classic)."
        )
    if fmt not in ("9:16", "16:9", "1:1"):
        raise ValueError("Format invalide : choisir '9:16', '16:9' ou '1:1'.")
    if style_mode == motion.MODE and fmt == "1:1":
        raise ValueError("Le format 1:1 nécessite le moteur « remotion ».")
    video_paths = video_paths or []
    if not video_paths and not (style_mode == "vlog" and (photo_paths or voiceover_path)):
        raise ValueError("Fournir au moins un chemin de vidéo.")

    resolved_paths: list[Path] = []
    for vp in video_paths:
        p = Path(vp).expanduser().resolve()
        if not p.exists():
            raise FileNotFoundError(f"Vidéo introuvable : {vp}")
        resolved_paths.append(p)

    resolved_photos: list[str] = []
    for pp in (photo_paths or []):
        p = Path(pp).expanduser().resolve()
        if not p.exists():
            raise FileNotFoundError(f"Photo introuvable : {pp}")
        resolved_photos.append(str(p))

    vo_resolved = None
    if voiceover_path:
        vp = Path(voiceover_path).expanduser().resolve()
        if not vp.exists():
            raise FileNotFoundError(f"Audio voix off introuvable : {voiceover_path}")
        vo_resolved = str(vp)

    music_resolved = None
    if music_path:
        mp = Path(music_path).expanduser().resolve()
        if not mp.exists():
            raise FileNotFoundError(f"Musique introuvable : {music_path}")
        music_resolved = str(mp)

    base_slug = _slugify(slug or name)
    pdir = VIDEOS_DIR / base_slug
    if pdir.exists() and (pdir / "projet.json").exists() and not slug:
        base_slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"
        pdir = VIDEOS_DIR / base_slug
    pdir.mkdir(parents=True, exist_ok=True)
    (pdir / "work").mkdir(exist_ok=True)
    (pdir / "rendus").mkdir(exist_ok=True)

    if style_mode == remotion_engine.MODE:
        remotion_engine.creer(
            pdir,
            base_slug,
            name,
            resolved_paths,
            script=script,
            fmt=fmt,
            look=look,
            music_path=music_resolved,
        )
        emit_event("project_updated", {"slug": base_slug})
        return get_project(base_slug)

    if style_mode == motion.MODE:
        motion.creer(pdir, base_slug, name, resolved_paths, script, plage)
        emit_event("project_updated", {"slug": base_slug})
        return get_project(base_slug)

    if resolved_paths:
        probe = _probe_video(resolved_paths[0])
        cams = _default_cams(probe["width"], probe["height"], fmt)
    else:
        cams = {"W": [0, 0, 1920, 1080], "M": [173, 58, 1574, 885]} if fmt == "16:9" else {"W": [0, 0, 1080, 1920], "M": [97, 104, 886, 1574]}
    takes = [{"id": str(i + 1), "file": str(p)} for i, p in enumerate(resolved_paths)]

    config_data = {
        "name": base_slug,
        "title": name,
        "style_mode": style_mode,
        "sfx_level": sfx_level,
        "format": fmt,
        "takes": takes,
        "cams": cams,
        "cam_order": ["W", "M"],
        "blocks": [],
        "exclude": [],
        "fix": {},
        "look": look,
        "blur": {"W": 0, "M": 0} if style_mode == "rural" else {"W": 5, "M": 6},
        "palette": palette,
        "music": {"bpm": 92, "energy": 0.5, "level": 0.32},
        "scenes": "scenes.py",
        "script": script,
        "assets_photos": resolved_photos,
        "voiceover_audio": vo_resolved,
        "music_file": music_resolved,
    }
    (pdir / "projet.json").write_text(json.dumps(config_data, ensure_ascii=False, indent=2), encoding="utf-8")

    scenes_path = pdir / "scenes.py"
    if not scenes_path.exists():
        scenes_path.write_text(
            "# Habillages HyperFrames pour ce projet.\n"
            "# Fonctions disponibles : at(mot, apres), gfx(debut, fin, id, html, js, hide), sfx(t, fichier, vol), broll(...), screen(...), callout(...)\n",
            encoding="utf-8",
        )

    emit_event("project_updated", {"slug": base_slug})
    return get_project(base_slug)


def update_video_config(slug: str, patch: dict[str, Any]) -> dict[str, Any]:
    pdir = _project_dir(slug)
    proj_file = pdir / "projet.json"
    if not proj_file.exists():
        raise FileNotFoundError(f"Projet introuvable : {slug}")

    mode = json.loads(proj_file.read_text(encoding="utf-8")).get("style_mode")
    if mode == remotion_engine.MODE:
        remotion_engine.modifier(slug, pdir, patch)
        emit_event("project_updated", {"slug": slug})
        return get_project(slug)
    if mode == motion.MODE:
        motion.modifier(slug, patch)
        emit_event("project_updated", {"slug": slug})
        return get_project(slug)

    allowed = {"blocks", "exclude", "fix", "look", "blur", "palette", "music", "script", "gap", "max_shot", "tail", "backdrop", "cams", "cam_order", "format", "title"}
    data = json.loads(proj_file.read_text(encoding="utf-8"))
    for k, v in patch.items():
        if k in allowed and v is not None:
            data[k] = v
    proj_file.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    emit_event("project_updated", {"slug": slug})
    return get_project(slug)


def get_transcript(slug: str) -> dict[str, Any]:
    pdir = _project_dir(slug)
    proj_file = pdir / "projet.json"
    if not proj_file.exists():
        raise FileNotFoundError(f"Projet introuvable : {slug}")
    data = json.loads(proj_file.read_text(encoding="utf-8"))
    if data.get("style_mode") == remotion_engine.MODE:
        return {"slug": slug, "script": data.get("script", ""), **remotion_engine.transcription(pdir)}
    if data.get("style_mode") == motion.MODE:
        return {"slug": slug, "script": motion.lire(slug).get("script", ""), **motion.transcription(pdir)}
    work = pdir / "work"

    takes_transcripts = {}
    for t in data.get("takes") or []:
        tid = str(t["id"])
        tf = work / f"transcript_{tid}.json"
        if tf.exists():
            takes_transcripts[tid] = json.loads(tf.read_text(encoding="utf-8"))

    plan = None
    pf = work / "plan.json"
    if pf.exists():
        plan = json.loads(pf.read_text(encoding="utf-8"))

    return {
        "slug": slug,
        "script": data.get("script", ""),
        "takes_transcripts": takes_transcripts,
        "plan": plan,
    }


def start_video_job(slug: str, steps: list[str] | None = None, redo: list[str] | None = None, wait_seconds: float = 0.0) -> dict[str, Any]:
    pdir = _project_dir(slug)
    proj_file = pdir / "projet.json"
    if not proj_file.exists():
        raise FileNotFoundError(f"Projet introuvable : {slug}")

    mode = json.loads(proj_file.read_text(encoding="utf-8")).get("style_mode")
    if mode == remotion_engine.MODE:
        valid_steps = [s for s in (steps or []) if s in remotion_engine.ETAPES]
        valid_redo = [s for s in (redo or []) if s in remotion_engine.ETAPES]
        cmds = remotion_engine.commandes(pdir, valid_steps, valid_redo)
        cwd = remotion_engine.REMOTION_DIR
        all_etapes = remotion_engine.ETAPES
    elif mode == motion.MODE:
        valid_steps = [s for s in (steps or []) if s in motion.ETAPES]
        valid_redo = []
        cmds = motion.commandes(pdir, valid_steps)
        cwd = motion.ROOT_DIR
        all_etapes = motion.ETAPES
    else:
        raise RuntimeError("Ce projet n'est ni un projet Remotion Pro ni un projet Motion (ancien moteur retiré). Recrée-le avec Motivy.")

    job_id = f"job_{uuid.uuid4().hex[:10]}"
    job = {
        "job_id": job_id,
        "slug": slug,
        "steps": valid_steps or all_etapes,
        "redo": valid_redo,
        "status": "running",
        "current_step": None,
        "logs": [],
        "started_at": time.time(),
        "finished_at": None,
        "error": None,
        "returncode": None,
    }
    with _JOBS_LOCK:
        _JOBS[job_id] = job

    def _runner():
        env = _load_groq_env()
        env["PYTHONUTF8"] = "1"
        try:
            rc = 0
            for label, cmd in cmds:
                if label:
                    with _JOBS_LOCK:
                        job["current_step"] = label
                        job["logs"].append(f"▶ {label}")
                sortie: list[str] = []
                proc = subprocess.Popen(
                    cmd,
                    cwd=str(cwd),
                    env=env,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                )
                assert proc.stdout is not None
                for raw_line in proc.stdout:
                    line = raw_line.rstrip()
                    if not line:
                        continue
                    sortie.append(line)
                    with _JOBS_LOCK:
                        job["logs"].append(line)
                        if len(job["logs"]) > 200:
                            job["logs"] = job["logs"][-200:]
                        if line.startswith("▶ "):
                            job["current_step"] = line[2:].strip()
                rc = proc.wait()
                if label and label.startswith("analyse : reprises"):
                    (pdir / "work" / "reprises.txt").write_text("\n".join(sortie), encoding="utf-8")
                if rc != 0:
                    break
            with _JOBS_LOCK:
                job["returncode"] = rc
                job["finished_at"] = time.time()
                if rc == 0:
                    job["status"] = "done"
                else:
                    job["status"] = "error"
                    job["error"] = f"moteur terminé avec le code {rc}"
        except Exception as e:
            with _JOBS_LOCK:
                job["status"] = "error"
                job["finished_at"] = time.time()
                job["error"] = str(e)
        try:
            (pdir / "work" / "last_job.json").write_text(json.dumps(job, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            pass
        emit_event("job_finished", {"slug": slug, "job_id": job_id, "status": job["status"]})

    thread = threading.Thread(target=_runner, daemon=True)
    thread.start()
    emit_event("job_started", {"slug": slug, "job_id": job_id})

    if wait_seconds > 0:
        thread.join(timeout=wait_seconds)

    return get_job(job_id)


def get_job(job_id: str) -> dict[str, Any]:
    with _JOBS_LOCK:
        job = _JOBS.get(job_id)
        if not job:
            raise KeyError(f"Job introuvable : {job_id}")
        return dict(job, logs=list(job["logs"]))


def list_jobs(slug: str | None = None) -> list[dict[str, Any]]:
    with _JOBS_LOCK:
        jobs = list(_JOBS.values())
    if slug:
        jobs = [j for j in jobs if j["slug"] == slug]
    jobs.sort(key=lambda j: j["started_at"], reverse=True)
    return [dict(j, logs=list(j["logs"][-30:])) for j in jobs[:25]]


def _record_history(entry: dict[str, Any]) -> None:
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    items = []
    if HISTORY_FILE.exists():
        try:
            items = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        except Exception:
            items = []
    items.insert(0, entry)
    items = items[:80]
    HISTORY_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def list_history() -> list[dict[str, Any]]:
    if not HISTORY_FILE.exists():
        return []
    try:
        return json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def list_assets() -> dict[str, Any]:
    from graphic_engine import STYLES, PLATFORM_SIZES
    import carousel_panorama

    detoures = sorted(p.name for p in DETOURES_DIR.glob("*.png")) if DETOURES_DIR.exists() else []
    raw_photos = sorted(p.name for p in IMAGES_DIR.iterdir() if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}) if IMAGES_DIR.exists() else []

    return {
        "detoures": detoures,
        "detoures_dir": str(DETOURES_DIR.resolve()),
        "photos": raw_photos,
        "graphic_styles": list(STYLES.keys()),
        "graphic_platforms": {k: {"width": v[0], "height": v[1]} for k, v in PLATFORM_SIZES.items()},
        "graphic_layouts": ["classic", "hook", "features", "split", "editorial"],
        "video_palettes": ["orange", "roger", "codebox"],
        "video_looks": ["cinema", "net", "film", "sombre", "lumineux", "naturel"],
        "carousel_themes": list(carousel_panorama.THEMES.keys()),
    }


def render_visual(
    title: str,
    subtitle: str = "",
    style_slug: str = "amber_studio",
    platform: str = "portrait_post",
    layout: str = "classic",
    cards: list[str] | None = None,
    bubbles: list[str] | None = None,
    accent_color: str | None = None,
    avatar_path: str | None = None,
    series: str | None = None,
    series_number: int | None = None,
    brand_name: str = "",
    brand_title: str = "",
    signature: str = "",
    qr: bool = False,
    outline: str | None = "marker",
) -> dict[str, Any]:
    from graphic_engine import render_graphic

    job_id = f"visual_{uuid.uuid4().hex[:10]}"
    cfg: dict[str, Any] = {
        "job_id": job_id,
        "title": title,
        "subtitle": subtitle,
        "style_slug": style_slug,
        "platform": platform,
        "layout": layout,
        "brand_name": brand_name,
        "brand_title": brand_title,
        "signature": signature,
        "qr": qr,
    }
    if cards:
        cfg["cards"] = cards[:3]
    if bubbles:
        cfg["bubbles"] = bubbles[:2]
    if accent_color:
        cfg["accent_color"] = accent_color
    if avatar_path:
        ap = Path(avatar_path)
        if not ap.is_absolute():
            for base in (DETOURES_DIR, IMAGES_DIR, PYTHON_DIR / "assets", ROOT_DIR):
                if (base / avatar_path).exists():
                    ap = base / avatar_path
                    break
        cfg["avatar_path"] = str(ap)
    if series:
        cfg["series"] = series
    if series_number:
        cfg["series_number"] = series_number
    if outline:
        cfg["outline"] = outline

    out_path = render_graphic(cfg)
    entry = {
        "id": job_id,
        "type": "visual",
        "title": title,
        "style": style_slug,
        "layout": layout,
        "platform": platform,
        "file_path": str(out_path.resolve()),
        "created_at": time.time(),
    }
    _record_history(entry)
    emit_event("visual_rendered", {"id": job_id, "file_path": entry["file_path"]})
    return entry


def render_carousel(spec: dict[str, Any], prefix: str | None = None) -> dict[str, Any]:
    import carousel_panorama

    CAROUSEL_OUT_DIR.mkdir(parents=True, exist_ok=True)
    pref = _slugify(prefix or f"carrousel-{uuid.uuid4().hex[:6]}")
    spec_dir = CAROUSEL_OUT_DIR / pref
    spec_dir.mkdir(parents=True, exist_ok=True)

    normalized = json.loads(json.dumps(spec))
    for slide in normalized.get("slides") or []:
        photo = slide.get("photo")
        if not photo:
            continue
        cand = Path(photo)
        if not cand.is_absolute():
            if (DETOURES_DIR / photo).exists():
                cand = DETOURES_DIR / photo
            elif (ROOT_DIR / photo).exists():
                cand = ROOT_DIR / photo
        if cand.exists():
            slide["photo"] = str(cand.resolve())

    spec_path = spec_dir / "spec.json"
    spec_path.write_text(json.dumps(normalized, ensure_ascii=False, indent=2), encoding="utf-8")

    carousel_panorama.build(str(spec_path), str(spec_dir), pref)

    slides = sorted(str(p.resolve()) for p in spec_dir.glob(f"{pref}_slide_*.png"))
    pdf = spec_dir / f"{pref}.pdf"
    preview = spec_dir / f"{pref}_apercu.jpg"

    entry = {
        "id": pref,
        "type": "carousel",
        "title": (normalized.get("slides") or [{}])[0].get("head", pref),
        "theme": normalized.get("theme", "vert"),
        "slides": slides,
        "pdf_path": str(pdf.resolve()) if pdf.exists() else None,
        "preview_path": str(preview.resolve()) if preview.exists() else None,
        "file_path": slides[0] if slides else None,
        "created_at": time.time(),
    }
    _record_history(entry)
    emit_event("carousel_rendered", {"id": pref})
    return entry


def render_contact_sheet(slug: str, source: str = "auto", cols: int = 4, rows: int = 3) -> dict[str, Any]:
    pdir = _project_dir(slug)
    proj_file = pdir / "projet.json"
    if not proj_file.exists():
        raise FileNotFoundError(f"Projet introuvable : {slug}")
    data = json.loads(proj_file.read_text(encoding="utf-8"))
    work = pdir / "work"
    final_mp4 = pdir / "rendus" / f"{data.get('name', slug)}.mp4"
    aroll_mp4 = work / "aroll.mp4"

    target = final_mp4 if source == "final" else aroll_mp4 if source == "aroll" else (final_mp4 if final_mp4.exists() else aroll_mp4)
    if not target.exists():
        raise FileNotFoundError("Aucune vidéo assemblée (ni rendu final, ni aroll.mp4) pour générer la planche.")

    info = _probe_video(target)
    dur = max(1.0, info["duration"])
    n_tiles = max(2, cols * rows)
    fps_val = n_tiles / dur
    out_jpg = work / "planche_controle.jpg"

    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-i", str(target),
            "-vf", f"fps={fps_val:.4f},scale=360:-1,tile={cols}x{rows}",
            "-frames:v", "1", "-q:v", "3", str(out_jpg),
        ],
        check=True,
    )
    emit_event("project_updated", {"slug": slug})
    return {"slug": slug, "source": str(target), "file_path": str(out_jpg.resolve()), "duration": dur}


def delete_project(slug: str) -> dict[str, Any]:
    import shutil
    pdir = _project_dir(slug)
    if not pdir.exists():
        raise FileNotFoundError(f"Projet introuvable : {slug}")
    shutil.rmtree(pdir)
    emit_event("project_deleted", {"slug": slug})
    return {"deleted": slug}


def get_rules(profil: str | None = None) -> dict[str, Any]:
    """Règles de montage : profil du créateur (couleurs, limites), son guide de plans, et le guide du moteur."""
    from . import profils as _profils
    nom = profil or _cfg.valeur("profil")
    p = _profils._moteur.charger(nom)
    moteur = ROOT_DIR / "publisher" / "videos" / "GUIDE_MONTAGE_AGENT.md"
    carousel_guide = ROOT_DIR / "GUIDE_VISUELS_ET_PUBLICATIONS_CLAUDE_CODE.md"
    remotion_effets = ROOT_DIR / "skills" / "motivy-remotion" / "references" / "effets.md"
    return {
        "profil_nom": nom,
        "profil": {k: v for k, v in p.items() if not k.startswith("_")},
        "guide_profil": p.get("_guide", ""),
        "video_rules": moteur.read_text(encoding="utf-8") if moteur.exists() else "",
        "remotion_style": remotion_engine.lire_style(),
        "remotion_guide": remotion_effets.read_text(encoding="utf-8") if remotion_effets.exists() else "",
        "carousel_guide": carousel_guide.read_text(encoding="utf-8")[:6000] if carousel_guide.exists() else "",
    }


SFX_BUNDLED_DIR = Path.home() / ".claude" / "skills" / "media-use" / "audio" / "assets" / "sfx"
SFX_ALLOWED_EXTS = {".mp3", ".wav", ".ogg", ".flac", ".m4a"}


def list_local_sfx() -> list[dict[str, Any]]:
    files: list[dict[str, Any]] = []
    files.extend(remotion_engine.lister_sfx())
    if SFX_BUNDLED_DIR.exists():
        for p in sorted(SFX_BUNDLED_DIR.iterdir(), key=lambda x: x.name.lower()):
            if p.is_file() and p.suffix.lower() in SFX_ALLOWED_EXTS:
                files.append({"name": p.name, "source": "local", "path": str(p.resolve()), "size": p.stat().st_size})
    return files


def generate_earshot_sfx(
    description: str,
    filename: str = "",
    dur: float | None = None,
    seed: int | None = None,
    sound: str = "",
) -> dict[str, Any]:
    desc = (description or "").strip()
    if not desc and not sound.strip():
        raise ValueError("description (ou sound id) requise pour Earshot")

    base_name = Path(filename).name if filename.strip() else re.sub(r"[^a-zA-Z0-9]+", "-", desc.lower()).strip("-")[:48] or "earshot-sfx"
    ext = Path(base_name).suffix.lower()
    if ext not in {".wav", ".mp3", ".ogg", ".flac"}:
        stem = Path(base_name).stem or "earshot-sfx"
        ext = ".wav"
    else:
        stem = Path(base_name).stem
    safe_stem = re.sub(r"[^a-zA-Z0-9._-]+", "-", stem).strip("-") or "earshot-sfx"
    safe_name = f"{safe_stem}{ext}"

    SFX_BUNDLED_DIR.mkdir(parents=True, exist_ok=True)
    dest = SFX_BUNDLED_DIR / safe_name

    cmd = [sys.executable, "-m", "earshot", "make"]
    if desc:
        cmd.append(desc)
    cmd.extend(["-o", str(dest), "--json"])
    if sound.strip():
        cmd.extend(["--sound", sound.strip()])
    if dur is not None:
        cmd.extend(["--dur", str(dur)])
    if seed is not None:
        cmd.extend(["--seed", str(seed)])

    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=90)
    if proc.returncode != 0 or not dest.exists():
        raise RuntimeError(proc.stderr.strip() or proc.stdout.strip() or f"earshot make exit {proc.returncode}")

    meta: dict[str, Any] = {}
    try:
        meta = json.loads(proc.stdout)
    except Exception:
        meta = {"raw_output": proc.stdout.strip()}

    emit_event("sfx_generated", {"name": safe_name, "sound": meta.get("sound")})
    return {
        "name": safe_name,
        "path": str(dest.resolve()),
        "size": dest.stat().st_size,
        "sound": meta.get("sound"),
        "summary": meta.get("summary"),
        "also": meta.get("also", []),
        "takes": meta.get("takes", []),
    }


def inspect_audio_earshot(audio_path: str) -> dict[str, Any]:
    p = Path(audio_path).expanduser().resolve()
    if not p.exists() or not p.is_file():
        raise FileNotFoundError(f"Fichier audio introuvable : {audio_path}")
    cmd = [sys.executable, "-m", "earshot", "measure", str(p), "--json"]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or proc.stdout.strip() or f"earshot measure exit {proc.returncode}")
    try:
        data = json.loads(proc.stdout)
    except Exception:
        data = {"raw_output": proc.stdout.strip()}
    return {"path": str(p), "measurements": data}


def search_openverse_sfx(query: str, limit: int = 6) -> dict[str, Any]:
    import httpx

    q = query.strip()
    local_matches = [s for s in list_local_sfx() if q.lower() in s["name"].lower()]
    remote_results: list[dict[str, Any]] = []
    if q:
        try:
            resp = httpx.get(
                "https://api.openverse.org/v1/audio/",
                params={"q": q, "page_size": max(1, min(limit, 15)), "license_type": "commercial"},
                headers={"User-Agent": "MotivyStudio/1.0"},
                timeout=10.0,
            )
            if resp.status_code == 200:
                for item in resp.json().get("results") or []:
                    remote_results.append({
                        "title": item.get("title"),
                        "creator": item.get("creator"),
                        "duration_ms": item.get("duration"),
                        "license": item.get("license"),
                        "url": item.get("url"),
                        "attribution": item.get("attribution"),
                    })
        except Exception as exc:
            return {"query": q, "local": local_matches, "openverse": [], "error": str(exc)}
    return {"query": q, "local": local_matches, "openverse": remote_results}


def download_openverse_sfx(url: str, filename: str, attribution: str = "") -> dict[str, Any]:
    import httpx

    safe_name = re.sub(r"[^a-zA-Z0-9._-]+", "-", Path(filename).name).strip("-")
    if not safe_name.endswith(".mp3"):
        safe_name = f"{safe_name}.mp3"
    SFX_BUNDLED_DIR.mkdir(parents=True, exist_ok=True)
    dest = SFX_BUNDLED_DIR / safe_name

    resp = httpx.get(url, headers={"User-Agent": "MotivyStudio/1.0"}, timeout=20.0, follow_redirects=True)
    resp.raise_for_status()
    dest.write_bytes(resp.content)

    if attribution:
        credits_file = SFX_BUNDLED_DIR / "CREDITS.md"
        with credits_file.open("a", encoding="utf-8") as fh:
            fh.write(f"- `{safe_name}`: {attribution}\n")

    return {"name": safe_name, "path": str(dest.resolve()), "size": dest.stat().st_size}


def encode_preview_image_b64(path: str | Path, max_side: int = 1100) -> str | None:
    p = Path(path)
    if not p.exists():
        return None
    from io import BytesIO
    from PIL import Image

    img = Image.open(p).convert("RGB")
    if max(img.size) > max_side:
        img.thumbnail((max_side, max_side))
    buf = BytesIO()
    img.save(buf, format="JPEG", quality=82)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def probe_local_video(video_path: str) -> dict[str, Any]:
    p = Path(video_path).expanduser().resolve()
    if not p.exists() or not p.is_file():
        raise FileNotFoundError(f"Fichier introuvable : {video_path}")
    info = _probe_video(p)
    info["path"] = str(p)
    info["name"] = p.name
    info["size_mb"] = round(p.stat().st_size / (1024 * 1024), 1)
    return info


def get_overview() -> dict[str, Any]:
    projects = list_projects()
    history = list_history()
    visuals = [h for h in history if h.get("type") == "visual"]
    carousels = [h for h in history if h.get("type") == "carousel"]
    return {
        "counts": {
            "projects": len(projects),
            "videos_done": sum(1 for p in projects if p.get("final_mp4")),
            "visuals": len(visuals),
            "carousels": len(carousels),
        },
        "recent_projects": projects[:6],
        "recent_visuals": visuals[:6],
        "recent_carousels": carousels[:4],
        "jobs": list_jobs(),
    }


def get_diagnostics() -> dict[str, Any]:
    env = _load_groq_env()
    mcp_script = (PYTHON_DIR / "motivy_mcp.py").resolve()
    return {
        "groq_configured": bool(env.get("GROQ_API_KEY")),
        "mcp_script": str(mcp_script),
        "mcp_config_snippet": {
            "motivy": {
                "command": "py",
                "args": ["-u", str(mcp_script).replace("\\", "/")],
                "env": {"PYTHONIOENCODING": "utf-8"},
            }
        },
        "videos_dir": str(VIDEOS_DIR.resolve()),
        "outputs_dir": str(OUTPUTS_DIR.resolve()),
        "rules": get_rules(),
    }


_RECEPTEUR: dict[str, Any] = {}


def start_recepteur(dossier: str | None = None) -> dict[str, Any]:
    """Démarre le récepteur iPhone (Wi-Fi) ; chaque vidéo reçue déclenche l'évènement fichier_recu."""
    dossier = dossier or _cfg.valeur("dossier_reception")
    proc = _RECEPTEUR.get("proc")
    if proc and proc.poll() is None:
        return {k: v for k, v in _RECEPTEUR.items() if k != "proc"}
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    qr = OUTPUTS_DIR / "recepteur_qr.png"
    env = dict(os.environ, MOTIVY_QR_OUT=str(qr), MOTIVY_NO_OPEN="1", PYTHONUTF8="1")
    proc = subprocess.Popen([sys.executable, "-u", str(ROOT_DIR / "publisher" / "videos" / "recevoir.py"), dossier],
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", env=env)
    url = ""
    assert proc.stdout is not None
    for _ in range(20):
        line = proc.stdout.readline()
        if not line:
            break
        if line.startswith("URL: "):
            url = line[5:].strip()
            break
    if not url:
        proc.kill()
        raise RuntimeError("Le récepteur n'a pas démarré.")

    def _lire():
        for line in proc.stdout:
            if line.startswith("RECU: "):
                emit_event("fichier_recu", {"path": line[6:].strip()})

    threading.Thread(target=_lire, daemon=True).start()
    for _ in range(20):
        if qr.exists():
            break
        time.sleep(0.1)
    _RECEPTEUR.clear()
    _RECEPTEUR.update(proc=proc, url=url, qr=str(qr), dossier=dossier)
    return {"url": url, "qr": str(qr), "dossier": dossier}


def stop_recepteur() -> dict[str, Any]:
    proc = _RECEPTEUR.pop("proc", None)
    if proc and proc.poll() is None:
        proc.terminate()
    _RECEPTEUR.clear()
    return {"ok": True}


def get_radar_alerts(limit: int = 12) -> list[dict[str, Any]]:
    """Dernières publications repérées par le radar (base locale ~/.motivy/radar.db)."""
    from . import radar
    return radar.alertes(limit)


def remotion_info() -> dict[str, Any]:
    return remotion_engine.info()


def remotion_style(patch: dict[str, Any] | None = None) -> dict[str, Any]:
    if patch:
        out = remotion_engine.ecrire_style(patch)
        emit_event("remotion_style_updated", {"style": out})
        return out
    return remotion_engine.lire_style()


def remotion_storyboard(slug: str, ouvrir: bool = True) -> dict[str, Any]:
    _project_dir(slug)
    return remotion_engine.lancer_storyboard(slug, ouvrir=ouvrir)


def remotion_storyboard_feedback(slug: str) -> dict[str, Any]:
    _project_dir(slug)
    return remotion_engine.lire_retours(slug)


def remotion_storyboard_data(slug: str) -> dict[str, Any]:
    _project_dir(slug)
    return remotion_engine.lire_storyboard_data(slug)


def remotion_save_retours(
    slug: str,
    tout_est_bon: bool,
    general: str = "",
    changements: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    _project_dir(slug)
    out = remotion_engine.enregistrer_retours(slug, tout_est_bon, general, changements)
    emit_event("storyboard_retours_saved", {"slug": slug, "toutEstBon": out["retours_json"]["toutEstBon"]})
    return out


def remotion_list_medias() -> dict[str, Any]:
    return remotion_engine.lister_medias()


def remotion_import_media(category: str, source_path: str) -> dict[str, Any]:
    out = remotion_engine.importer_media(category, source_path)
    emit_event("media_imported", out)
    return out


def _run_remotion_cmd_job(slug: str, label: str, cmd: list[str], wait_seconds: float = 2.0) -> dict[str, Any]:
    job_id = f"job_{uuid.uuid4().hex[:10]}"
    job: dict[str, Any] = {
        "job_id": job_id,
        "slug": slug,
        "steps": [label],
        "redo": [],
        "status": "running",
        "current_step": label,
        "logs": [f"▶ {label}"],
        "started_at": time.time(),
        "finished_at": None,
        "error": None,
        "returncode": None,
    }
    with _JOBS_LOCK:
        _JOBS[job_id] = job

    def _runner():
        try:
            proc = subprocess.Popen(
                cmd,
                cwd=str(remotion_engine.REMOTION_DIR),
                env=os.environ.copy(),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            assert proc.stdout is not None
            for raw_line in proc.stdout:
                line = raw_line.rstrip()
                if not line:
                    continue
                with _JOBS_LOCK:
                    job["logs"].append(line)
                    if len(job["logs"]) > 200:
                        job["logs"] = job["logs"][-200:]
            rc = proc.wait()
            with _JOBS_LOCK:
                job["returncode"] = rc
                job["finished_at"] = time.time()
                job["status"] = "done" if rc == 0 else "error"
                if rc != 0:
                    job["error"] = f"commande terminée avec le code {rc}"
        except Exception as exc:
            with _JOBS_LOCK:
                job["status"] = "error"
                job["finished_at"] = time.time()
                job["error"] = str(exc)
        emit_event("job_finished", {"slug": slug, "job_id": job_id, "status": job["status"]})

    t = threading.Thread(target=_runner, daemon=True)
    t.start()
    emit_event("job_started", {"slug": slug, "job_id": job_id})
    if wait_seconds > 0:
        t.join(timeout=wait_seconds)
    return get_job(job_id)


def start_remotion_recut_job(slug: str, seuil_db: float = -35.0, coupes: str | None = None) -> dict[str, Any]:
    pdir = _project_dir(slug)
    label, cmd = remotion_engine.commande_recouper(pdir, seuil_db=seuil_db, coupes=coupes)
    return _run_remotion_cmd_job(slug, label, cmd, wait_seconds=1.5)


def start_whisper_install_job(modele: str = "small") -> dict[str, Any]:
    label, cmd = remotion_engine.commande_whisper_model(modele)
    return _run_remotion_cmd_job(f"whisper:{modele}", label, cmd, wait_seconds=1.5)


def director_status() -> dict[str, Any]:
    return director.provider_status()


def auto_edit_project(slug: str, instructions: str = "", provider: str | None = None) -> dict[str, Any]:
    pdir = _project_dir(slug)
    res = director.planifier_montage(slug, pdir, instructions=instructions, provider=provider)
    emit_event("project_updated", {"slug": slug, "auto_edit": True})
    return res


def apply_storyboard_auto(slug: str, provider: str | None = None) -> dict[str, Any]:
    pdir = _project_dir(slug)
    res = director.appliquer_retours(slug, pdir, provider=provider)
    emit_event("project_updated", {"slug": slug, "storyboard_applied": True})
    return res


def generate_publication_pack(slug: str, provider: str | None = None) -> dict[str, Any]:
    pdir = _project_dir(slug)
    return director.generer_pack_publication(slug, pdir, provider=provider)


def generate_carousel_from_video(slug: str, theme: str = "editorial_clair", provider: str | None = None) -> dict[str, Any]:
    pdir = _project_dir(slug)
    return director.generer_carrousel_depuis_video(slug, pdir, theme=theme, provider=provider)


def import_visual_photo(source_path: str) -> dict[str, Any]:
    import shutil
    src = Path(source_path).expanduser().resolve()
    if not src.exists() or not src.is_file():
        raise FileNotFoundError(f"Photo introuvable : {source_path}")
    DETOURES_DIR.mkdir(parents=True, exist_ok=True)
    safe = re.sub(r"[^a-zA-Z0-9._-]+", "-", src.name).strip("-") or src.name
    dest = DETOURES_DIR / safe
    shutil.copy2(src, dest)
    return {"name": safe, "path": str(dest.resolve())}


def extract_thumbnail_frame(slug: str, sec: float = 2.0) -> dict[str, Any]:
    pdir = _project_dir(slug)
    fiche = json.loads((pdir / "projet.json").read_text(encoding="utf-8"))
    final_mp4 = pdir / "rendus" / f"{slug}.mp4"
    takes = fiche.get("takes") or []
    src = final_mp4 if final_mp4.exists() else (Path(takes[0]["file"]) if takes else None)
    if not src or not src.exists():
        raise FileNotFoundError(f"Aucune vidéo disponible pour extraire une miniature sur « {slug} ».")
    DETOURES_DIR.mkdir(parents=True, exist_ok=True)
    out = DETOURES_DIR / f"{slug}-frame.png"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(max(0.0, sec)), "-i", str(src), "-frames:v", "1", str(out)],
        check=True,
    )
    return {"slug": slug, "name": out.name, "path": str(out.resolve())}


def start_remotion_motion_job(
    composition: str = "MotionOsint",
    apercu: bool = False,
    out_path: str | None = None,
    wait_seconds: float = 5.0,
) -> dict[str, Any]:
    label, cmd, target = remotion_engine.commande_motion_design(composition, apercu=apercu, out_path=out_path)
    job_id = f"job_{uuid.uuid4().hex[:10]}"
    job: dict[str, Any] = {
        "job_id": job_id,
        "slug": f"motion-design:{composition}",
        "steps": [label],
        "redo": [],
        "status": "running",
        "current_step": label,
        "logs": [f"▶ {label}"],
        "output_path": str(target) if not apercu else str(remotion_engine.PUBLIC_MOTION_DIR),
        "started_at": time.time(),
        "finished_at": None,
        "error": None,
        "returncode": None,
    }
    with _JOBS_LOCK:
        _JOBS[job_id] = job

    def _runner():
        env = os.environ.copy()
        try:
            proc = subprocess.Popen(
                cmd,
                cwd=str(remotion_engine.REMOTION_DIR),
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            assert proc.stdout is not None
            for raw_line in proc.stdout:
                line = raw_line.rstrip()
                if not line:
                    continue
                with _JOBS_LOCK:
                    job["logs"].append(line)
                    if len(job["logs"]) > 200:
                        job["logs"] = job["logs"][-200:]
            rc = proc.wait()
            with _JOBS_LOCK:
                job["returncode"] = rc
                job["finished_at"] = time.time()
                job["status"] = "done" if rc == 0 else "error"
                if rc != 0:
                    job["error"] = f"rendu-motion terminé avec le code {rc}"
        except Exception as exc:
            with _JOBS_LOCK:
                job["status"] = "error"
                job["finished_at"] = time.time()
                job["error"] = str(exc)
        emit_event("job_finished", {"slug": job["slug"], "job_id": job_id, "status": job["status"]})

    thread = threading.Thread(target=_runner, daemon=True)
    thread.start()
    emit_event("job_started", {"slug": job["slug"], "job_id": job_id})
    if wait_seconds > 0:
        thread.join(timeout=wait_seconds)
    return get_job(job_id)


def start_broll_fetch_job() -> dict[str, Any]:
    return _run_remotion_cmd_job(
        "brolls:stock",
        "Téléchargement des B-rolls cinéma gratuits",
        ["node", "outils/fetch-broll.mjs"],
        wait_seconds=1.0,
    )


def start_faceless_motion_job(
    title: str,
    script: str,
    design_id: str = "liquid-glass",
    voice: str = "fr-FR-DeniseNeural",
    fmt: str = "vertical",
    brolls: list[str] | None = None,
    preview_only: bool = False,
) -> dict[str, Any]:
    from . import faceless

    job_id = f"job_{uuid.uuid4().hex[:10]}"
    label = f"Motion Design ({design_id})"
    job: dict[str, Any] = {
        "job_id": job_id,
        "slug": f"motion-studio:{design_id}",
        "steps": ["voix-off", "scènes", "rendu"],
        "redo": [],
        "status": "running",
        "current_step": label,
        "logs": [f"▶ Génération {label} : « {title} »..."],
        "output_path": None,
        "result": None,
        "started_at": time.time(),
        "finished_at": None,
        "error": None,
        "returncode": None,
    }
    with _JOBS_LOCK:
        _JOBS[job_id] = job

    def _runner():
        try:
            res = faceless.create_faceless_video(
                title=title,
                script=script,
                design_id=design_id,
                voice=voice,
                fmt=fmt,
                brolls=brolls,
                preview_only=preview_only,
            )
            with _JOBS_LOCK:
                job["result"] = res
                job["output_path"] = res.get("video") or (res.get("previews") or [None])[0]
                job["logs"].append(f"✔ {res.get('scenes_count')} scènes créées ({res.get('duration_s')} s)")
                if res.get("video"):
                    job["logs"].append(f"✔ Vidéo HD prête : {res['video']}")
                job["status"] = "done"
                job["returncode"] = 0
                job["finished_at"] = time.time()
        except Exception as exc:
            with _JOBS_LOCK:
                job["status"] = "error"
                job["returncode"] = 1
                job["error"] = str(exc)
                job["logs"].append(f"✖ Erreur : {exc}")
                job["finished_at"] = time.time()
        emit_event("job_finished", {"slug": job["slug"], "job_id": job_id, "status": job["status"]})

    t = threading.Thread(target=_runner, daemon=True)
    t.start()
    emit_event("job_started", {"slug": job["slug"], "job_id": job_id})
    return get_job(job_id)


def is_allowed_workspace_file(path: Path) -> bool:
    resolved = path.resolve()
    allowed_roots = [
        VIDEOS_DIR.resolve(),
        OUTPUTS_DIR.resolve(),
        CAROUSEL_OUT_DIR.resolve(),
        IMAGES_DIR.resolve(),
        remotion_engine.REMOTION_DIR.resolve(),
    ]
    return any(resolved == root or root in resolved.parents for root in allowed_roots)
