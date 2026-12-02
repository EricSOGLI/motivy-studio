"""Radar : suit des créateurs, alerte chaque matin sur Discord, propose des idées de contenus.

  python -m motivy_local.radar ajouter "Nom" youtube https://www.youtube.com/@chaine
  python -m motivy_local.radar lister
  python -m motivy_local.radar scanner [--essai]      # cherche les nouvelles publications, envoie l'alerte
  python -m motivy_local.radar planifier 08:00         # tâche planifiée Windows, chaque matin

Sources : YouTube par son flux RSS officiel ; TikTok, Instagram et X par yt-dlp (métadonnées publiques seulement,
aucune vidéo téléchargée). Le radar sert à l'INSPIRATION : il ne copie jamais le contenu d'un autre créateur.
Secrets dans le coffre du système (keyring, service « motivy ») : « discord_webhook », et une clé facultative
« groq », « anthropic » ou « gemini » pour que l'alerte contienne déjà des idées.
"""
from __future__ import annotations

import json
import re
import sqlite3
import subprocess
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

from . import config as _cfg

BASE = _cfg.DOSSIER / "radar.db"
RESEAUX = ("youtube", "tiktok", "instagram", "x")
UA = {"User-Agent": "Mozilla/5.0 (Motivy radar)"}


def _db() -> sqlite3.Connection:
    BASE.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(BASE)
    c.executescript("""
        CREATE TABLE IF NOT EXISTS createurs (id INTEGER PRIMARY KEY, nom TEXT, reseau TEXT, url TEXT UNIQUE, ajoute REAL);
        CREATE TABLE IF NOT EXISTS publications (id TEXT PRIMARY KEY, createur INTEGER, titre TEXT, url TEXT, date TEXT,
                                                 vu REAL, idee TEXT);
    """)
    return c


def _secret(nom: str) -> str | None:
    try:
        import keyring
        return keyring.get_password("motivy", nom)
    except Exception:
        return None


def ajouter(nom: str, reseau: str, url: str) -> dict[str, Any]:
    reseau = reseau.lower()
    if reseau not in RESEAUX:
        raise ValueError(f"réseau inconnu : {reseau} (choisir {', '.join(RESEAUX)})")
    if not re.match(r"^https://", url):
        raise ValueError("adresse https:// attendue")
    with _db() as c:
        c.execute("INSERT OR REPLACE INTO createurs (nom, reseau, url, ajoute) VALUES (?, ?, ?, ?)", (nom, reseau, url, time.time()))
    return {"nom": nom, "reseau": reseau, "url": url}


def retirer(url: str) -> None:
    with _db() as c:
        c.execute("DELETE FROM createurs WHERE url = ?", (url,))


def lister() -> list[dict[str, Any]]:
    with _db() as c:
        return [dict(zip(("id", "nom", "reseau", "url"), r)) for r in c.execute("SELECT id, nom, reseau, url FROM createurs ORDER BY nom")]


def _chaine_youtube(url: str) -> str | None:
    """Identifiant de chaîne (UC...) depuis une adresse de chaîne, @pseudo compris."""
    m = re.search(r"/channel/(UC[\w-]{20,})", url)
    if m:
        return m.group(1)
    html = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20).read().decode("utf-8", "ignore")
    m = re.search(r'"(?:channelId|externalId)":"(UC[\w-]{20,})"', html)
    return m.group(1) if m else None


def _youtube(url: str, n: int) -> list[dict[str, str]]:
    cid = _chaine_youtube(url)
    if not cid:
        return []
    flux = urllib.request.urlopen(urllib.request.Request(
        "https://www.youtube.com/feeds/videos.xml?channel_id=" + cid, headers=UA), timeout=20).read()
    ns = {"a": "http://www.w3.org/2005/Atom"}
    out = []
    for e in ET.fromstring(flux).findall("a:entry", ns)[:n]:
        out.append({"id": e.findtext("a:id", "", ns), "titre": e.findtext("a:title", "", ns),
                    "url": e.find("a:link", ns).get("href"), "date": e.findtext("a:published", "", ns)})
    return out


def _ytdlp(url: str, n: int) -> list[dict[str, str]]:
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "--flat-playlist", "--playlist-end", str(n), "-J", url],
                       capture_output=True, text=True, timeout=120, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        return []
    d = json.loads(r.stdout or "{}")
    return [{"id": f"{d.get('extractor_key', '')}:{x.get('id')}", "titre": x.get("title") or x.get("description") or "",
             "url": x.get("url") or x.get("webpage_url") or url, "date": str(x.get("timestamp") or "")}
            for x in (d.get("entries") or [])[:n]]


