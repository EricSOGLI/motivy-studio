# Audit de Motivy (décembre 2026)

Audit de la version open source : sécurité, données personnelles, licences, fiabilité, limites. Chaque point dit
ce qui a été vérifié, et ce qui a été corrigé ou reste à faire.

## 1. Sécurité

| Point | Vérification | État |
|---|---|---|
| API locale | FastAPI n'écoute que sur `127.0.0.1` ; jeton aléatoire de 32 octets exigé sur `/api/*` (comparaison à temps constant) | Bon |
| CORS | Limité à l'interface Electron (`file://`, origine `null`) et à localhost ; le jeton reste obligatoire | Corrigé (était `*`) |
| Jeton en paramètre d'URL | Utilisé seulement pour les flux d'évènements (EventSource) ; visible dans les journaux locaux | Accepté (local) |
| Récepteur téléphone | Écoute le Wi-Fi local tant qu'il est ouvert ; code secret de 96 bits dans le lien ; noms de fichiers nettoyés (pas de remontée de dossier) ; 8 Go maximum | Bon |
| Types de fichiers reçus | Seules les vidéos (.mov, .mp4, .m4v, .hevc, .mkv, .webm, .avi, .3gp) sont acceptées | Corrigé (tout était accepté) |
| Récepteur en HTTP | Pas de chiffrement sur le Wi-Fi local : ne l'ouvrir que sur un réseau de confiance, le fermer après l'envoi | Documenté |
| Interface Electron | `contextIsolation: true`, `nodeIntegration: false`, page chargée en local | Bon |
| Secrets | Clés API et webhook Discord dans le coffre du système (`keyring`) ; jamais dans un fichier ni affichés | Bon |
| Historique Git | Aucun secret trouvé (motifs Groq, Anthropic, Google, Discord, GitHub, Laravel) ; dépôt public né d'un historique neuf | Bon |
| Commandes système | Aucun appel avec `shell=True` ; les commandes sont passées en liste d'arguments | Bon |
| Branchement IA | Fusionne la configuration MCP existante, sauvegarde le fichier avant modification (`.avant_motivy`) ; `--retirer` n'enlève que l'entrée « motivy » | Bon |
| Mises à jour | Lecture de la dernière release GitHub (API publique, sans jeton, au plus toutes les 6 h) ; la mise à jour fait `git pull --ff-only` et ne touche pas `~/.motivy` | Bon |
| Liens externes | L'application n'ouvre que des liens `https://github.com/` et `https://motivy.nealix.org/` | Bon |

## 2. Données personnelles

- Aucune donnée du créateur d'origine dans le code : nom, signature, chemins, serveur, avatar et projets retirés ;
  tout passe par `~/.motivy/config.toml` et le profil.
- Les vidéos, transcriptions et rendus restent sur le PC de l'utilisateur. Rien n'est envoyé à un service tiers,
  sauf : la transcription Groq si l'utilisateur met une clé (sinon Whisper local), les idées du radar si
  l'utilisateur met une clé, et les recherches de plans libres (Pixabay, Mixkit) déclenchées par l'IA.
- Le radar ne lit que des métadonnées publiques (titre, lien, date). Il ne télécharge aucune vidéo.
- Les captures de sites doivent être floutées si un nom ou un contact apparaît (règle du guide du moteur).

## 3. Licences

| Élément | Licence | Remarque |
|---|---|---|
| Code de Motivy | Apache 2.0 | `LICENSE`, `NOTICE` |
| Polices (Inter, Geist, Poppins, Instrument Serif, IBM Plex Mono) | SIL OFL 1.1 | fichiers OFL fournis |
| Icônes au trait | Lucide, ISC | mention dans chaque SVG |
| Icônes 3D | Fluent Emoji (Microsoft), MIT | téléchargées à la demande |
| Emojis animés | Noto Animated Emoji (Google), CC BY 4.0 | mention obligatoire dans la description des vidéos |
| Sons | bibliothèque `sons_reels` générée en local (earshot) | libres |
| Plans vidéo | Mixkit, Pixabay | gratuits, sans attribution ; la source est notée dans `<nom>_source.json` |
| lottie-web | MIT | |

## 4. Fiabilité

- Le contrôleur de règles refuse le rendu si le profil n'est pas respecté (zoom, emojis, durée des scènes, part de
  la vidéo en plein écran, scènes à icônes, vrais plans).
- La vérification de livraison retranscrit tout le son monté pour détecter les mots coupés. Limite connue :
  sur une longue vidéo, Whisper saute parfois une courte suite de mots dans la transcription d'ensemble, ce qui
  donne une fausse alerte. Il faut alors retranscrire le passage seul pour trancher (cas rencontré : « FAQ, une »).
- Tests : 8 tests de l'application locale (API, jeton, MCP, profils, moteur unique). Le moteur vidéo lui-même est
  vérifié par ses planches de contrôle, pas par des tests unitaires.

## 5. Limites et suite

- Windows uniquement pour l'instant (installateur PowerShell + winget).
- Rendu lent sur une petite machine (flou du décor : environ 1 image par seconde) ; le mode léger le désactive.
- Pas de signature de code : Windows peut afficher l'avertissement SmartScreen.
- Le module visuels et carrousels garde des thèmes nommés ; à relier au profil créateur.
- À faire : intégration continue complète (les dépendances lourdes rendent les tests longs), version macOS,
  traduction anglaise de la documentation.
