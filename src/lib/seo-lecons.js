// Titres cherchables des leçons : le titre éditorial reste le H1, le titre de page
// reprend les mots que les gens tapent. Et le pilier proche de chaque leçon,
// pour le maillage cours vers piliers.
export const TITRE_SEO = {
  L1: 'Panneaux du code de la route : formes et signification',
  L2: 'Marquage au sol : lignes, flèches et passages piétons',
  L3: 'Priorité à droite : qui passe en premier à un carrefour',
  L4: 'Feux tricolores : rouge, orange, vert, que faire',
  L5: 'Rond-point et giratoire : qui a la priorité, clignotants',
  L6: 'Limitations de vitesse 50, 80, 90, 110, 130 et distances',
  L7: 'Dépassement : règles, distances et cas interdits',
  L9: 'Panneaux de chantier jaunes : signification et règles',
  L8: 'Stationnement et arrêt : règles, zones et amendes',
  C1: 'Alcool au volant : taux limite 0,5 et 0,2 g/l, permis probatoire',
  C2: 'Stupéfiants au volant : dépistage, sanctions, médicaments',
  C3: 'Fatigue et téléphone au volant : risques et amendes',
  C4: 'Distance d’arrêt et temps de réaction : le calcul simple',
  R1: 'Conduire sous la pluie, le brouillard, la neige et le vent',
  R2: 'Conduire la nuit : feux de croisement et de route',
  R3: 'Autoroute : vitesse, distances, voie d’insertion, péage',
  R4: 'Tunnel, passage à niveau, montagne et travaux : les règles',
  U1: 'Piétons : priorité au passage piéton et en ville',
  U2: 'Vélos et trottinettes : distances et dépassement',
  U3: 'Motos et scooters : angles morts et partage de la route',
  U4: 'Camions et bus : angles morts, distances, dépassement',
  U5: 'Véhicules prioritaires : pompiers, ambulance, police',
  D1: 'Permis à points et permis probatoire : solde et récupération',
  D2: 'Papiers du véhicule : permis, carte grise, assurance, constat',
  D3: 'Amendes et retraits de points : le barème des infractions',
  D4: 'Contrôle technique, charge du véhicule et remorque',
  A1: 'Accident : protéger, alerter, les premiers gestes',
  A2: 'Premiers secours : victime inconsciente, hémorragie, PLS',
  P1: 'Installation au volant : siège, rétroviseurs, ceinture',
  P2: 'Démarrer, manœuvrer et quitter son véhicule en sécurité',
  M1: 'Voyants du tableau de bord : signification des couleurs',
  M2: 'Pneus, freins et niveaux : pressions et contrôles',
  M3: 'Éclairage et commandes : feux, essuie-glaces, dégivrage',
  S1: 'Ceinture de sécurité et sièges enfants : les règles',
  S2: 'Aides à la conduite : ABS, ESP, régulateur, limiteur',
  E1: 'Écoconduite : conduire souple et consommer moins',
  E2: 'Vignette Crit’Air et zones ZFE : qui peut circuler',
};
// Le pilier proche de chaque leçon, en plus de l’examen blanc et des séries.
const PANNEAUX = ['/test-panneaux-code-de-la-route', 'Tester les panneaux du code de la route'];
const PRIORITES = ['/test-priorites-code-de-la-route', 'Tester les priorités et qui passe en premier'];
const DISTANCE = ['/distance-arret', 'Calculer sa distance d’arrêt'];
const PASSER = ['/passer-le-code-de-la-route', 'Passer le code de la route : inscription et prix'];
const THEMES = ['/test-code-de-la-route-par-theme', 'Questions de code de la route par thème'];
export const PILIER = {
  L1: PANNEAUX, L2: PANNEAUX, L3: PRIORITES, L4: PRIORITES, L5: PRIORITES,
  L6: DISTANCE, L7: PRIORITES, L9: PANNEAUX, L8: PANNEAUX,
  C1: PASSER, C2: PASSER, C3: DISTANCE, C4: DISTANCE,
  R1: DISTANCE, R2: PANNEAUX, R3: DISTANCE, R4: PANNEAUX,
  U1: PRIORITES, U2: PRIORITES, U3: PRIORITES, U4: PRIORITES, U5: PRIORITES,
  D1: PASSER, D2: PASSER, D3: PASSER, D4: PASSER,
  A1: THEMES, A2: THEMES, P1: THEMES, P2: THEMES,
  M1: THEMES, M2: DISTANCE, M3: PANNEAUX,
  S1: THEMES, S2: THEMES, E1: THEMES, E2: PASSER,
};
