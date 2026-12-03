"""Orchestrateur intégré Motivy Studio (Montage automatique, application des retours
Storyboard et Pack Publication) sans quitter l'application Desktop.

Fournisseurs supportés par ordre de priorité (clés stockées dans le coffre Windows via keyring) :
  1. Gemini API (clé « gemini »)
  2. Anthropic Claude API (clé « anthropic »)
  3. Groq API (clé « groq »)
  4. CLI local Claude Code (`claude -p`) en secours si présent
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any

import httpx

from . import remotion_engine


def _get_secret(name: str, env_var: str) -> str:
    val = os.environ.get(env_var, "").strip()
    if val:
        return val
    try:
        import keyring
        k = keyring.get_password("motivy", name)
        if k and k.strip():
            return k.strip()
    except Exception:
        pass
    return ""


def provider_status() -> dict[str, Any]:
    gemini = bool(_get_secret("gemini", "GEMINI_API_KEY"))
    anthropic = bool(_get_secret("anthropic", "ANTHROPIC_API_KEY"))
    groq = bool(_get_secret("groq", "GROQ_API_KEY"))
    claude_cli = bool(shutil.which("claude"))
    active = (
        "gemini" if gemini else
        "anthropic" if anthropic else
        "groq" if groq else
        "claude_cli" if claude_cli else
        None
    )
    return {
        "active": active,
        "ready": active is not None,
        "providers": {
            "gemini": gemini,
            "anthropic": anthropic,
            "groq": groq,
            "claude_cli": claude_cli,
        },
    }


def _extract_json(raw: str) -> dict[str, Any]:
    text = (raw or "").strip()
    fence = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if fence:
        text = fence.group(1).strip()
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("Réponse JSON invalide reçue du moteur de montage.")
    return json.loads(text[start : end + 1])


def _call_llm(system_prompt: str, user_prompt: str, provider: str | None = None) -> tuple[str, str]:
    st = provider_status()
    chosen = provider if (provider and st["providers"].get(provider)) else st["active"]
    if not chosen:
        raise RuntimeError(
            "Aucun moteur de montage automatique configuré. Ajoutez une clé Gemini, Anthropic ou Groq "
            "dans Préférences → Mon profil et mes clés (coffre Windows)."
        )

    if chosen == "gemini":
        key = _get_secret("gemini", "GEMINI_API_KEY")
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={key}"
        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {"temperature": 0.3, "responseMimeType": "application/json"},
        }
        r = httpx.post(url, json=payload, timeout=90.0)
        r.raise_for_status()
        data = r.json()
        txt = data["candidates"][0]["content"]["parts"][0]["text"]
        return "gemini", txt

    if chosen == "anthropic":
        key = _get_secret("anthropic", "ANTHROPIC_API_KEY")
        r = httpx.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-sonnet-4-20250514",
                "max_tokens": 4096,
                "temperature": 0.3,
                "system": system_prompt,
                "messages": [{"role": "user", "content": user_prompt}],
            },
            timeout=90.0,
        )
        r.raise_for_status()
        data = r.json()
        txt = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
        return "anthropic", txt

    if chosen == "groq":
        key = _get_secret("groq", "GROQ_API_KEY")
        r = httpx.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={
                "model": "llama-3.3-70b-versatile",
                "temperature": 0.3,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            },
            timeout=90.0,
        )
        r.raise_for_status()
        data = r.json()
        return "groq", data["choices"][0]["message"]["content"]

    if chosen == "claude_cli":
        claude = shutil.which("claude")
        assert claude
        prompt = f"{system_prompt}\n\n---\n\n{user_prompt}\n\nRéponds UNIQUEMENT en JSON valide."
        proc = subprocess.run(
            [claude, "-p", "--output-format", "text"],
            input=prompt,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=150,
        )
        if proc.returncode != 0:
            raise RuntimeError(proc.stderr.strip() or proc.stdout.strip() or "Échec CLI claude")
        return "claude_cli", proc.stdout

    raise RuntimeError(f"Fournisseur inconnu : {chosen}")


SYSTEM_MONTAGE = """Tu es un monteur vidéo professionnel travaillant sur Remotion Pro.
Tu réponds UNIQUEMENT par un objet JSON valide (sans texte autour).

