# N40, plateforme de code de la route (permis B, France)

Site statique, sans compilation : `index.html`, `css/app.css`, modules `js/`, contenus `data/`, moteur 3D `vendor/`.
Il faut le servir en HTTP (les modules et `panneaux.json` ne se chargent pas depuis un fichier local).

- `data/q1.js` (thème L), `q2.js` (C, R, U), `q3.js` (D, A, P, M, S, E) : questions, `[question, ["+bonne", "mauvaise"], explication, image, référence]`.
- `data/cours.js` : 10 étapes, 37 leçons. `data/catalogue.js` : 205 panneaux. `data/panneaux.json` : dessins SVG par code officiel.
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

## Lot du 23 décembre, 23 h : 3D réaliste et panneaux temporaires
- Interfaces inchangées : `monter(boite, spec, options)`, `webgl()`, `donnerPanneaux()`, `S` de `data/scenes.js`.
- `js/lot.js` (nouveau) : regroupe les objets en un seul maillage coloré. `js/decor.js` (nouveau) : immeubles, maisons, arbres, mobilier, ciel.
- `js/modeles.js` et `js/scene.js` réécrits : vraies couleurs, trafic, piétons, chantiers. `animer(R, t)` fait marcher les passants.
- `js/vue3d.js` : passants animés 30 s au plus, 20 images par seconde, seulement à l'écran ; rien si « réduire les animations » est actif.
- `data/scenes.js` : 182 scènes. `data/panneaux.json` : 238 dessins. `data/catalogue.js` : famille `temporaire` (25 panneaux).
- `data/cours.js` : 37 leçons (nouvelle leçon L9). `data/q1.js` : 12 questions L9.
- Une question peut avoir un 6e champ : l'ancienne image, qui sert seulement à garder le même identifiant (progression conservée, voir `js/banque.js`).

## Lot du 23 décembre, 23 h 15 : haltes panneaux et vue du conducteur
- `data/haltes.js` (nouveau) : 18 haltes, placées après une leçon, qui montrent les 205 panneaux du catalogue.
- `js/parcours.js` (nouveau) : la logique du parcours sans écran. `pas(etat, etape)` donne les bornes dans l'ordre, `suivant(etat)` la prochaine, `km(etat)` les kilomètres, `serieHalte(etat, halte, melange)` les 10 questions, `halteFaite`, `peageFait`, `nbPeages`.
- Une halte se valide à 80 % avec `finPeage('HL1', score)` : elle se range dans `peages`, donc la fusion entre appareils marche sans changement. Pour le badge « Premier péage », utiliser `nbPeages(etat)` au lieu de compter `peages`.
- Une halte n'est jamais obligatoire et ne fait pas reculer une progression déjà commencée.
- Dans `js/scene.js`, la vue du conducteur montre le capot. Rien à changer dans les appels.
- Contrôle : `node outils/haltes.mjs`.

## Lot du 23 décembre, 23 h 30 : panneaux redessinés
- `data/panneaux.json` seulement. Les fins de limitation (B33_30 à B33_130) suivent le dessin officiel : barre derrière les chiffres, liseré blanc.
- Un seul rouge (#d8151c), un seul bleu (#0b55a8) et un seul jaune (#fdc500) pour les 238 dessins.
- C4a, C4b, C5 et B13a : texte ou dessin trop près du bord, recentré. Script : `node outils/fins.mjs`.

## 23 h 25 : tirages identiques partout
- `js/priorite.js` : les deux mélanges ne dépendent plus du moteur JavaScript. Une question K12 est la même dans Node, Chrome et Safari.

## Le 23 décembre, 23 h 55 : description des scènes pour Blender
- `export/` : scènes décrites au mètre près et images de référence, voir `export/LISEZMOI.md`. `construire(spec, { journal: true })` est nouveau, le rendu ne change pas.
