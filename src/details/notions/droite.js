// La priorité à droite (R415-5). Règle, sanction et exceptions relues le 23/12/2026 sur securite-routiere.gouv.fr, page « Intersections et priorités »,
// et pour les panneaux dans l'instruction interministérielle sur la signalisation routière, 3e partie, articles 42-2, 42-3 et 43 (Cerema).
import { source } from '../sources.js';
const x = { r: 'x' };
const deDroite = ({ une, Une, il = 'elle', la = 'la', court }) => [
  { t: 'J’arrive à un croisement', x: 'Je cherche un panneau ou un feu. Il n’y en a pas. Dans ce cas, une seule règle décide : la **priorité à droite**.', cam: 'pov', va: { S: 15.5 } },
  { t: 'Je regarde à ma droite', x: `${Une} arrive par la rue de droite, du **côté de mon passager**. Donc ${il} passe avant moi.`, cam: ['pov', 36], va: { S: 12.6, E: 12.5 }, dit: { E: 'À ma droite' } },
  { t: 'Pourquoi l’un des deux attend', x: 'Vus d’en haut, nos chemins se coupent. Si nous avançons en même temps, nous nous touchons.', cam: 'drone', va: { S: 11 }, trace: ['S', 'E'], croise: ['S', 'E'], dit: { S: 'Moi', E: court } },
  { t: 'C’est moi qui attends', x: 'Je ralentis et je m’arrête **avant** le croisement, pas au milieu.', cam: 'drone', zone: 'E', va: { S: 'ligne', E: 'ligne' }, dit: { S: 'stop:J’attends', E: 'À ma droite' } },
  { t: `${Une.replace('Une', 'La').replace('Un ', 'Le ')} passe en premier`, x: `Je ${la} laisse passer sans démarrer.`, cam: 'drone', trace: ['E'], va: { E: 'passe' }, dit: { S: 'stop:J’attends', E: 'va:1' } },
  { t: 'Je passe ensuite', x: 'Je regarde encore une fois à droite et à gauche. Plus personne à droite : j’avance.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
];
export default {
  titre: 'La priorité à droite',
  resume: 'À un croisement sans panneau ni feu, je laisse passer ceux qui arrivent par la rue à ma droite.',
  films: {
    droite: { nom: 'Voiture à droite', scene: { ...x, v: [['voiture', 'rouge', 'E', 'T']] }, etapes: deDroite({ Une: 'Une voiture rouge', court: 'La rouge' }) },
    gauche: { nom: 'Voiture à gauche', scene: { ...x, v: [['voiture', 'rouge', 'W', 'T']] }, etapes: [
      { t: 'J’arrive à un croisement', x: 'Toujours aucun panneau, aucun feu. Je regarde d’abord à droite : personne.', cam: ['pov', 36], va: { S: 14 } },
      { t: 'Une voiture arrive à gauche', x: 'Elle est du **côté du conducteur**, donc de mon côté. Pour elle, c’est moi qui arrive de droite.', cam: ['pov', -36], va: { S: 13, W: 12.5 }, dit: { W: 'À ma gauche' } },
      { t: 'Elle doit m’attendre', x: 'La même règle joue dans l’autre sens : elle me voit à sa droite, donc elle s’arrête.', cam: 'drone', zone: 'S', va: { S: 'ligne', W: 'ligne' }, dit: { S: 'Moi', W: 'stop:Elle attend' } },
      { t: 'Je passe, mais je vérifie', x: 'Je ralentis et je regarde si elle freine vraiment. Si elle ne s’arrête pas, je la laisse passer : avoir la priorité n’empêche pas l’accident.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:1', W: 'stop:Elle attend' } },
      { t: 'Elle passe ensuite', x: 'La voie est libre pour elle.', cam: 'drone', trace: ['W'], va: { W: 'passe' }, dit: { W: 'va:2' } }
    ] },
    trois: { nom: 'Trois véhicules', scene: { ...x, v: [['voiture', 'rouge', 'E', 'T'], ['voiture', 'jaune', 'N', 'T']] }, etapes: [
      { t: 'Nous sommes trois', x: 'Je suis en bleu. Une rouge arrive à ma droite, une jaune arrive en face. Aucun panneau.', cam: 'drone', va: { S: 'ligne', E: 'ligne', N: 'ligne' }, dit: { S: 'Moi', E: 'Rouge', N: 'Jaune' } },
      { t: 'Je cherche qui n’a personne à sa droite', x: 'J’ai la rouge à ma droite : j’attends. La rouge a la jaune à sa droite : elle attend aussi. La jaune n’a personne à sa droite.', cam: 'drone', trace: ['S', 'E', 'N'], croise: [['S', 'E'], ['E', 'N']], dit: { S: 'stop:J’attends', E: 'stop:Attend', N: 'va:Libre' } },
      { t: 'La jaune passe en premier', x: 'Elle n’attend personne.', cam: 'drone', trace: ['N'], va: { N: 'passe' }, dit: { S: 'stop:J’attends', E: 'stop:Attend', N: 'va:1' } },
      { t: 'La rouge passe ensuite', x: 'Sa droite s’est libérée. La mienne ne l’est pas encore.', cam: 'drone', trace: ['E'], va: { E: 'passe' }, dit: { S: 'stop:J’attends', E: 'va:2' } },
      { t: 'Je passe en dernier', x: 'Ma droite est libre à son tour.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:3' } }
    ] },
    velo: { nom: 'Vélo à droite', scene: { ...x, v: [['velo', 'vert', 'E', 'T']] }, etapes: deDroite({ Une: 'Un vélo', il: 'il', la: 'le', court: 'Le vélo' }) },
    trot: { nom: 'Trottinette à droite', scene: { ...x, v: [['trottinette', 'violet', 'E', 'T']] }, etapes: deDroite({ Une: 'Une trottinette', court: 'La trottinette' }) }
  },
  astuce: ['Pour m’en souvenir', 'Du côté de mon passager : il passe. De mon côté : il attend.'],
  pieges: [
    ['L’erreur classique', 'Croire que la plus grande rue, ou celui qui arrive le premier, passe d’abord. La largeur de la rue et l’ordre d’arrivée ne comptent pas. Seule la droite compte.'],
    ['Vélos et trottinettes', 'Ils comptent comme les voitures. S’ils arrivent de ma droite sur la chaussée, je les laisse passer.'],
    ['L’exception à connaître', 'Celui qui sort d’un parking, d’un garage ou d’un chemin de terre laisse passer tout le monde, même s’il arrive de ma droite.']
  ],
  panneaux: [['AB1', 'Il annonce un croisement où je cède le passage à droite.'], ['AB2', 'Au prochain croisement, c’est moi qui passe : pas de priorité à droite.'], ['AB6', 'Je suis prioritaire à tous les croisements, jusqu’au panneau de fin.'], ['AB7', 'Ma route n’est plus prioritaire : la priorité à droite peut revenir.']],
  sanction: 'Refuser la priorité coûte 135 € et 4 points.',
  source: source('article R415-5', 'intersections')
};
