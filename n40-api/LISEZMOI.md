# n40-api : comptes et défis à deux de N40

Service Cloudflare (Worker + D1 + Durable Objects, offre gratuite). Le contrat avec le site est dans `CONTRAT.md`, la mise en ligne dans `MISE-EN-LIGNE.md`.

- `src/index.ts` routes et contrôles communs. `src/compte.ts` connexion Google et sessions. `src/progression.ts` contrôle et fusion.
- `src/defis.ts` invitations, listes, droits. `src/partie.ts` une partie en cours (un Durable Object par défi). `src/jeu.ts` les règles, sans réseau ni base.
- `src/banque.json` copie des questions du site : **relancer `npm run banque -- <dossier du site statique>` quand elles changent**. Un défi déjà créé garde ses questions.
- `client/n40.ts` client à copier dans le site. `outils/` : faux Google et service local.

`npm install`, puis `npm run dev` (service local et faux Google), `npm test` (environ une minute), `npm run types`.

## Sécurité
- Chaque route vérifie que le défi ou la progression appartient à la personne. Sinon la réponse est la même que si l'élément n'existait pas.
- Bonnes réponses, explications et identifiants ne partent qu'après la validation. Score, temps et ordre des questions sont tenus par le serveur.
- Session : jeton aléatoire dans un cookie `__Host-`, `HttpOnly`, `SameSite=Lax` ; la base n'en garde que l'empreinte. Écritures refusées si elles ne viennent pas du site.
- Google : code d'autorisation avec PKCE, `state` et `nonce`. Gardés : identifiant Google, pseudo, adresse de la photo (relayée par nous, montrée à la personne et à ses amis). Ni e-mail, ni nom, ni jeton Google.
- Connexion par code, pour un ordinateur sans Google : code de 8 signes valable 10 minutes et une fois, secret à part dans un cookie, confirmation obligatoire sur un appareil connecté avec Google. Une session ouverte ainsi ne peut ni supprimer le compte, ni gérer les autres appareils.
- Amis : on le devient en terminant un défi ensemble ; pseudo et photo seulement. Retirer et bloquer coupent les deux sens. Les questions et réponses d'un défi partent après 90 jours, le résultat reste jusqu'à la suppression des deux comptes.
- RGPD : export de toutes ses données (`src/export.ts`), photo masquable, comptes sans visite depuis 24 mois effacés (3 par jour au plus, jamais avec une session ouverte ; `users.vu` vaut la date de la migration 0004 pour les comptes d'avant).
- Direct : ticket d'usage unique, 30 s, lié à la partie et au joueur ; origine vérifiée.
- Limites : débit par personne, 10 invitations ouvertes et 30 défis par jour, tailles de corps. Le débit des visiteurs non connectés est indicatif (adresse transmise par le site).
- Connu et assumé : la banque est publique dans le site, donc quelqu'un peut y chercher une réponse pendant le temps d'une question.

## Offre gratuite
Par jour : 100 000 requêtes, 100 000 lignes écrites en D1, 100 000 dans les Durable Objects. Au-delà, le service refuse jusqu'à minuit UTC, sans rien facturer ; les invités ne voient aucune différence.

## Passer à Postgres un jour
Le SQL est standard. À changer : `INTEGER` en `BIGINT`, les `?` en `$1`, et `env.DB` par un client relié à Hyperdrive.