Types d'effets disponibles dans `effets` (tous les temps `debut`, `fin`, `coche` en secondes du rush) :
- {"type":"titre","debut":0.3,"texte":"Accroche <= 6 mots","son":"impact"}
- {"type":"chiffre","debut":14.2,"valeur":42,"suffixe":" %","legende":"<= 8 mots","son":"pop"}
- {"type":"icone","debut":21.0,"icone":"briefcase","y":0.16,"son":"pop"} (icônes Lucide valides : briefcase, globe, clock, triangle-alert, shield-check, smartphone, laptop, lightbulb, trending-up, users, map-pin, bot, circle-check, message-circle, wallet, lock)
- {"type":"liste","debut":30.0,"titre":"Titre court","items":[{"texte":"<= 5 mots","coche":31.2}],"son":"tap"} (>= 3 items, coche >= debut)
- {"type":"article","debut":25.0,"source":"Média","date":"2025","titre":"Titre","extrait":"Phrase courte","surligner":"mots clés","son":"paper-rip"}
- {"type":"broll","debut":40.0,"fin":43.5,"fichier":"broll/coding.mp4","legende":"Légende","pleinEcran":false,"son":"whoosh-film"} (UNIQUEMENT un fichier broll listé dans les médias disponibles)
- {"type":"carte","debut":34.0,"lieu":"Italie","code":"IT","sousTitre":"Contexte court","coordonnees":"41.9° N · 12.5° E","son":"node-ping"} (affiche automatiquement le drapeau SVG du pays)
- {"type":"drapeau","debut":12.0,"pays":"Bénin","code":"BJ","sousTitre":"Afrique de l'Ouest","son":"pop"}
- {"type":"comparaison","debut":52.0,"titre":"Avant / Après","gauche":{"label":"Avant","texte":"..."},"droite":{"label":"Après","texte":"..."},"son":"swipe"}
- {"type":"graphique","debut":64.0,"titre":"Titre","unite":" %","mode":"barres","points":[{"label":"A","valeur":20},{"label":"B","valeur":80}],"son":"tap"}
- {"type":"flash","debut":6.0,"items":[{"texte":"ALORS","debut":6.0,"fin":6.5,"theme":"or"},{"texte":"ARRÊTE","debut":6.5,"fin":7.1,"theme":"noir"}],"son":"whoosh-film"} (séquence cinétique plein écran Or/Noir mot à mot)
- {"type":"mur","debut":0.0,"fin":3.5,"titre":"ACCROCHE","cartes":[{"titre":"Point 1","badge":"PRO"},{"titre":"Point 2","badge":"TOP"}],"son":"whoosh-film"} (mur 3D incliné qui défile)
- {"type":"pilules","debut":20.0,"titre":"LES ÉTAPES","legendeCarte":"Résumé","pilules":[{"label":"Étape 1","allume":21.0},{"label":"Étape 2","allume":23.0}],"son":"pop"} (carte centrée + tags qui s'allument à la voix)
- {"type":"duo","debut":32.0,"titre":"2 OPTIONS","haut":{"badge":"Option 1","titre":"..."},"bas":{"badge":"Option 2","titre":"..."},"son":"swipe"}
- {"type":"balayage","debut":42.5,"fin":43.2,"son":"riser"} (transition lumineuse dorée sur le face-cam)
- {"type":"badgeVerre","debut":18.0,"icone":"wallet","texte":"Gérer tes Finances","son":"pop"} (carré verre dépoli centré avec icône + texte blanc)
- {"type":"recherche","debut":48.0,"texte":"monsite.com","son":"teletype"} (barre de recherche verre dépoli tapée en direct)
- {"type":"dates","debut":10.0,"debutDate":"07","finDate":"29","connecteur":"Jusqu'au","sousTitre":"4 Semaines","son":"tap"}
- {"type":"contact","debut":55.0,"titre":"Réservez votre place !","valeur":"contact@exemple.com","son":"ding"}
- {"type":"zoom","debut":45.0,"fin":48.2,"force":0.18}

Règles strictes :
1. Aucun effet en haut ne doit se chevaucher (laisse au moins 4s entre deux cartes en haut).
2. Jamais deux `icone` consécutives. Place les `icone` à `"y": 0.16` en vertical pour ne jamais toucher le visage.
3. Un effet toutes les 7 à 12 secondes en moyenne, uniquement basé sur ce qui est réellement dit.
4. N'invente aucun fichier `image`, `logo` ou `broll` absent de la liste fournie.
5. `mots_corrections` : objet {"index_entier": "mot_corrigé"} pour corriger uniquement les fautes Whisper évidentes sans inventer de mots.

Format JSON attendu :
{
  "mots_corrections": {"59": "reporté"},
  "style_patch": {"zooms": "mots", "sousTitres": {"position": 0.78}},
  "effets": [ ... ]
}"""


def _verify_montage(slug: str) -> tuple[bool, str]:
    proc = subprocess.run(
        ["node", "outils/verifier.mjs", slug],
        cwd=str(remotion_engine.REMOTION_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=45,
    )
    return proc.returncode == 0, (proc.stdout + "\n" + proc.stderr).strip()


def planifier_montage(slug: str, pdir: Path, instructions: str = "", provider: str | None = None) -> dict[str, Any]:
    mf = remotion_engine.fichier_montage(slug)
    if not mf.exists():
        raise FileNotFoundError(f"montage.json introuvable pour « {slug} ». Lancez d'abord Préparer.")
    m = json.loads(mf.read_text(encoding="utf-8"))
    tr_txt = (remotion_engine.dossier_projet(slug) / "transcription.txt").read_text(encoding="utf-8")
    medias = remotion_engine.lister_medias()

    mots_compact = "\n".join(f"{i}: [{w['debut']:.2f}s] {w['t']}" for i, w in enumerate(m.get("mots") or []))
    brolls = [f"broll/{b['name']}" for b in medias.get("brolls") or []]
    images = [f"images/{im['name']}" for im in medias.get("images") or []]
    sfx_names = [s["stem"] for s in medias.get("sfx") or []]

    user_prompt = (
        f"Durée du rush : {m.get('dureeRushS')}s | Format : {m.get('style', {}).get('format', 'vertical')}\n"
        f"Effets autorisés par le style : {m.get('style', {}).get('effets')}\n"
        f"B-rolls disponibles : {brolls}\n"
        f"Images disponibles : {images}\n"
        f"Bruitages disponibles : {sfx_names}\n"
        f"Instructions utilisateur : {instructions or 'Montage dynamique, sobre et lisible.'}\n\n"
        f"=== TRANSCRIPTION ===\n{tr_txt}\n\n=== MOTS HORODATÉS ===\n{mots_compact}"
    )

    used_provider, raw = _call_llm(SYSTEM_MONTAGE, user_prompt, provider=provider)
    plan = _extract_json(raw)

    corr_count = 0
    for k, val in (plan.get("mots_corrections") or {}).items():
        try:
            idx = int(k)
            if 0 <= idx < len(m["mots"]) and isinstance(val, str) and val.strip():
                m["mots"][idx]["t"] = val.strip()
                corr_count += 1
        except (ValueError, TypeError):
            continue

    if isinstance(plan.get("style_patch"), dict):
        sp = plan["style_patch"]
        for sk, sv in sp.items():
            if sk == "sousTitres" and isinstance(sv, dict):
                m.setdefault("style", {}).setdefault("sousTitres", {}).update(sv)
            else:
                m.setdefault("style", {})[sk] = sv

    if isinstance(plan.get("effets"), list):
        m["effets"] = plan["effets"]

    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    ok, verify_out = _verify_montage(slug)
    return {
        "slug": slug,
        "provider": used_provider,
        "corrections_count": corr_count,
        "effets_count": len(m.get("effets") or []),
        "verify_ok": ok,
        "verify_output": verify_out,
    }


def appliquer_retours(slug: str, pdir: Path, provider: str | None = None) -> dict[str, Any]:
    mf = remotion_engine.fichier_montage(slug)
    if not mf.exists():
        raise FileNotFoundError(f"montage.json introuvable pour « {slug} ».")
    ret = remotion_engine.lire_retours(slug)
    if not ret["has_retours"]:
        raise FileNotFoundError("Aucun retour Storyboard enregistré pour ce projet.")
    m = json.loads(mf.read_text(encoding="utf-8"))
    medias = remotion_engine.lister_medias()
    brolls = [f"broll/{b['name']}" for b in medias.get("brolls") or []]

    user_prompt = (
        f"Applique TOUS les retours du Storyboard ci-dessous au montage.json existant.\n"
        f"B-rolls disponibles : {brolls}\n\n"
        f"=== RETOURS UTILISATEUR ===\n{ret['retours_md']}\n\n"
        f"=== EFFETS ACTUELS ===\n{json.dumps(m.get('effets', []), ensure_ascii=False, indent=2)}\n\n"
        f"=== STYLE ACTUEL ===\n{json.dumps(m.get('style', {}), ensure_ascii=False, indent=2)}"
    )
    used_provider, raw = _call_llm(SYSTEM_MONTAGE, user_prompt, provider=provider)
    plan = _extract_json(raw)

    if isinstance(plan.get("style_patch"), dict):
        for sk, sv in plan["style_patch"].items():
            if sk == "sousTitres" and isinstance(sv, dict):
                m.setdefault("style", {}).setdefault("sousTitres", {}).update(sv)
            else:
                m.setdefault("style", {})[sk] = sv
    if isinstance(plan.get("effets"), list):
        m["effets"] = plan["effets"]

    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    ok, verify_out = _verify_montage(slug)
    return {
        "slug": slug,
        "provider": used_provider,
        "effets_count": len(m.get("effets") or []),
        "verify_ok": ok,
        "verify_output": verify_out,
    }


def generer_pack_publication(slug: str, pdir: Path, provider: str | None = None) -> dict[str, Any]:
    rdir = remotion_engine.dossier_projet(slug)
    tr_file = rdir / "transcription.txt"
    tr_txt = tr_file.read_text(encoding="utf-8") if tr_file.exists() else ""
    fiche = json.loads((pdir / "projet.json").read_text(encoding="utf-8"))
    title = fiche.get("title") or slug

    st = provider_status()
    if st["ready"]:
        sys_p = (
            "Tu es un stratège éditorial vidéo (TikTok, Reels, YouTube Shorts, YouTube). "
            "Réponds UNIQUEMENT en JSON valide : "
            '{"titres": ["...", "...", "..."], "description": "...", "hashtags": ["#...", ...], "miniature_accroche": "..."}'
        )
        usr_p = f"Titre de travail : {title}\n\nTranscription :\n{tr_txt[:6000]}"
        used_provider, raw = _call_llm(sys_p, usr_p, provider=provider)
        pack = _extract_json(raw)
        pack["provider"] = used_provider
    else:
        # Secours local sobre sans clé API
        words = [w.strip(".,!?;:\"'") for w in tr_txt.split() if len(w.strip(".,!?;:\"'")) > 5]
        tags = []
        for w in words:
            tag = "#" + re.sub(r"[^a-zA-Z0-9À-ÿ]", "", w).lower()
            if len(tag) > 3 and tag not in tags:
                tags.append(tag)
            if len(tags) >= 8:
                break
        pack = {
            "provider": "local",
            "titres": [title, f"{title} : ce que j'ai appris", f"Pourquoi {title.lower()} change tout"],
            "description": f"{title} — Retour d'expérience complet en vidéo. Qu'en pensez-vous en commentaire ?",
            "hashtags": tags or ["#video", "#conseil", "#createur"],
            "miniature_accroche": title[:38].upper(),
        }

    out_file = pdir / "work" / "publication.json"
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text(json.dumps(pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {"slug": slug, **pack, "file_path": str(out_file)}


def generer_carrousel_depuis_video(
    slug: str,
    pdir: Path,
    theme: str = "editorial_clair",
    provider: str | None = None,
) -> dict[str, Any]:
    """Transforme la transcription d'une vidéo en spécification Carrousel 5 slides prête à rendre."""
    rdir = remotion_engine.dossier_projet(slug)
    tr_file = rdir / "transcription.txt"
    tr_txt = tr_file.read_text(encoding="utf-8") if tr_file.exists() else ""
    fiche = json.loads((pdir / "projet.json").read_text(encoding="utf-8"))
    title = fiche.get("title") or slug

    from . import config as _cfg
    cfg = _cfg.lire()
    nom = cfg.get("nom") or "Mon Studio"
    handle = cfg.get("signature") or ""

    st = provider_status()
    if st["ready"]:
        sys_p = (
            "Tu es directeur artistique LinkedIn/Instagram (style éditorial clair, 1 idée par slide, <= 35 mots/slide). "
            "Réponds UNIQUEMENT en JSON valide avec la structure : "
            '{"nav":["01 HOOK","02 CONSTAT","03 DÉCLIC","04 MÉTHODE","05 ACTION"],'
            '"slides":[{"tab":"01 HOOK","kicker":"...","title":"...","card_title":"...","card_text":"...","cta":"Glisser"}]} '
            "(5 slides exactes : Hook, 3 points de valeur, 1 CTA clair)."
        )
        usr_p = f"Sujet : {title}\n\nTranscription :\n{tr_txt[:6000]}"
        used_provider, raw = _call_llm(sys_p, usr_p, provider=provider)
        data = _extract_json(raw)
        nav = data.get("nav") or ["01 HOOK", "02 CONSTAT", "03 DÉCLIC", "04 LEÇON", "05 ACTION"]
        raw_slides = data.get("slides") or []
    else:
        used_provider = "local"
        lines = [
            re.sub(r"^\[[^\]]+\]\s*", "", ln).strip()
            for ln in tr_txt.splitlines()
            if ln.startswith("[")
        ]
        chunks = [ln[:155].strip() for ln in lines if ln][:3] or [
            "Retour d'expérience concret issu de votre vidéo.",
            "Le point clé à retenir pour passer à l'action.",
            "Comment appliquer cette méthode dès aujourd'hui.",
        ]
        nav = ["01 HOOK", "02 CONTEXTE", "03 DÉCLIC", "04 LEÇON", "05 ACTION"]
        raw_slides = [
            {"tab": nav[0], "kicker": "ANALYSE", "title": title, "card_title": "Pourquoi c'est clé", "card_text": chunks[0], "cta": "Glisser →"},
            {"tab": nav[1], "kicker": "01 / CONSTAT", "title": "Le vrai blocage", "card_title": "Ce qui freine", "card_text": chunks[min(1, len(chunks) - 1)], "cta": "Suite →"},
            {"tab": nav[2], "kicker": "02 / BASCULE", "title": "Le moment décisif", "card_title": "Ce qui change tout", "card_text": chunks[min(2, len(chunks) - 1)], "cta": "Suite →"},
            {"tab": nav[3], "kicker": "03 / RÈGLE", "title": "À retenir", "card_title": "L'essentiel", "card_text": "Passer à l'action malgré l'imperfection débloque des opportunités concrètes.", "cta": "Conclusion →"},
            {"tab": nav[4], "kicker": "ACTION", "title": "Et vous ?", "card_title": "Enregistrez ce post", "card_text": "Partagez votre retour en commentaire ou enregistrez ce carrousel pour plus tard.", "cta": "Enregistrer"},
        ]

    slides = []
    for i, rs in enumerate(raw_slides):
        tab = rs.get("tab") or nav[min(i, len(nav) - 1)]
        kicker = rs.get("kicker") or tab
        stitle = rs.get("title") or title
        ctitle = rs.get("card_title") or ""
        ctext = rs.get("card_text") or ""
        head_html = f'<div class="kicker">{kicker}</div><div class="title md">{stitle}</div>'
        body_html = f'<div class="card" style="top:560px;width:880px"><h4>{ctitle}</h4><p>{ctext}</p></div>'
        slides.append({
            "tab": tab,
            "head": head_html,
            "body": body_html,
            "cta": rs.get("cta") or ("Enregistrer" if i == len(raw_slides) - 1 else "Glisser →"),
        })

    return {
        "provider": used_provider,
        "prefix": f"{slug}-carrousel",
        "spec": {
            "nav": nav,
            "theme": theme,
            "nom": nom,
            "handle": handle,
            "slides": slides,
        },
    }
