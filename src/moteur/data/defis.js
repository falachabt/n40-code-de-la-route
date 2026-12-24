// Défis posés sur la route. Ils ne bloquent rien : on les joue, on les rejoue ou on passe devant.
// Sans faute : un par ville, juste avant le péage. `taille` est le nombre de questions écrites du thème (vérifié par outils/defis.mjs).
export const FAUTES = [['L', 149], ['C', 79], ['R', 78], ['U', 92], ['D', 55], ['A', 33], ['P', 48], ['M', 55], ['S', 33], ['E', 32]].map(([etape, taille]) => ({ id: 'F' + etape, cle: 'faute-' + etape, etape, taille }));
// Contre la montre : quatre sur toute la route, toujours sur des étapes déjà traversées. `genre` : 'panneaux' ou 'eclair' (questions courtes qui se comprennent sans image, une seule bonne réponse).
export const CHRONOS = [
  { id: 'TC', etape: 'C', apres: 'C2', genre: 'panneaux', sur: ['L'], titre: 'Contre la montre', sujet: 'les panneaux vus à Strasbourg' },
  { id: 'TD', etape: 'D', apres: 'D1', genre: 'eclair', sur: ['L', 'C', 'R', 'U'], titre: 'Contre la montre', sujet: 'des questions courtes, de Strasbourg à Dijon' },
  { id: 'TM', etape: 'M', apres: 'M1', genre: 'panneaux', sur: ['L', 'C', 'R', 'U', 'D', 'A', 'P'], titre: 'Contre la montre', sujet: 'tous les panneaux vus depuis le départ' },
  { id: 'TE', etape: 'E', apres: 'E1', genre: 'eclair', sur: ['L', 'C', 'R', 'U', 'D', 'A', 'P', 'M', 'S'], titre: 'Contre la montre', sujet: 'des questions courtes sur toute la route' }
].map(c => ({ ...c, cle: 'chrono-' + c.id }));
