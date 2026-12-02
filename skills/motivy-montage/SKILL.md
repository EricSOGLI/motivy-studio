---
name: motivy-montage
description: Monter une vidéo face caméra avec Motivy (rush vertical + script) dans le style du profil créateur, avec vrais plans, emojis et icônes 3D, scènes motion et vrais sons. À utiliser dès que l'utilisateur parle de montage, de rush à monter, de sous-titres, de vidéo TikTok/Reels/Shorts, ou envoie une vidéo depuis son téléphone vers Motivy.
---

# Monter une vidéo avec Motivy

Motivy fait le travail lourd en local (coupes, son, flou du décor, sous-titres, animations, rendu). Toi, tu
réfléchis au montage et tu pilotes Motivy avec ses outils MCP (`motivy_*`). Parle à l'utilisateur dans sa langue.

## Avant tout

1. `motivy_get_rules` : lis le **profil** du créateur (couleurs, sous-titres, règles), son **guide de plans**, le
   **guide de réflexion** (de chaque phrase à la bonne animation) et le guide du moteur. Ils priment sur tes idées.
2. Pas de profil ? Propose d'en créer un : entretien de 10 questions (nom, couleurs, style de sous-titres, oblique
   autorisé ou non, zoom maximum, emojis, part de scènes plein écran, ce qu'il aime, ce qu'il refuse, 2 ou 3 vidéos
   de référence), puis `motivy_save_profile` après sa confirmation.
3. Demande l'accord de l'utilisateur avant tout service externe (clé API, compte) et avant un long rendu.

## Déroulé

1. **Projet** : `motivy_create_video_project` (vidéo face caméra + script du téléprompteur, plage si la prise
   contient plusieurs vidéos).
2. **Analyse** : `motivy_run_video_steps` avec `analyse`, puis `motivy_get_transcript`. Corrige les mots mal
   transcrits, repère les reprises (phrases relues deux fois) et fais-les couper.
3. **Plan des habillages**, phrase par phrase, avec le guide de réflexion :
   - un objet concret : vraie image ou icône 3D ; une situation : vrai plan vidéo en carte (Mixkit, Pixabay) ;
   - « sans X », « pas X » : montrer X et le barrer ; « évitez X » : scène `interdit` ;
   - une énumération annoncée : `liste_points` qui se dévoile, liste finale à capturer ;
   - un chiffre dit : `compteur` ; une liste de vérifications : `verre` ; un site cité : capture réelle ;
   - une émotion : emoji animé ; le concept clé : mot derrière la tête.
   Respecte les quotas du profil (`regles` : scènes à icônes, vrais plans, durée des scènes) et reviens au visage
   entre deux scènes plein écran.
   **Montre ce plan (et les plans vidéo choisis) à l'utilisateur avant le rendu.**
4. **Configuration** : `motivy_update_video_config` (évènements, coupes, corrections).
5. **Rendu** : `motivy_run_video_steps` avec `rendu` puis `verification` ; suis le job avec `motivy_job_status`.
   Le contrôleur refuse le rendu si une règle du profil est violée : corrige et relance.
6. **Contrôle** : `motivy_render_contact_sheet`, regarde chaque image (rien de vide, rien de coupé, textes
   lisibles, plans réels présents). Puis vrais sons (real-sfx) si le profil le demande.
7. **Livraison** : chemin de la vidéo, ce qui a été fait, ce que l'utilisateur doit écouter ou vérifier, et une
   description courte (une phrase, une question, des hashtags). Ne publie jamais : l'utilisateur publie lui-même.

## Ne jamais

- inventer un chiffre, un fait ou une capture ;
- utiliser une image ou un son sans licence libre (noter la source) ;
- montrer des données personnelles (floutage obligatoire) ;
- envoyer une vidéo sans avoir vérifié la liste de contrôle du guide de réflexion.
