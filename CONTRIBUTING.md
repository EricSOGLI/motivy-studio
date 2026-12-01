# Contribuer à Motivy

Merci de vouloir améliorer Motivy.

- **Avant une grosse modification**, ouvre une issue pour en discuter.
- **Le moteur vidéo** (`publisher/videos/`) : tout nouveau type d'animation se teste avec une planche d'images
  (voir les exemples dans `docs/images`) et s'ajoute au [guide de réflexion](publisher/videos/GUIDE_REFLEXION.md).
- **Le calque** `parole_overlay.html` a un noyau verrouillé par empreinte : après une modification, régénère
  `parole_overlay.noyau.html` et `parole_overlay.noyau.sha256` (voir `controle_regles.py`).
- **Aucune donnée personnelle, aucune clé** dans le code ou les exemples. Les secrets vont dans `keyring`.
- **Licences** : uniquement des ressources libres (CC0, domaine public, MIT, OFL, Apache) et la source notée.
- **Tests** : `cd python && python -m pytest -q tests`.
- **Style des textes** : français simple, phrases courtes.
