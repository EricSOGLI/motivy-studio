"""Branche Motivy sur l'IA de l'utilisateur (Claude Code et/ou Antigravity) : serveur MCP + skill de montage.

  python -m motivy_local.brancher_ia            # branche ce qui est installé
  python -m motivy_local.brancher_ia --essai    # montre ce qui serait fait, sans rien écrire

Motivy ne se connecte jamais à un compte Claude ou Gemini : c'est l'IA de l'utilisateur qui appelle les outils
Motivy. Les fichiers existants sont fusionnés (on n'efface pas les autres serveurs MCP de l'utilisateur).
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
SERVEUR = RACINE / "python" / "motivy_mcp.py"
SKILL = RACINE / "skills" / "motivy-montage"
ENTREE = {"command": sys.executable, "args": ["-u", str(SERVEUR)], "env": {"PYTHONIOENCODING": "utf-8"}}


def _fusion_json(fichier: Path, essai: bool) -> str:
    donnees = {}
    if fichier.exists():
        try:
            donnees = json.loads(fichier.read_text(encoding="utf-8") or "{}")
        except json.JSONDecodeError:
            return f"{fichier} illisible : non modifié (ajoute « motivy » à la main)"
    donnees.setdefault("mcpServers", {})["motivy"] = ENTREE
    if not essai:
        fichier.parent.mkdir(parents=True, exist_ok=True)
        if fichier.exists():
            shutil.copy(fichier, fichier.with_suffix(fichier.suffix + ".avant_motivy"))
        fichier.write_text(json.dumps(donnees, ensure_ascii=False, indent=2), encoding="utf-8")
    return f"MCP motivy -> {fichier}"


def _skill(dossier: Path, essai: bool) -> str:
    cible = dossier / "motivy-montage"
    if not essai:
        shutil.copytree(SKILL, cible, dirs_exist_ok=True)
    return f"skill motivy-montage -> {cible}"


def brancher(essai: bool = False, maison: Path | None = None) -> list[str]:
    maison = maison or Path.home()
    faits = []
    # Claude Code : commande officielle si elle existe, sinon le fichier ~/.claude.json
    claude = shutil.which("claude")
    if claude and maison == Path.home():
        cmd = [claude, "mcp", "add", "--scope", "user", "motivy", "--", ENTREE["command"], *ENTREE["args"]]
        if not essai:
            subprocess.run([claude, "mcp", "remove", "--scope", "user", "motivy"], capture_output=True)
            r = subprocess.run(cmd, capture_output=True, text=True)
            faits.append("MCP motivy -> Claude Code" + ("" if r.returncode == 0 else f" (échec : {r.stderr.strip()[:200]})"))
        else:
            faits.append("MCP motivy -> Claude Code : " + " ".join(cmd))
    elif (maison / ".claude").exists() or (maison / ".claude.json").exists():
        faits.append(_fusion_json(maison / ".claude.json", essai))
    if (maison / ".claude").exists():
        faits.append(_skill(maison / ".claude" / "skills", essai))
    # Antigravity / Gemini CLI
    if (maison / ".gemini").exists():
        faits.append(_fusion_json(maison / ".gemini" / "config" / "mcp_config.json", essai))
        faits.append(_skill(maison / ".gemini" / "skills", essai))
    if not faits:
        faits.append("Ni Claude Code ni Antigravity trouvés : installe l'un des deux, puis relance cette commande.")
    return faits


if __name__ == "__main__":
    for ligne in brancher(essai="--essai" in sys.argv):
        print(ligne)
