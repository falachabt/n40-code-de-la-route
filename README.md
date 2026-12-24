# N40 Conduite (prototype)

Le jeu de conduite de N40, à part du site : cette branche n'est jamais fusionnée dans `main`.

- `public/` : ce qui est servi tel quel (page, jeu compilé, ville, véhicules).
- `src/` : le code. `jouer(boite, { base })` dans `jeu.js` monte le jeu dans un élément et renvoie `{ detruire }`, pour l'ouvrir plus tard depuis une page du site.
- `outils/` : la ville, fabriquée en Python avec Blender (`plan.py`, `cuire.py`, `cuire2.py`, `arbres.py`).
- `essais/` : conducteur d'essai, fausse manette, images de contrôle. `construire.sh` compile `src/page.js` en `public/jeu.js`.
- `REGLES.md` : les règles du jeu et le barème.

Les modèles et textures sont faits pour N40. three.js est sous licence MIT, la police Overpass sous licence OFL.
