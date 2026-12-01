# Motivy open source : plan de migration

Objectif : un créateur sous Windows installe Motivy, configure son profil, accepte les conditions, puis pilote
tout depuis Claude Code ou Antigravity (abonnement Claude ou Gemini obligatoire). Motivy est la boîte à outils
locale ; l'IA de l'utilisateur est le pilote, via MCP et des skills.

## Décisions prises (01/12/2026)

| Sujet | Décision |
|---|---|
| Langage | Tout en Python (le radar Laravel est réécrit) ; Electron reste pour l'interface de bureau |
| IA | Pilotage par Claude Code ou Antigravity de l'utilisateur, via MCP. Motivy ne se connecte jamais à un compte Claude ou Gemini à la place de l'utilisateur (règles Anthropic) |
| Tâches sans chat | Option facultative : l'utilisateur ajoute sa propre clé API (Groq, Gemini, Anthropic), stockée de façon sécurisée. Sans clé, l'alerte du matin part sans IA (titres, liens) |
| Publication | Pas de publication automatique. Motivy prépare tout (vidéo, bannière, description, carrousel) ; l'utilisateur publie lui-même |
| Machines lentes | Mode léger : pas de flou du décor, moins de détourages, rendu plus rapide |
| Dépôt | Nouveau dépôt public, historique neuf, sans contenus personnels |

## Architecture cible

```
motivy/
  app/            interface de bureau (Electron) : réglages, projets, récepteur iPhone, aperçus
  serveur/        API locale FastAPI + serveur MCP (outils exposés à Claude Code et Antigravity)
  radar/          veille des créateurs (RSS, API officielles, yt-dlp pour la transcription), alertes Discord
  moteur/         montage face caméra (coupes, son, flou, détourage, sous-titres) + scènes motion
  visuels/        visuels, carrousels, bannières, générateur de prompts photo (ChatGPT, Gemini)
  profils/        profils créateurs (exemple : roger) au format guide de plans (inspiré d'OpenMotion Motion.md)
  skills/         skills pour Claude Code et Antigravity (montage, idées, scripts, visuels)
  installateur/   installateur Windows, téléchargement des modèles au premier lancement
  exemples/       un projet fictif complet (rush court, script, rendu attendu)
```

## Étapes

### 1. Nouveau dépôt et nettoyage
- Copier le code utile dans un dépôt neuf (pas d'historique).
- Retirer : avatar et photos de Roger, 24 projets vidéo, `vidéos/`, `publications_ready/`, `images/`, logos de marques.
- Remplacer les 29 chemins `C:\Users\roger\...` et `xampp` par une configuration (`~/.motivy/config.toml`).
- Remplacer « Roger Gnanih », `nealix` et les couleurs codées en dur par le profil.
- Licences : ajouter OFL d'IBM Plex Mono, mention CC BY 4.0 des emojis animés Noto (Google), mention ISC de Lucide.
- Choisir la licence du projet (Apache 2.0 recommandée, comme OpenMotion).

### 2. Profil créateur et « guide de vidéo »
- `profil.json` : nom, couleurs (fond, accent), police, position des sous-titres, avatar, règles (pas d'oblique,
  pas de zoom serré, palette), voix, réseaux.
- Guide de plans au format Markdown (idée de Motion.md d'OpenMotion) : rythme, types de scènes, transitions.
- Assistant de création : 10 questions, ou analyse de 2 ou 3 vidéos de référence (le reverse engineering fait
  sur les modèles motion de Roger devient une fonction).
- Le style de Roger devient `profils/roger` (exemple), sans ses photos.

### 3. Un seul moteur vidéo
- Garder `publisher/videos` (motion_roger : rendus validés, nouvelles animations).
- Reprendre de `python/video_engine` ce qui manque (styles rural, vlog, étalonnage) puis le supprimer.
- Retirer tout ce qui est propre à Roger dans le code (mesure de tête « 1,45 x », micro) : paramètres du profil.
- Scènes motion : prototype de rendu via HyperFrames (registre de blocs, transitions, claymation, explainer,
  publicité produit) à comparer avec le calque actuel. Décision après le prototype.
- Sons et images : Openverse (licence et attribution enregistrées automatiquement), earshot (génération et
  contrôle du son), real-sfx (sons réels) ; les 12 sons synthétisés restent la base hors ligne.
- Mode léger.

### 4. Radar en Python
- Créateurs suivis par réseau, sources officielles d'abord (RSS YouTube, API), yt-dlp pour la transcription.
- Alerte Discord chaque matin (webhook saisi dans l'app).
- Idées : dans le chat (`/idees-du-jour` lit le radar par MCP) ou automatiquement si une clé API est fournie.
- Avertissement : inspiration seulement, jamais de copie du contenu des autres créateurs.
- Remplace `laravel/` (RadarService, AiWriter, TikTokRemakeService) ; MySQL remplacé par SQLite.

### 5. Visuels et prompts photo
- Carrousels, visuels et bannières depuis le profil (couleurs, police, avatar).
- Générateur de prompts : l'utilisateur donne une photo de lui, Motivy produit des prompts prêts à coller dans
  ChatGPT ou Gemini (poses, tenues, décors, avatar 3D, expressions pour l'avatar parlant).
- Les images obtenues sont rangées dans le profil et réutilisées par le moteur.

### 6. Publication préparée (pas automatique)
- Dossier « prêt à publier » par réseau : vidéo au bon format, bannière, description courte, hashtags.
- Supprimer la publication Playwright et la dépendance au profil Edge connecté.

### 7. MCP, skills et clés API
- Inscription automatique du serveur MCP : `claude mcp add` (Claude Code) et `~/.gemini/config/mcp_config.json`
  (Antigravity).
- Skills installés pour les deux : montage (guide générique qui lit le profil), idées, script, visuels.
- Clés API facultatives stockées dans le coffre de Windows (Gestionnaire d'identification, module `keyring`),
  jamais en clair dans un fichier ni affichées.
- Jeton local de l'API (déjà en place) conservé.

### 8. Installateur Windows
- Python embarqué, ffmpeg, application Electron, installateur NSIS (electron-builder).
- Modèles (rembg, Whisper) téléchargés au premier lancement avec barre de progression.
- Premier lancement : profil, webhook Discord, créateurs suivis, clé API facultative, acceptation des
  conditions (radar pour inspiration, droits sur les images, responsabilité des publications).
- Plus tard : certificat de signature de code (avertissement SmartScreen sinon).

### 9. Documentation et démo
- README (installation en 5 minutes, fonctionnement avec Claude Code et Antigravity, limites).
- Avertissements juridiques (radar, droits des images, conditions des plateformes).
- Vidéo de démo montée avec Motivy.

## Ordre conseillé
1 (dépôt propre) → 2 (profil) → 3 (moteur unique) → 7 (MCP et skills) → 8 (installateur) : c'est le cœur
qu'on peut montrer aux amis. Ensuite 4 (radar), 5 (visuels), 6 (publication préparée), 9 (documentation).
