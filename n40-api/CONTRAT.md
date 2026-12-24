# Contrat entre le site N40 et son serveur (v1)

Le site (Next.js, Vercel) parle au serveur (Cloudflare Worker `n40-api`). Un invité n'appelle **jamais** le serveur : tout marche sans lui.
Le compte Google ne sert qu'à deux choses : retrouver sa progression sur ses appareils, et les défis à deux.
Un client TypeScript prêt à copier est dans `client/n40.ts` (toutes les routes, et le direct avec reconnexion).

## 1. Branchement
Tout `/api/*` passe par le site, qui le relaie. Le cookie de session appartient ainsi au domaine du site (Safari bloque les autres) et il n'y a pas de CORS.
```js
// next.config : API_N40 = https://n40-api.<compte>.workers.dev (adresse publique, pas un secret)
async rewrites() { return [{ source: '/api/:path*', destination: `${process.env.API_N40}/api/:path*` }]; }
```
Ne crée donc aucune route `app/api/*` dans le site. Seul le direct (WebSocket) va droit au serveur, avec un ticket à usage unique (§6).
En local : `npm run dev` dans `n40-api` lance le serveur sur `http://localhost:8787` avec un faux Google, pour un site sur `http://localhost:3000`.

- Corps et réponses en JSON. Toute écriture (POST, PATCH, DELETE) demande `Content-Type: application/json`, même sans corps utile (`{}`), et vient du site (`Origin` vérifié).
- Dates : millisecondes depuis 1970. Durées : `*_ms`.
- Erreur : `{ "erreur": { "code": "…", "message": "phrase en français à afficher" } }`. Teste `code`, affiche `message`.

