# Ton premier montage avec Motivy

Compte un quart d'heure, hors temps de rendu. Il te faut : Windows 10 ou 11, un abonnement Claude (pour Claude Code)
ou Google (pour Antigravity), et un téléphone sur le même Wi-Fi que ton PC.

## 1. Installer

```powershell
git clone https://github.com/rogerfarolix/motivy-studio.git
cd motivy-studio
powershell -ExecutionPolicy Bypass -File installateur\installer.ps1
```

L'installateur ajoute ce qui manque (Python, ffmpeg, Node.js), installe tout dans un dossier isolé, branche Motivy
sur Claude Code et Antigravity, et crée le raccourci **Motivy** sur ton bureau. Petite machine : ajoute `-Leger`.

Si Claude Code ou Antigravity n'étaient pas encore installés, installe-les puis relance :
`python -m motivy_local.brancher_ia` (depuis le dossier `python`).

## 2. Ouvrir Motivy et te présenter

Double-clique sur **Motivy**. Au premier lancement, un écran te demande ton nom, ton style (couleurs, place des
sous-titres), le dossier où arrivent tes vidéos et, si tu veux, tes clés facultatives (Discord, Pixabay, Groq).

![Écran d'accueil](images/app_accueil.jpg)

Les clés vont dans le coffre de Windows. Tu retrouves cet écran à tout moment en cliquant sur ton nom, en haut à
droite.

![Tableau de bord](images/app_tableau.jpg)

## 3. Tourner

- Face caméra, en vertical, avec ton téléprompteur. Une seule prise, même avec des ratés : Motivy coupe les blancs
  et les phrases relues.
- Garde ton script : ton IA en aura besoin.

## 4. Envoyer la vidéo sur ton PC

Dans Motivy, onglet **Montage vidéo**, bouton **Depuis le téléphone** : un QR code s'affiche. Scanne-le avec ton
téléphone, choisis la vidéo, elle arrive dans ton dossier (le téléphone et le PC doivent être sur le même Wi-Fi).

## 5. Demander le montage à ton IA

Ouvre Claude Code ou Antigravity et écris, par exemple :

> Monte la vidéo que je viens d'envoyer avec Motivy. Voici mon script : …

Ton IA lit ton profil et le guide de réflexion, analyse la vidéo (transcription, reprises), puis **te montre son
plan** : quelle image sur quelle phrase, quels plans vidéo, quelles animations. Corrige ce que tu veux, puis dis
« vas-y ». Le rendu se lance ; tu suis l'avancement dans Motivy.

Le moteur refuse tout rendu qui ne respecte pas ton profil (trop d'emojis, scène trop longue, pas assez de vrais
plans…) : ton IA corrige et relance.

## 6. Vérifier et publier

Ton IA te donne le chemin de la vidéo, ce qu'elle a vérifié, ce que tu dois écouter, et une description courte. Si
ta vidéo contient des emojis animés, ajoute à la description : « Emojis animés : Noto Emoji (Google), CC BY 4.0 ».
Tu publies toi-même.

## Si quelque chose coince

| Problème | Solution |
|---|---|
| L'application reste sur « Démarrage moteur… » | Ferme-la, relance-la ; si ça persiste, relance l'installateur (il est relançable sans risque). |
| Ton IA ne voit pas les outils `motivy_*` | `python -m motivy_local.brancher_ia`, puis redémarre Claude Code ou Antigravity. |
| Le téléphone n'ouvre pas le lien | Même Wi-Fi des deux côtés ; le pare-feu de Windows doit autoriser Python sur le réseau privé. |
| Le rendu est très long | Active le mode léger (écran « Mon profil ») : pas de flou du décor. |
| Un mot est coupé ou un raté est resté | Dis-le à ton IA avec le moment (« vers 2:10 ») : elle regarde le passage à la loupe et corrige. |
