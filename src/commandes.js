// Toutes les commandes de la voiture : un nom, un dessin, et comment y accéder à la manette et au clavier.
// pad : bouton seul, ou combinaison avec □ tenu. facon : seulement en boîte manuelle.
export const COMMANDES = [
  { id: 'phares', v: 'croisement', t: 'Feux : position, croisement, éteints', c: 'Feux', pad: '□', cl: 'F' },
  { id: 'route', v: 'route', t: 'Feux de route', c: 'Route', pad: '□ + ↑', cl: 'G' },
  { id: 'appel', v: 'route', t: 'Appel de phares', c: 'Appel', pad: '↑', cl: 'Y', tenu: 1, tac: 0 },
  { id: 'cligG', v: 'clignG', t: 'Clignotant gauche', c: 'Gauche', pad: '←', cl: 'A' },
  { id: 'cligD', v: 'clignD', t: 'Clignotant droit', c: 'Droite', pad: '→', cl: 'E' },
  { id: 'essuie', v: 'essuie', t: 'Essuie-glaces : intermittent, normal, rapide', c: 'Essuie', pad: '↓', cl: 'V' },
  { id: 'lave', v: 'lave', t: 'Lave-glace', c: 'Lave', pad: '□ + ↓', cl: 'L' },
  { id: 'detresse', v: 'detresse', t: 'Feux de détresse', c: 'Détresse', pad: '□ + ←', cl: 'X' },
  { id: 'abav', v: 'brouAV', t: 'Antibrouillard avant', c: 'Brouill. av.', pad: '□ + →', cl: 'B' },
  { id: 'abar', v: 'brouAR', t: 'Antibrouillard arrière', c: 'Brouill. ar.', pad: '□ + R1', cl: 'N' },
  { id: 'freinMain', v: 'freinMain', t: 'Frein à main : bref pour serrer, tenu pour doser', c: 'Frein main', pad: '○', cl: 'Espace' },
  { id: 'moteur', v: 'cle', t: 'Démarrer ou couper le moteur', c: 'Moteur', pad: '□ + ✕', cl: 'I' },
  { id: 'ceinture', v: 'ceinture', t: 'Attacher la ceinture', c: 'Ceinture', pad: '□ + ○', cl: 'K' },
  { id: 'klaxon', v: 'klaxon', t: 'Klaxon', c: 'Klaxon', pad: '✕', cl: 'H', tenu: 1 },
  { id: 'arriere', v: 'oeil', t: 'Regarder derrière', c: 'Derrière', pad: 'R3', cl: 'U', tenu: 1 },
  { id: 'camera', v: 'vue', t: 'Changer de vue', c: 'Vue', pad: '△', cl: 'C' },
  { id: 'aide', v: 'aide', t: 'Toutes les commandes', c: 'Aide', pad: 'Create', cl: 'Tab' }
];
export const BASE = {
  manette: [['Tourner', 'Stick gauche'], ['Accélérer', 'R2'], ['Freiner', 'L2'], ['Regarder à gauche, à droite', 'Stick droit'], ['Pause', 'Options']],
  clavier: [['Tourner', '← →'], ['Accélérer', '↑'], ['Freiner', '↓'], ['Regarder à gauche, à droite', 'J et M'], ['Pause', 'P']]
};
export const VITESSES = { manette: [['Embrayage', 'Stick droit vers le bas'], ['Vitesse au-dessus', 'R1'], ['Vitesse en dessous', 'L1']], pedales: [['Embrayage', 'L2'], ['Freiner', 'Stick droit vers le bas'], ['Vitesse au-dessus', 'R1'], ['Vitesse en dessous', 'L1']], clavier: [['Embrayage', 'Maj, tenue'], ['Première à cinquième', '1 à 5'], ['Point mort', '0'], ['Marche arrière', 'R']], tactile: [['Embrayage', 'Pédale de gauche'], ['Vitesses', 'Levier']] };