def _idee(createur: str, titre: str) -> str | None:
    """Idée de contenu (inspiration, jamais une copie) si l'utilisateur a mis une clé API dans le coffre."""
    consigne = ("Tu aides un créateur de contenu. Une publication de " + createur + " s'intitule : « " + titre +
                " ». Propose UNE idée de vidéo originale sur le même sujet, avec un angle différent, en une phrase "
                "d'accroche et trois points. Ne recopie pas la publication. Réponds en français.")
    k = _secret("groq")
    if k:
        body = {"model": "llama-3.3-70b-versatile", "messages": [{"role": "user", "content": consigne}], "max_tokens": 300}
        req = urllib.request.Request("https://api.groq.com/openai/v1/chat/completions", data=json.dumps(body).encode(),
                                     headers={"Authorization": f"Bearer {k}", "Content-Type": "application/json", **UA})
        return json.loads(urllib.request.urlopen(req, timeout=60).read())["choices"][0]["message"]["content"].strip()
    k = _secret("anthropic")
    if k:
        body = {"model": "claude-haiku-5-5", "max_tokens": 300, "messages": [{"role": "user", "content": consigne}]}
        req = urllib.request.Request("https://api.anthropic.com/v1/messages", data=json.dumps(body).encode(),
                                     headers={"x-api-key": k, "anthropic-version": "2023-06-01", "content-type": "application/json"})
        return json.loads(urllib.request.urlopen(req, timeout=60).read())["content"][0]["text"].strip()
    k = _secret("gemini")
    if k:
        body = {"contents": [{"parts": [{"text": consigne}]}]}
        req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + k,
                                     data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
        return json.loads(urllib.request.urlopen(req, timeout=60).read())["candidates"][0]["content"]["parts"][0]["text"].strip()
    return None


def _discord(texte: str) -> bool:
    url = _secret("discord_webhook")
    if not url:
        return False
    if not re.match(r"^https://(discord|discordapp)\.com/api/webhooks/", url):
        raise ValueError("Le webhook Discord doit commencer par https://discord.com/api/webhooks/")
    for i in range(0, len(texte), 1900):  # limite de Discord : 2000 caractères par message
        req = urllib.request.Request(url, data=json.dumps({"content": texte[i:i + 1900]}).encode(),
                                     headers={"Content-Type": "application/json", **UA})
        urllib.request.urlopen(req, timeout=20)
    return True


def scanner(n: int = 3, essai: bool = False) -> dict[str, Any]:
    nouvelles, erreurs = [], []
    with _db() as c:
        for cid, nom, reseau, url in c.execute("SELECT id, nom, reseau, url FROM createurs").fetchall():
            try:
                items = _youtube(url, n) if reseau == "youtube" else _ytdlp(url, n)
            except Exception as exc:
                erreurs.append(f"{nom} ({reseau}) : {exc}")
                continue
            for it in items:
                if not it["id"] or c.execute("SELECT 1 FROM publications WHERE id = ?", (it["id"],)).fetchone():
                    continue
                idee = None if essai else _idee(nom, it["titre"])
                nouvelles.append({"createur": nom, "reseau": reseau, **it, "idee": idee})
                if not essai:
                    c.execute("INSERT INTO publications VALUES (?, ?, ?, ?, ?, ?, ?)",
                              (it["id"], cid, it["titre"], it["url"], it["date"], time.time(), idee))
    envoye = False
    if nouvelles and not essai:
        lignes = [f"**Radar Motivy : {len(nouvelles)} nouvelle(s) publication(s)**"]
        for x in nouvelles:
            lignes.append(f"\n**{x['createur']}** ({x['reseau']}) : {x['titre']}\n{x['url']}" + (f"\nIdée : {x['idee']}" if x["idee"] else ""))
        envoye = _discord("\n".join(lignes))
    return {"nouvelles": nouvelles, "erreurs": erreurs, "discord": envoye}


def alertes(limite: int = 20) -> list[dict[str, Any]]:
    with _db() as c:
        q = ("SELECT p.titre, p.url, p.date, p.idee, c.nom, c.reseau FROM publications p JOIN createurs c ON c.id = p.createur "
             "ORDER BY p.vu DESC LIMIT ?")
        return [dict(zip(("titre", "url", "date", "idee", "createur", "reseau"), r)) for r in c.execute(q, (limite,))]


def planifier(heure: str = "08:00") -> str:
    """Tâche planifiée Windows (schtasks) qui lance le scan chaque matin."""
    cmd = f'"{sys.executable}" -m motivy_local.radar scanner'
    r = subprocess.run(["schtasks", "/Create", "/F", "/SC", "DAILY", "/ST", heure, "/TN", "Motivy Radar", "/TR",
                        f'cmd /c cd /d "{Path(__file__).resolve().parents[1]}" && {cmd}'], capture_output=True, text=True)
    return (r.stdout or r.stderr).strip()


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["ajouter"] and len(a) == 4:
        print(ajouter(a[1], a[2], a[3]))
    elif a[:1] == ["lister"]:
        for x in lister():
            print(f"{x['nom']}\t{x['reseau']}\t{x['url']}")
    elif a[:1] == ["scanner"]:
        r = scanner(essai="--essai" in a)
        print(f"{len(r['nouvelles'])} nouvelle(s), Discord : {'envoyé' if r['discord'] else 'non'}")
        for x in r["nouvelles"]:
            print(f"- {x['createur']} : {x['titre']} {x['url']}")
        for e in r["erreurs"]:
            print("erreur :", e)
    elif a[:1] == ["planifier"]:
        print(planifier(a[1] if len(a) > 1 else "08:00"))
    else:
        print(__doc__)
