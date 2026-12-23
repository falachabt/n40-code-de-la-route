# Mettre n40-api en ligne

Déjà fait : la base D1 `n40` existe, avec ses tables. Rien n'est payant.

## Avant (agents)
1. Fait : l'adresse du site, `https://n40-code.vercel.app`, est dans `wrangler.jsonc` (`SITE`).
2. Fait : `n40-api` est dans le dépôt, branche `main`, sans `node_modules`, `.wrangler` ni `.dev.vars` (déjà dans `.gitignore`).
3. Fait : le site a une page de confidentialité (Google demande son lien). Contenu exact : identifiant Google, pseudo, adresse de la photo, appareils connectés, progression et défis ; aucun e-mail ni nom ; hébergé chez Cloudflare et Vercel ; suppression immédiate depuis le compte ; questions et réponses des défis effacées après 90 jours, résultats gardés jusqu'à la suppression des comptes.

## Benny, une seule fois
### A. Google (console.cloud.google.com)
1. Crée ou choisis un projet, puis ouvre **Google Auth Platform** et appuie sur **Get started**.
2. Nom de l'application : `N40`. E-mail d'assistance : le tien. Audience : **External** (pas **Personal**, un choix définitif). Contact : le tien. Lis et accepte les conditions de Google.
3. **Branding** : page d'accueil `https://n40-code.vercel.app`, confidentialité `https://n40-code.vercel.app/confidentialite`. Domaine autorisé : `n40-code.vercel.app`. Pas de logo (il déclencherait une vérification). Sans vérification, Google montre l'adresse du site au lieu du nom N40.
4. **Clients** > **Create client** > **Web application**. Dans **Authorized redirect URIs**, une seule adresse : `https://n40-code.vercel.app/api/auth/google/retour`.
5. Garde la fenêtre ouverte : l'identifiant et le secret ne s'affichent en entier qu'à ce moment.
6. **Audience** > **Publish app**.
### B. Cloudflare (dash.cloudflare.com)
1. **Workers & Pages** > **Create application** > **GitHub**, dépôt `n40-code-de-la-route`.
2. Nom : `n40-api`. Dossier racine (**Root directory**, ou **Path** dans **Advanced settings**) : `n40-api`. Commande de construction : vide. Commande de déploiement : `npx wrangler deploy`. Puis **Save and Deploy**.
3. Dans `n40-api` > **Settings** > **Variables and Secrets**, ajoute deux entrées de type **Secret** : `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`, puis **Deploy**.
4. Copie l'adresse en `workers.dev` : elle n'est pas secrète.

Ne colle jamais le secret Google dans une conversation ni dans git.

## Après (agents)
1. Vercel : variable `API_N40` = l'adresse `workers.dev`, puis redéployer le site.
2. Vérifier : `https://n40-code.vercel.app/api/moi` répond `{"connecte":false}`, connexion Google, un défi direct entre deux téléphones, suppression d'un compte d'essai.

Les prochains envois sur la branche principale se déploient seuls. Nouvelle migration : `npx wrangler d1 migrations apply n40 --remote`.