| HTTP | codes |
|---|---|
| 400 | `requete_invalide`, `pseudo_invalide` |
| 401 | `non_connecte` : session absente ou expirée → repasser en invité, garder la progression locale |
| 403 | `origine_refusee`, `google_requis`, `pas_ami` |
| 404 | `introuvable` (aussi quand le défi appartient à d'autres), `code_inconnu` |
| 409 | `deja_pris`, `propre_defi`, `pas_accepte`, `pas_encore`, `mauvaise_question`, `mauvais_mode`, `deja_commence`, `deja_fini` (→ relire le défi et montrer le résultat) |
| 410 | `invitation_expiree`, `invitation_close` (refusée, annulée), `detail_efface` |
| 413 | `trop_gros` |
| 429 | `trop_de_requetes`, `trop_de_defis` (en-tête `Retry-After` en secondes pour le premier) |
| 500, 503 | `erreur_serveur`, `indisponible` → réessayer plus tard, rien n'est perdu en local |

## 2. Connexion
- **Se connecter** : vraie navigation (pas fetch) vers `/api/auth/google?retour=/defi/CODE`. `retour` : chemin du site, `/` par défaut.
- Retour sur `retour` avec `connexion=ok`, `connexion=refusee` (la personne a annulé) ou `connexion=erreur` ajouté aux paramètres.
- `GET /api/moi` → `{ "connecte": false }` ou `{ "connecte": true, "moi": {…} }` (détail au §7). N'est jamais une erreur 401.
  Pour épargner le serveur, ne l'appelle que si l'appareil a déjà été connecté (drapeau local) ou si l'adresse porte `connexion=ok`.
- `PATCH /api/moi` `{ "pseudo" }` → `{ "moi" }`. 2 à 20 caractères : lettres, chiffres, espace, `-`, `'`, `.`, `_`. Prérempli avec le prénom Google. C'est tout ce que l'adversaire voit.
- `POST /api/deconnexion` `{ "partout": false }` → `{ "ok": true }`. `partout: true` ferme aussi les autres appareils.
- `DELETE /api/moi` `{ "confirmer": "SUPPRIMER" }` → `{ "ok": true }`. Efface compte, progression, sessions. Un défi en cours est perdu par abandon ; l'adversaire garde son résultat contre « Joueur supprimé ».

Le serveur garde l'identifiant Google, le pseudo, l'adresse de la photo Google et le nom des appareils connectés (« Chrome sur Windows »). Ni e-mail, ni nom de famille.

## 3. Progression
Le format est celui de `etat` dans `js/etat.js` (`v, raz, q, jours, lecons, peages, sess, badges, jour, rec, reg`), et le serveur applique la même fusion.
- `GET /api/progression` → `{ "version": 3, "etat": {…} | null }`
- `POST /api/progression` `{ "etat": {…} }` → `{ "version": 4, "etat": {…} }` : l'état **fusionné**, à refusionner avec l'état local puis à garder. Rien n'est jamais écrasé.

Règles côté site :
1. Envoyer 10 s après le dernier changement, et quand la page se cache. Pas à chaque réponse. Maximum 1 Mo.
2. L'état local porte son propriétaire : `null` (invité) ou `moi.id`. À la connexion : propriétaire `null` ou identique → fusionner ; **autre compte → remplacer** par l'état du serveur, sans fusion.
3. À la déconnexion : envoyer, puis vider l'état local. Sinon la progression passerait au compte suivant.
4. Un nouveau champ de premier niveau est conservé tel quel (dernier envoi gagnant). S'il lui faut une vraie fusion, me prévenir.

## 4. Défis : inviter, accepter
L'hôte crée, partage le lien, l'autre accepte. Rien ne démarre avant.

`Defi` =
```json
{ "id": "…", "mode": "direct" | "differe", "nb": 10, "theme": "mixte",
  "statut": "attente" | "accepte" | "en_cours" | "termine" | "refuse" | "annule" | "expire",
  "role": "hote" | "invite", "adversaire": { "pseudo": "Awa", "ami_id": "…" | null, "photo": "/api/amis/…" | null } | null,
  "code": "…" | null, "sans_lien": false, "cree": 0, "expire": 0, "fini_le": 0 | null, "detail": true,
  "moi":   { "repondu": 4, "fini": false, "score": 3 },
  "autre": { "fini": true, "score": null },
  "issue": null | "gagne" | "perdu" | "egalite" | "sans_vainqueur",
  "motif": null | "score" | "abandon" | "delai" }
```
`ami_id` et `photo` : seulement si nous sommes amis. `sans_lien` : défi envoyé à un ami. `detail` : le détail question par question est encore là.
`code` : seulement pour l'hôte tant que l'invitation attend. `autre.score` reste `null` tant que je n'ai pas fini (différé) : affiche « a joué, résultat caché ».

- `POST /api/defis` `{ "mode", "nb": 10 | 20 | 40, "theme": "mixte" | "L" | "C" | "R" | "U" | "D" | "A" | "P" | "M" | "S" | "E" }` → `201 { "defi", "lien": "https://site/defi/CODE" }`. `nb: 40` seulement en `mixte` (répartition de l'examen). 10 invitations en attente et 30 créations par jour au plus (`trop_de_defis`).
- `GET /api/invitations/CODE` (**sans connexion**) → `{ "invitation": { "de": "Benny", "mode", "nb", "theme", "statut", "expire", "a_moi": false, "defi_id": null } }`. `defi_id` est rempli si je suis un des deux joueurs : envoyer vers le défi.
- `POST /api/invitations/CODE/accepter` → `{ "defi" }`. Connexion obligatoire. Déjà accepté par moi → même réponse.
- `POST /api/invitations/CODE/refuser` → `{ "ok": true }`. Sans connexion.
- `POST /api/defis/ID/annuler` → `{ "defi" }`. Hôte, tant que personne n'a commencé.
- `GET /api/defis` → `{ "defis": [Defi] }`, les 30 derniers. `GET /api/defis/ID` → `{ "defi" }`.
- `GET /api/defis/ID/detail` → `{ "questions": [ { "question", "correction", "moi": { "choix", "juste" }, "autre": { "choix", "juste" } | null } ] }`. Une fois le défi terminé ; avant : `409 pas_encore`. `autre` peut être `null` (pas joué, compte supprimé). Gardé 90 jours, puis `410 detail_efface` ; le résultat, lui, reste.

Délais : invitation valable 24 h en direct, 7 jours en différé. Une fois acceptée : 24 h pour se retrouver en direct, 7 jours pour jouer en différé. Passé ce délai, celui qui a fini gagne (`motif: "delai"`) ; si aucun n'a fini, `statut: "expire"` et `sans_vainqueur`.

## 5. Questions, et jeu en différé
`question` = `{ "q": "énoncé", "a": ["réponse", …], "v": image, "multi": 1 }` : réponses **déjà mélangées par le serveur, à afficher dans cet ordre**. `multi` : nombre de réponses attendues. `v` : même grammaire que dans la banque (`"s:nom"`, `"p:CODE"`…, ou objet scène pour un carrefour). Ne passe pas par `ordreReponses`.
`correction` = `{ "id", "ok": [positions], "x": "explication", "ref", "le", "v": image }`. Son `v` est complet : pour un carrefour, il contient en plus `ordre`, l'ordre de passage à rejouer (retiré de la question, car c'est la réponse). `id` permet d'appeler `noter(id, juste)`.
Un choix est une liste de positions dans `a`. Juste seulement si toutes les bonnes et aucune mauvaise. **Temps par question** : un temps de lecture, puis **20 s** pour répondre, comptés par le serveur ; recharger la page ne relance rien.
Le temps de lecture vaut 1 s + 70 ms par caractère lu (énoncé, réponses, « Réponse A : », « 2 réponses attendues »), 35 s au plus ; aucune question actuelle n'atteint ce plafond. Il est le même pour les deux joueurs, voix allumée ou non, et on peut répondre dès le début.
`restant_ms` est le temps total restant, `lecture_ms` la part de lecture qui reste (0 ensuite). Tant que `lecture_ms` > 0, montre « lecture » ; après, le chrono de 20 s (`limite_ms`). Une voix enregistrée plus longue que ce temps : me donner les durées.

- `POST /api/defis/ID/question` → `{ "fini": false, "n": 0, "total": 10, "question", "restant_ms": 32500, "lecture_ms": 12500, "limite_ms": 20000, "manquees": [] }`. Le temps part au premier appel, donc appelle-le quand l'écran est prêt. Rappelé, il rend la même question. Si le temps est passé, la question est comptée fausse, listée dans `manquees`, et la suivante est servie. À la fin : `{ "fini": true, "defi", "manquees" }`.
- `POST /api/defis/ID/reponse` `{ "n": 0, "choix": [2] }` → `{ "n", "juste", "hors_delai", "choix", "correction", "score", "fini" }`. `choix: []` = pas de réponse. Renvoyer le même `n` rend le premier résultat, sans rien changer (`deja_fini` si le défi vient de se terminer).

## 6. Direct
1. `POST /api/defis/ID/ticket` → `{ "url": "wss://…/direct/ID?ticket=…" }`. Valable 30 s, une fois. En reprendre un à chaque connexion.
2. `new WebSocket(url)`. L'hôte peut se connecter dès la création : il voit l'autre accepter ou refuser.
3. Envoyer le texte `ping` toutes les 10 s ; le serveur répond `pong`. Sans signe de vie pendant 25 s, le joueur est noté absent.

Le serveur envoie toujours l'état complet, vu par ce joueur. Affiche-le, rien à recoller :
```json
{ "t": "etat", "phase": "invitation" | "salle" | "decompte" | "question" | "correction" | "fin",
  "restant_ms": 32500, "lecture_ms": 12500, "n": 0, "total": 10, "question": {…} | null, "correction": {…} | null,
  "moi":   { "pseudo", "present": true, "pret": false, "repondu": false, "choix": null, "juste": null, "score": 0, "suite": false },
  "autre": { "pseudo", "present": true, "pret": false, "repondu": true, "choix": null, "juste": null, "score": 0, "suite": false } | null,
  "retour_avant_ms": null, "issue": null, "motif": null, "statut": "accepte" }
```
- `invitation` : l'autre n'a pas accepté. `salle` : il faut les deux `present` **et** `pret`. Puis `decompte` 3 s, `question` lecture + 20 s (finit plus tôt si les deux ont répondu), `correction` 8 s (plus tôt si les deux font `suite`), et ainsi de suite jusqu'à `fin`.
- `choix` et `juste` des deux ne sont donnés qu'en `correction`. Pendant `question`, seul `autre.repondu` se voit.
- Le joueur envoie `{ "t": "pret" }`, `{ "t": "repondre", "n", "choix" }`, `{ "t": "suite", "n" }`, `{ "t": "quitter" }`.
- Refus d'un message : `{ "t": "erreur", "code", "message" }`, la partie continue.
- **Coupure** : la partie continue, on revient avec un nouveau ticket et on retrouve tout. `retour_avant_ms` dit à l'autre combien il reste avant l'abandon (45 s). Les deux absents 45 s : `sans_vainqueur`.
- **`quitter`** : abandon immédiat une fois le décompte lancé ; avant, on sort simplement de la salle.
- Fermetures : `4000` ouvert ailleurs (ne pas se reconnecter), `4001` partie finie, `4002` invitation refusée, annulée ou expirée ; autre code : reprendre un ticket, avec une attente croissante. Le même code arrive juste avant en message, `{ "t": "ferme", "code" }`, plus rapide que la fermeture sur certains réseaux.

## 7. Profil et appareils
`moi` = `{ "id", "pseudo", "cree", "photo": "/api/moi/photo?v=…" | null, "photo_visible": true, "session": "google" | "code" }`.
- **Photo** : celle de Google, relayée par notre serveur. Le navigateur n'appelle jamais Google, donc elle passe aussi sur un réseau fermé. Affiche-la telle quelle dans un `<img>`, et les initiales du pseudo si `photo` est `null` ou si l'image échoue. Un ami la voit, un adversaire de passage non.
- `GET /api/appareils` → `{ "appareils": [ { "id", "nom": "Chrome sur Windows", "type": "google" | "code", "cree", "vu", "actuel": true } ] }`, le plus récent d'abord. `vu` est précis au jour.
- `DELETE /api/appareils/ID` `{}` → `{ "ok": true }` : déconnecte cet appareil. Sur l'appareil actuel, même effet que la déconnexion.
- Une session ouverte par code (`session: "code"`, 30 jours sans visite) joue, synchronise et change le pseudo. Elle ne peut pas supprimer le compte, déconnecter les autres appareils ni en connecter un autre : `403 google_requis`. Cache ces boutons et écris « à faire depuis l'appareil connecté avec Google ».

- `PATCH /api/moi` `{ "photo_visible": false }` → `{ "moi" }` : ses amis ne voient plus sa photo, elle la voit toujours. Le choix tient après une nouvelle connexion Google. Visible au départ. Peut se combiner avec `pseudo`.
- `GET /api/moi/export` → toutes ses données en JSON (compte, appareils, progression, tous ses défis avec ses réponses, amis et bloqués par pseudo), à enregistrer en fichier `n40-mes-donnees.json`. Session Google seulement (`google_requis`), 10 par minute avec les autres gestes sensibles. `defis_incomplets: true` au-delà de 4 000 défis.
- Un compte sans visite depuis 24 mois est effacé par le ménage du jour, comme une suppression demandée. Toute visite connectée remet le compteur à zéro.

### Connecter un ordinateur sans Google
Rien ne passe par Google ni par workers.dev côté ordinateur : tout va à l'adresse du site.

Sur l'ordinateur :
1. `POST /api/appareil` `{}` → `{ "code": "BCDF-7K3M", "lien": "https://site/appareil?code=BCDF-7K3M", "expire", "intervalle_ms": 3000 }`. Affiche le code en grand et le QR de `lien`, dessiné dans la page (aucun service extérieur). Un secret part en plus dans un cookie invisible : le code seul ne sert à rien.
2. `POST /api/appareil/attente` `{}` toutes les `intervalle_ms` → `{ "etat": "attente" | "ok" | "refuse" | "expire" }`. `ok` : la session est ouverte, relire `GET /api/moi` puis synchroniser comme après Google. `refuse` ou `expire` : proposer un nouveau code. Valable 10 minutes, une seule fois.

Sur le téléphone, page `/appareil` (aussi depuis Profil, « Connecter un autre appareil ») :
1. Pas connecté : se connecter avec Google, `retour=/appareil?code=…`. `moi.session` doit valoir `google`.
2. `POST /api/appareil/voir` `{ "code" }` → `{ "appareil": { "nom": "Chrome sur Windows", "cree" } }`. Erreurs : `404 code_inconnu` (faux, expiré, déjà utilisé), `429 trop_de_requetes`. Majuscules, espaces et tirets sont tolérés.
3. **Toujours** un écran de confirmation, même après un QR : le code, l'appareil, et « Ne confirme que si ce code est affiché devant toi. Si quelqu'un te l'a envoyé, refuse : il aurait accès à ton compte. » Boutons « Connecter cet appareil » et « Refuser ».
4. `POST /api/appareil/confirmer` `{ "code", "accepter": true | false }` → `{ "ok": true }`.

### Direct sur un réseau fermé
Le direct ouvre un WebSocket vers workers.dev, que ce réseau peut bloquer. `client/n40.ts` passe alors seul par le site : même objet `etat`, mêmes appels, rien à changer dans tes écrans. Route utilisée : `POST /api/defis/ID/direct` `{ "message"?: {…} }` → `{ "etat", "erreur"? }`, environ une fois par seconde.

## 8. Amis, défis sans lien, historique
On devient amis tout seul en **terminant** un défi ensemble (abandon compris). Les défis déjà terminés comptent. Un ami voit le pseudo et la photo, rien d'autre.
- `GET /api/amis` → `{ "amis": [ { "id", "pseudo", "photo": "/api/amis/ID/photo?v=…" | null, "bilan": { "joues", "gagnes", "perdus", "egalites" }, "dernier": 0 | null } ], "bloques": [ { "id", "pseudo" } ] }`, le dernier joué d'abord. Le bilan est le mien. `joues` peut dépasser la somme (défi sans vainqueur).
- `POST /api/amis/ID` `{ "action": "retirer" | "bloquer" | "debloquer" }` → `{ "ok": true }`. Retirer et bloquer valent pour les deux côtés et ferment les invitations en attente. Retiré : on redevient amis au prochain défi terminé par lien. Bloqué : aucun défi possible, même par lien ; l'autre n'est pas prévenu.

**Défier un ami** : `POST /api/defis` `{ "mode", "nb", "theme", "ami": "ID" }` → `{ "defi", "lien": null, "existant": false }`. Erreurs : `403 pas_ami`, `trop_de_defis` (6 par heure vers le même ami).
Une seule invitation à la fois entre deux amis. `"existant": true` (réponse 200) : il y en avait déjà une, `defi` est celle-là. Si `defi.role` vaut `invite`, c'est lui qui t'a défié entre-temps : ouvre la feuille « X te défie » pour accepter. Si `hote`, ton invitation attend déjà : propose de l'annuler.

**Pastille** : `GET /api/defis/recus` → `{ "nombre": 2, "recus": [Defi], "a_jouer": [Defi] }`. `recus` : des amis attendent ma réponse, c'est ce qui ouvre la feuille à l'arrivée. `a_jouer` : acceptés, et je n'ai pas fini. Pastille = `nombre`.
Quand l'appeler : à l'ouverture, au retour au premier plan, à l'entrée dans l'onglet Défis, et toutes les 30 s seulement quand cet onglet est visible. Jamais plus d'une fois toutes les 30 s, jamais sans compte ni page cachée : l'offre gratuite compte les appels.
- `POST /api/defis/ID/accepter` `{}` → `{ "defi" }`, `POST /api/defis/ID/refuser` `{}` → `{ "ok": true }`. Seul l'ami invité peut. Mêmes délais que par lien : 24 h en direct, 7 jours en différé.
- En direct, après « accepter », envoie dans la salle : elle attend que les deux soient là. On ne sait pas si un ami est en ligne ; pendant l'attente, propose « Le faire en différé » (annuler, puis créer en `differe`).

**Historique** : `GET /api/historique?avant=&ami=` (facultatifs) → `{ "defis": [Defi], "suite": 0 | null }`, 20 par page, le plus récent d'abord. Page suivante : `avant=suite`. `ami` : seulement contre lui. Le détail : `GET /api/defis/ID/detail` si `defi.detail`.

## 9. Limite connue
Le serveur n'envoie jamais une bonne réponse avant la validation. Mais la banque est dans le site public, pour les invités : quelqu'un de décidé peut y chercher. Le temps compté par le serveur limite cela, sans l'empêcher.
