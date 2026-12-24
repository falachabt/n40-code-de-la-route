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

## Lot du 24 décembre, 0 h 15 : défis sur la route
- `data/defis.js` et `js/defis.js` (nouveaux). Rien d'existant ne change : `js/parcours.js`, `js/etat.js`, la fusion et le serveur restent tels quels. `suivant` et `km` ignorent les défis.
- **Où** : `pasAvecDefis(etat, etape)` remplace `pas(etat, etape)` pour dessiner la route. Elle ajoute des pas `{ type: 'faute' | 'chrono', id, titre, fait, defi, score, suite }`, `suite` étant la petite ligne de la borne. Un sans-faute par ville, juste avant le péage (`FL` à `FE`), et quatre contre-la-montre : `TC` Colmar, `TD` Lyon, `TM` Montpellier, `TE` Bordeaux. Jamais bloquants, rejouables toujours.
- **Sans faute** : `serieFaute(B, defi('FL'))` rend `{ ids, paliers }`. Toutes les questions écrites du thème, puis de la ville suivante, et ainsi de suite, sans jamais deux fois la même. Mode `mort`. `passage({ paliers }, i)` rend le texte à montrer avant la question `i` quand un thème vient d'être bouclé, sinon `null`. Garder `paliers` dans `plus` pour survivre à un rechargement.
- **Contre la montre** : `serieChrono(B, defi('TC'))` rend jusqu'à 90 identifiants, `defi.genre` vaut `panneaux` (écran actuel) ou `eclair` (question courte écrite, à montrer sans son image). Dans les deux cas : une seule bonne réponse, d'indice `q.ok[0]` (pas toujours 0 en `eclair`). Pas de lecture à voix haute pendant ces 60 secondes.
- **Score** : `avant = meilleur(etat, d)`, puis `E.record(d.cle, n)`, puis `resultat(d, n, avant)` rend `{ note, bon, phrase }`. `regle(d)` donne la règle à afficher avant de partir. La borne passe en « faite » à 10.
- **Proposer** : `defiApres(etat, id)` rend le défi placé juste après la borne qu'on vient de finir, à mettre en second bouton seulement.
- Contrôle : `node outils/defis.mjs`.
- Textes des questions relus en entier (486 écrites, 205 panneaux, 60 carrefours) : gelés, aucun changement, aucun identifiant modifié.

## Lot du 24 décembre, 0 h 40 : images qui contredisaient leur réponse
Fichiers changés : `data/scenes.js`, `data/q1.js` (image de deux questions), `data/cours.js` (une carte). Aucun texte, aucun identifiant ne change.
- `campPieton`, `campNuitPieton` : le piéton marche à sa gauche, face à moi. Il était du mauvais côté. De nuit, il est vraiment vêtu de sombre.
- `campPluieCamion` : le camion à dépasser roule devant moi, il ne vient plus en face.
- `campDanger` et `rueDanger` (nouvelles) : le danger est à 150 m du panneau hors agglomération, à 50 m en ville. Avant, l'image le montrait à quelques mètres.
- `campDist`, `autoPluie` : écart d'au moins deux secondes. `campDepasseMoi` : clignotant gauche. `montCroise` : la route descend vraiment. `campCroise` : route étroite, sans ligne au milieu.
- Contrôle : `node outils/export-scenes.mjs DOSSIER` puis `node outils/sens.mjs DOSSIER` (sens et côté de chaque véhicule et piéton).

## 24 décembre, 6 h : le compteur donnait la réponse
`rue`, `camp` et `auto` n'affichent plus 50, 80 et 130 km/h : ces images illustrent les questions qui demandent justement ces limites. `rue60`, `rue54` et `autoVide` gardent leur vitesse, l'énoncé la donne ou ne la demande pas. Seul `data/scenes.js` change.

## Lot du 24 décembre, fin de matinée : questions plus dures et 15 examens
- `data/q1.js`, `q2.js`, `q3.js` : 194 questions corrigées, 168 nouvelles (654 écrites, 919 en tout). Aucun identifiant perdu.
- **Énoncé changé, identifiant gardé** : 6e champ `"#ancien"`. Il vaut la partie après le point de l'identifiant. L'ancienne image (sans #) marche toujours.
- **Deux affirmations** : réponses écrites `"Je peux dépasser : oui"`, `"Je peux dépasser : non"`. Toujours 4, et `ordreReponses` garde leur ordre.
- `data/ressemble.js` (nouveau) : panneaux qui se ressemblent, proposés comme fausses réponses, et noms trop vrais pour l'être.
- `data/examens.js` (nouveau) : 15 listes fixes de 40, sans question en commun, et `HORS_EXAMEN`. Fabriqué par `node outils/examens.mjs`, contrôlé avec `--controle`. À relancer si la banque change : les notes de difficulté sont dans `outils/niveaux.json`.
- `js/banque.js` : `NB_EXAMENS`, nouvelle `REPARTITION` (L 9, U 6). Au-delà de `NB_EXAMENS`, `examen(n)` tire un examen surprise.
- `js/figures.js` : `stup` et `arret` masquent les mots qui donnaient la réponse. `js/scene.js` : traits d'autoroute de 39 m, vides de 13 m.
- `data/cours.js` : 8 cartes de plus (P1, P2, M2, C4, S2). `data/defis.js` : nouvelles tailles. `js/defis.js` : questions éclair jusqu'à 140 caractères.
- Contrôles : `verif.mjs`, `haltes.mjs`, `defis.mjs`, `examens.mjs --controle`, `modes.mjs` (chaque mode pioche dans toute la banque).

## Lot du 24 décembre, 15 h 45 : les textes de Benny, puis le reste
- `data/q1.js` à `q3.js` : les 563 questions modifiées par Benny (commits 7144d6d, efd4c75, 999fa31) sont la version de référence. 11 erreurs corrigées, une réponse raccourcie dans 229 questions, 13 autres questions durcies. Énoncés, bonnes réponses, explications et identifiants intacts.
- **Règle de longueur** : la bonne réponse ne doit être ni la plus longue ni nettement la plus courte. Une fausse réponse sur deux garde sa raison (« car… », « même si… »), l'autre reste brève.
- `data/ressemble.js` : trois sosies par panneau, et `TEXTES` pour les fausses réponses écrites à la main.
- `js/priorite.js` : avec un seul véhicule, le carrefour propose deux « Oui » et deux « Non », chacun avec sa raison (`ouiNon`).
- `js/defis.js` : questions éclair jusqu'à 170 caractères.

## Lot du 24 décembre, soir : les cours suivent les questions durcies
- `data/cours.js` : 354 cartes au lieu de 200 (154 ajoutées, 80 reprises), mêmes 37 leçons, mêmes identifiants, « À retenir » inchangé. Aucune question modifiée, aucune image nouvelle.
- Relevé question par question : 319 questions écrites sur 654 trouvaient leur règle dans le cours, toutes la trouvent maintenant. Si une question ou une carte change, reprendre le relevé.
