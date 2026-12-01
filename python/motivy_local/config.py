"""Configuration de l'utilisateur : ~/.motivy/config.toml (créée au premier lancement, modifiable dans l'app).

Rien de personnel n'est codé en dur dans Motivy : dossier de réception, signature, avatar, serveur distant
éventuel, tout passe par ce fichier. Les clés API ne sont JAMAIS ici : elles vont dans le coffre du système
(module keyring, service « motivy »).
"""
from __future__ import annotations

import os
import tomllib
from pathlib import Path

DOSSIER = Path(os.environ.get("MOTIVY_HOME") or Path.home() / ".motivy")
FICHIER = DOSSIER / "config.toml"

DEFAUTS = {
    "nom": "",                                          # nom affiché (miniatures, fin de vidéo)
    "profil": "",                                       # profil créateur utilisé par défaut (profils/<nom>)
    "signature": "",                                    # ex. « monsite.com » en fin de vidéo
    "dossier_reception": str(Path.home() / "Videos" / "Motivy"),  # vidéos reçues depuis le téléphone
    "avatar": str(DOSSIER / "avatar"),                  # sprites de l'avatar : closed, ah, oh, ee, shock (.png)
    "ssh_groq": "",                                     # hôte SSH qui détient la clé Groq (facultatif, avancé)
    "leger": False,                                     # machine modeste : pas de flou du décor
}

MODELE = """# Configuration de Motivy (modifiable aussi depuis l'application)
nom = ""
# profil créateur par défaut (dossier profils/<nom> ou ~/.motivy/profils/<nom>)
profil = ""
signature = ""
dossier_reception = "{dossier_reception}"
avatar = "{avatar}"
# hôte SSH qui détient la clé Groq (facultatif ; sinon clé dans le coffre du système)
ssh_groq = ""
# machine modeste : true pour désactiver le flou du décor (rendu bien plus rapide)
leger = false
"""


def lire() -> dict:
    """Configuration fusionnée avec les valeurs par défaut (le fichier est créé s'il n'existe pas)."""
    if not FICHIER.exists():
        DOSSIER.mkdir(parents=True, exist_ok=True)
        FICHIER.write_text(MODELE.format(**{k: v.replace("\\", "/") for k, v in DEFAUTS.items()}), encoding="utf-8")
    try:
        donnees = tomllib.loads(FICHIER.read_text(encoding="utf-8"))
    except (OSError, tomllib.TOMLDecodeError):
        donnees = {}
    return {**DEFAUTS, **{k: v for k, v in donnees.items() if v not in (None, "")}}


def valeur(cle: str) -> str:
    return str(lire().get(cle, DEFAUTS.get(cle, "")))
