// Textes légaux : ce qui dépend du serveur ou de l'éditeur se règle ici, à un seul endroit.
// EDITEUR reste null tant que l'éditeur n'a pas donné ses informations ET dit oui à leur publication.
//   { nom, adresse, contact, telephone, siren } : contact = adresse e-mail ou formulaire privé. Un champ vide n'est pas affiché.
export const EDITEUR = null;
// Passe un point à true seulement quand le serveur en ligne sait le faire : les pages ne promettent rien avant.
export const FAIT = { export: false, photo: false, inactifs: false };
export const MAJ = '24 décembre 2026';
export const PROJET = 'https://github.com/falachabt/n40-code-de-la-route/issues';
