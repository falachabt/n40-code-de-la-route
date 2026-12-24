# N40, code de la route

Entraînement au code de la route pour le permis B, en France : 37 leçons, séries corrigées, examens blancs, défis, situations en 3D et tous les panneaux.
Next.js, sans base de données : tout marche en invité, la progression reste sur l'appareil.

## Lancer
```
npm install
npm run dev
```

## Organisation
- `src/app` : les pages. `(site)` avec la navigation, `(jeu)` pour la série en cours et le contre-la-montre.
- `src/composants` : les écrans et leurs morceaux. `src/lib` : progression, séries, voix, codes de défi.
- `src/moteur`, `public/panneaux`, `public/panneaux.json` : contenu et moteur 3D, **copiés, jamais modifiés ici**. Voir `docs/CONTENU.md`.
- `npm run contenu -- /chemin/vers/n40` reprend une nouvelle livraison de contenu et signale ce qu'il faut reporter dans les écrans.

- `src/conduite`, `public/conduite` : le jeu de conduite et son programme, **posés par `node scripts/conduite.mjs`, jamais modifiés ici**. Le jeu vit sur la branche `jeu`. Il n'est chargé que sur `/volant`.

La 3D (three.js) n'est chargée que dans le navigateur, à la première scène. La banque de questions n'est chargée que sur les écrans qui s'en servent.

- `n40-api` : serveur Cloudflare des comptes et des défis à deux, indépendant du site. Voir `n40-api/LISEZMOI.md`.

## Réglages
Aucun secret dans ce dépôt. `.env.example` liste les variables. `API_N40` allume plus tard les comptes et les défis à deux ; vide, le site n'appelle aucun serveur.

## Licences
Police Overpass (OFL). three.js (MIT). Dessins des panneaux : domaine public, via Wikimedia Commons ; une partie est redessinée.
