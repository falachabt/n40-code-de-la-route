# N40, plateforme de code de la route (permis B, France)

Site statique, sans compilation : `index.html`, `css/app.css`, modules `js/`, contenus `data/`, moteur 3D `vendor/`.
Il faut le servir en HTTP (les modules et `panneaux.json` ne se chargent pas depuis un fichier local).

- `data/q1.js` (thème L), `q2.js` (C, R, U), `q3.js` (D, A, P, M, S, E) : questions, `[question, ["+bonne", "mauvaise"], explication, image, référence]`.
- `data/cours.js` : 10 étapes, 36 leçons. `data/catalogue.js` : 180 panneaux. `data/panneaux.json` : dessins SVG par code officiel.
- `data/scenes.js` : situations 3D nommées.
- `js/scene.js` construit une situation, `js/modeles.js` les objets, `js/vue3d.js` l'affichage, `js/priorite.js` calcule qui passe à un carrefour et rédige la question.
- `js/etat.js` : progression (appareil + espace privé du compte), `js/serie.js` : lecteur de questions, `js/app.js` : écrans.

## Images d'une question
`s:nom` scène 3D, `p:CODE` panneau, `v:nom` voyant, `f:nom` schéma (`js/figures.js`).

## Grammaire d'une scène
`r` : `x` croisement, `t` croisement en T, `o` giratoire, `r` route. J'arrive toujours du sud (`S`). `no` : bras absents.
`env` : ville, camp, auto, mont. `w` : pluie, brouillard, neige, nuit. `cam` : pov ou drone.
`sg` panneaux `[code, bras ou distance, options]`, `fx` feux par bras, `lg` lignes par bras (stop, cede, feu, sas), `pp` passages piétons.
`v` véhicules : à un carrefour `[genre, couleur, bras, T|D|G]`, sur une route `[genre, couleur, voie, distance, options]`. `o` objets libres.
`axe` marquage central : d, c, cc, md, mc, a, n. `cg` mon clignotant, `sp` compteur, `retro: 1` affiche les rétroviseurs. `ordre` et `mvS` : animation du passage.

## Vérifier
`outils/verif.mjs` contrôle la banque, `outils/flux1.mjs` joue tous les parcours dans jsdom, `outils/cliche.mjs` + `rendre.py` donnent des images des écrans avec la vraie 3D.
