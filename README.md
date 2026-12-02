<div align="center">

# Motivy

**Du rush filmé au téléphone à la vidéo montée, prête à publier.**
Montage face caméra automatique, piloté par ton IA (Claude Code ou Antigravity), dans ton style.

[![Licence Apache 2.0](https://img.shields.io/badge/licence-Apache%202.0-872323)](LICENSE)
![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0a0a0a)
![Python 3.12](https://img.shields.io/badge/Python-3.12-0a0a0a)
![MCP](https://img.shields.io/badge/MCP-Claude%20Code%20%7C%20Antigravity-f3a48e)

**Site : [motivy.nealix.org](https://motivy.nealix.org)**

*English: Motivy is an open source, local-first video editing toolkit for talking-head creators, driven by your own
AI assistant through MCP. Docs are in French for now.*

</div>

---

## Pourquoi Motivy

Tu tournes face caméra avec ton téléphone. Ensuite, il faut couper les blancs et les reprises, sous-titrer, ajouter
des illustrations, des sons, une miniature, une description... C'est là que les vidéos meurent.

Motivy fait tout ce travail **sur ton PC**, et c'est **ton IA** qui le pilote : tu lui parles dans Claude Code ou
Antigravity, elle lit ton style, réfléchit au montage phrase par phrase, puis demande à Motivy de le réaliser.

| Ce que fait Motivy | Comment |
|---|---|
| Reçoit la vidéo depuis ton téléphone | un lien et un QR code sur ton Wi-Fi, sans câble ni cloud |
| Coupe les blancs et les reprises | seuil de silence automatique, détection des phrases relues |
| Sous-titre | transcription locale (Whisper), sous-titres placés sous ton menton, jamais contre les bords |
| Illustre ce que tu dis | vrais plans vidéo, captures de sites, icônes 3D, emojis animés, scènes animées |
| Floute le décor si tu as oublié | détourage local, toi et ton micro restez nets |
| Pose de vrais sons | bibliothèque de sons réels, baissés sous ta voix |
| Prépare la publication | miniature, description courte, hashtags. Tu publies toi-même |
| Surveille ta veille | radar des créateurs que tu suis, alerte Discord chaque matin |

## Ce que ça donne

Scènes animées (compteur, anneau, barres, courbe, liste qui s'allume) :

![Scènes motion](docs/images/scenes_motion.jpg)

« Évitez X » montré comme une page pleine de X barrée d'un interdit, et liste de 10 points dévoilée au fil de la
vidéo (à capturer à la fin) :

![Scène interdit et liste à points cachés](docs/images/scenes_interdit_liste.jpg)

## Comment ça marche

```mermaid
flowchart LR
    T[Téléphone] -- lien Wi-Fi --> M[Motivy sur ton PC]
    IA[Ton IA : Claude Code ou Antigravity] -- outils MCP --> M
    P[Ton profil : couleurs, règles, guide de plans] --> IA
    M --> V[Vidéo montée + miniature + description]
    R[Radar : créateurs suivis] -- alerte du matin --> D[Discord]
```

- **Motivy** est la boîte à outils locale : coupes, son, flou, détourage, calque d'animations, rendu.
- **Ton IA** est le pilote. Motivy ne se connecte jamais à ton compte Claude ou Gemini : c'est ton IA qui appelle
  les outils de Motivy. Il te faut donc un abonnement **Claude** (Claude Code) ou **Google** (Antigravity).
- **Ton profil** décrit ton style : couleurs, position des sous-titres, ce que tu aimes, ce que tu refuses.

## Installation (Windows 10 ou 11)

```powershell
git clone https://github.com/rogerfarolix/motivy-studio.git
cd motivy-studio
powershell -ExecutionPolicy Bypass -File installateur\installer.ps1
```

L'installateur installe ce qui manque (Python 3.12, ffmpeg, Node.js), prépare un environnement isolé, installe
l'application, branche Motivy sur Claude Code et/ou Antigravity, et crée un raccourci **Motivy** sur le bureau.
Machine modeste ? Ajoute `-Leger` (pas de flou du décor, rendu bien plus rapide).

Au premier lancement, les modèles de détourage et de transcription se téléchargent une seule fois.

## Premiers pas

1. **Crée ton profil** : ouvre Claude Code ou Antigravity et dis « crée mon profil Motivy ». L'IA te pose une
   dizaine de questions (ou analyse 2 ou 3 vidéos que tu aimes) et l'enregistre. En ligne de commande :
   `python -m motivy_local.profils creer`.
2. **Tourne** ta vidéo face caméra (vertical, une prise, avec ton téléprompteur).
3. **Envoie-la** sur ton PC : bouton « Depuis l'iPhone » dans l'application, scanne le QR code.
4. **Demande à ton IA** : « monte la vidéo que je viens d'envoyer, voici mon script ». Elle te montre son plan
   (quelles images, à quel moment) avant de lancer le rendu.
5. **Récupère** la vidéo, la miniature et la description, puis publie.

## Le profil créateur

Un profil est un dossier `profils/<nom>/` (ou `~/.motivy/profils/<nom>/`) :

| Fichier | Rôle |
|---|---|
| `profil.json` | couleurs, style des sous-titres, règles (oblique, zoom, emojis, durée des scènes, vrais plans minimum) |
| `guide.md` | ton guide de plans, lu par l'IA avant chaque montage |
| `avatar/` | facultatif : ton avatar animé (closed, ah, oh, ee, shock en PNG) |

Le contrôleur du moteur **refuse le rendu** si une règle de ton profil est violée. Exemple fourni :
[`profils/roger`](profils/roger).

## Le radar

```powershell
python -m motivy_local.radar ajouter "Nom" youtube https://www.youtube.com/@chaine
python -m motivy_local.radar scanner
python -m motivy_local.radar planifier 08:00
```

YouTube passe par son flux RSS officiel ; TikTok, Instagram et X par yt-dlp (métadonnées publiques seulement).
Le webhook Discord et la clé API facultative (Groq, Anthropic ou Gemini, pour recevoir des idées) sont rangés dans
le coffre de Windows, jamais dans un fichier :

```powershell
python -c "import keyring,getpass; keyring.set_password('motivy','discord_webhook',getpass.getpass())"
```

Le radar sert à l'**inspiration** : il ne copie jamais le contenu d'un autre créateur.

## Documentation

- **[Ton premier montage, pas à pas](docs/PREMIER_MONTAGE.md)** : de l'installation à la vidéo publiée.
- [Guide de réflexion](publisher/videos/GUIDE_REFLEXION.md) : de chaque phrase à la bonne animation.
- [Guide du moteur](publisher/videos/GUIDE_MONTAGE_AGENT.md) : tous les types d'évènements et leurs options.
- [Audit](docs/AUDIT.md) : sécurité, licences, limites connues.
- [Plan open source](docs/PLAN_OPEN_SOURCE.md) : où va le projet.

## Limites connues

- Windows d'abord (macOS et Linux : à venir).
- Pensé pour la vidéo verticale face caméra (TikTok, Reels, Shorts).
- Le rendu est lourd pour un petit PC : compte 30 min à 1 h pour 3 minutes de vidéo avec le flou (mode léger
  conseillé).

## Licences

Code sous [Apache 2.0](LICENSE). Polices, icônes et emojis : voir [NOTICE](NOTICE). Les emojis animés Noto
demandent la mention « Emojis animés : Noto Emoji (Google), CC BY 4.0 » dans la description de la vidéo.

## Contribuer

Les retours et les contributions sont les bienvenus : ouvre une issue avant une grosse modification. Voir
[CONTRIBUTING.md](CONTRIBUTING.md).

<div align="center">

Fait au Bénin par [Roger Gnanih](https://roger.nealix.org) · né d'un Grok Bot Day entre amis

</div>
