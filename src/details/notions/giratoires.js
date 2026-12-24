// Giratoire et rond-point. R415-10, R415-5, R110-2, R412-9, R412-10.
import { source } from '../sources.js';
const C = { S: 'cede', E: 'cede', N: 'cede', W: 'cede' }, base = { r: 'o', sg: [['AB3a', 'S']], lg: C }, anneau = (a, k = 'voiture', c = 'rouge', ra) => [k, c, 'A', a, ra];
const sortie = (vers, cg, nom, E) => ({ nom, scene: { ...base, chemins: { S: { vers, ra: vers === 'E' ? 11.4 : 10.4 } } }, etapes: E.map((e, i) => ({ ...e, clig: i < E.length - 1 ? cg : 'D', ...(i ? { trace: ['S'] } : {}) })) });

export default {
  entrer: {
    titre: 'Entrer dans un giratoire', resume: 'Ceux qui tournent déjà passent d’abord. Ils arrivent toujours de ma gauche.',
    films: {
      entrer: { nom: 'Une voiture tourne', scene: { ...base, v: [anneau(-62)], chemins: { S: { vers: 'N' }, 0: { vers: 'N' } } }, etapes: [
        { t: 'Je vois le cédez-le-passage', x: 'Le triangle pointe en bas et les pointillés au sol me disent de céder. Je ralentis.', cam: 'pov', va: { S: 21 } },
        { t: 'Je regarde à gauche', x: 'Sur l’anneau, on tourne toujours dans le même sens. Ceux qui y sont arrivent donc **de ma gauche**.', cam: 'drone', trace: [0], va: { S: 'ligne' }, dit: { S: 'Moi', 0: 'Sur l’anneau' } },
        { t: 'Je la laisse passer', x: 'Elle est déjà sur l’anneau : elle ne s’arrête pas pour moi.', cam: 'drone', va: { 0: 'passe' }, ms: { 0: 4600 }, dit: { S: 'stop:J’attends', 0: 'va:1' } },
        { t: 'J’entre', x: 'Plus personne à gauche. Je m’engage par la droite. Maintenant, c’est moi qui suis prioritaire sur ceux qui veulent entrer.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, ms: { S: 5200 }, dit: { S: 'va:2' } }
      ] },
      velo: { nom: 'Un vélo tourne', scene: { ...base, v: [anneau(-62, 'velo', 'vert', 11.8)], chemins: { S: { vers: 'N' }, 0: { vers: 'E' } } }, etapes: [
        { t: 'Un vélo est sur l’anneau', x: 'Il est plus lent que moi, mais il était là avant.', cam: 'pov', va: { S: 18 }, dit: { 0: 'Vélo' } },
        { t: 'Il est prioritaire', x: 'La règle est la même que pour une voiture. Je ne me glisse pas devant lui.', cam: 'drone', trace: [0], va: { S: 'ligne' }, dit: { S: 'stop:J’attends', 0: 'Vélo' } },
        { t: 'Il passe', x: 'Je le suis des yeux : il peut continuer à tourner au lieu de sortir.', cam: 'drone', va: { 0: 'passe' }, ms: { 0: 5600 }, dit: { S: 'stop:J’attends', 0: 'va:1' } },
        { t: 'J’entre', x: 'La voie est libre.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, ms: { S: 5200 }, dit: { S: 'va:2' } }
      ] },
      place: { nom: 'Sans panneau', scene: { r: 'o', v: [['voiture', 'rouge', 'E', 'T']], chemins: { S: { vers: 'N' }, E: { vers: 'N' } } }, etapes: [
        { t: 'Aucun panneau à l’entrée', x: 'Ni triangle, ni flèches bleues : c’est une simple place ronde, pas un giratoire.', cam: 'pov', va: { S: 20, E: 20 } },
        { t: 'C’est la priorité à droite', x: 'Je tourne sur la place. La rouge arrive par la rue à ma droite : elle passe avant moi.', cam: 'drone', trace: ['E'], va: { S: 11, E: 'ligne' }, dit: { S: 'Moi', E: 'À ma droite' } },
        { t: 'Elle entre', x: 'Je m’arrête sur l’anneau pour la laisser entrer.', cam: 'drone', va: { E: 'passe' }, ms: { E: 4600 }, dit: { S: 'stop:J’attends', E: 'va:1' } },
        { t: 'Je continue', x: 'Je fais pareil à chaque rue qui arrive sur ma droite.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, ms: { S: 4600 }, dit: { S: 'va:2' } }
      ] },
      deux: { nom: 'Une voiture et un vélo', scene: { ...base, v: [anneau(-62), anneau(-112, 'velo', 'vert', 11.8)], chemins: { S: { vers: 'N' }, 0: { vers: 'N' }, 1: { vers: 'E' } } }, etapes: [
        { t: 'Ils sont deux sur l’anneau', x: 'Une voiture, puis un cycliste. Je ralentis à l’entrée.', cam: 'pov', va: { S: 21 } },
        { t: 'Les deux passent avant moi', x: 'La règle ne regarde pas le véhicule : ceux qui tournent déjà ont la priorité.', cam: 'drone', trace: [0, 1], va: { S: 'ligne' }, dit: { S: 'stop:J’attends', 0: 'Voiture', 1: 'Vélo' } },
        { t: 'La voiture passe', x: 'Le piège est là : je la vois partir et j’ai envie d’entrer. Le vélo arrive juste derrière.', cam: 'drone', va: { 0: 'passe', 1: .3 }, ms: { 0: 4200, 1: 3000 }, dit: { S: 'stop:J’attends', 0: 'va:1', 1: 'Vélo' } },
        { t: 'Le vélo passe aussi', x: 'Je lui laisse le temps.', cam: 'drone', va: { 1: 'passe' }, ms: { 1: 4200 }, dit: { S: 'stop:J’attends', 1: 'va:2' } },
        { t: 'J’entre', x: 'Plus personne à gauche.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, ms: { S: 5200 }, dit: { S: 'va:3' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Je regarde à gauche, et j’entre par la droite.'],
    pieges: [['L’erreur classique', 'Regarder à droite, comme à un croisement. Dans un giratoire, le danger arrive de la gauche.'], ['Sans panneau, tout s’inverse', 'Une place ronde sans cédez-le-passage n’est pas un giratoire. C’est la priorité à droite : ceux qui tournent laissent passer ceux qui entrent.'], ['Une fois sur l’anneau', 'Je ne m’arrête pas pour laisser entrer quelqu’un : je surprendrais celui qui me suit.']],
    panneaux: [['AB25', 'Un carrefour à sens giratoire arrive.'], ['AB3a', 'À l’entrée, je cède le passage.']], sanction: 'Entrer sans céder le passage coûte 135 € et 4 points.', source: source('article R415-10', 'giratoire')
  },
  sortir: {
    titre: 'Se placer et sortir du giratoire', resume: 'Je clignote selon ma sortie, et toujours à droite juste avant de sortir.',
    films: {
      droite: sortie('E', 'D', 'Première sortie', [
        { t: 'Je sors tout de suite à droite', x: 'Je mets mon clignotant **à droite** dès l’approche.', cam: 'pov', va: { S: 21 }, dit: {} },
        { t: 'Je reste à l’extérieur', x: 'Je garde la voie de droite, collé au bord de l’anneau.', cam: 'drone', trace: ['S'], va: { S: 'ligne' }, dit: { S: 'Clignotant droit' } },
        { t: 'Je sors', x: 'Je vérifie à droite qu’aucun vélo ne me longe, puis je sors.', cam: 'drone', va: { S: 'passe' }, ms: { S: 4200 }, dit: { S: 'Clignotant droit' } }
      ]),
      face: sortie('N', '', 'En face', [
        { t: 'Je vais en face', x: 'Je n’ai rien à annoncer à l’entrée : pas de clignotant.', cam: 'pov', va: { S: 21 } },
        { t: 'Je passe la première sortie', x: 'Je reste plutôt à droite.', cam: 'drone', trace: ['S'], va: { S: 'ligne' }, dit: { S: 'Sans clignotant' } },
        { t: 'Je clignote à droite, puis je sors', x: 'Dès que j’ai dépassé la sortie d’avant la mienne, je mets le clignotant à droite.', cam: 'drone', va: { S: 'passe' }, ms: { S: 5200 }, dit: { S: 'Puis à droite' } }
      ]),
      gauche: sortie('W', 'G', 'À gauche', [
        { t: 'Je vais vers la gauche', x: 'Je mets mon clignotant **à gauche** avant d’entrer. S’il y a deux voies, je peux prendre celle de gauche.', cam: 'pov', va: { S: 21 } },
        { t: 'Je fais presque tout le tour', x: 'Je garde le clignotant à gauche tant que je tourne.', cam: 'drone', trace: ['S'], va: { S: 'ligne' }, dit: { S: 'Clignotant gauche' } },
        { t: 'Je reviens à droite et je sors', x: 'Après la sortie d’avant la mienne : clignotant à droite, coup d’œil dans l’angle mort, puis je sors. Si quelqu’un est à ma droite, je le laisse passer.', cam: 'drone', va: { S: 'passe' }, ms: { S: 6600 }, dit: { S: 'Puis à droite' } }
      ]),
      tour: sortie('S', 'G', 'Demi-tour', [
        { t: 'Je veux repartir d’où je viens', x: 'Le giratoire sert aussi à faire demi-tour sans danger. Clignotant à gauche avant d’entrer.', cam: 'pov', va: { S: 21 } },
        { t: 'Je fais tout le tour', x: 'C’est aussi la solution quand j’ai raté ma sortie : je ne recule jamais, je refais un tour.', cam: 'drone', trace: ['S'], va: { S: 'ligne' }, dit: { S: 'Clignotant gauche' } },
        { t: 'Je sors', x: 'Clignotant à droite avant la sortie.', cam: 'drone', va: { S: 'passe' }, ms: { S: 7600 }, dit: { S: 'Puis à droite' } }
      ])
    },
    astuce: ['Pour m’en souvenir', 'Le clignotant à droite annonce la sortie. Personne ne sort d’un giratoire sans lui.'],
    pieges: [['L’erreur classique', 'Sortir depuis la voie de gauche en coupant la route à celui qui est à droite. Je me rabats avant.'], ['J’ai raté ma sortie', 'Je refais un tour. Jamais de marche arrière, jamais d’arrêt sur l’anneau.']],
    sanction: 'Oublier le clignotant coûte 35 € et 3 points.', source: source('articles R412-9 et R412-10', 'points')
  }
};
