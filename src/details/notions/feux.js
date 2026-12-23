// Feux, agents, sas. R412-30 à R412-33, R411-28, R415-2, R415-11, R415-15.
import { source } from '../sources.js';
const F = { S: 'feu', N: 'feu', E: 'feu', W: 'feu' }, rouge = (b, mv = 'T') => ['voiture', 'rouge', b, mv];
export default {
  tricolore: {
    titre: 'Rouge, jaune, vert', resume: 'Rouge : je m’arrête. Jaune : je m’arrête aussi, sauf si je suis trop près. Vert : je passe si la voie est libre.',
    films: {
      loin: { nom: 'Le jaune, je suis loin', scene: { r: 'x', fx: { S: 'vert', N: 'vert', E: 'rouge', W: 'rouge' }, lg: F, v: [rouge('E')] }, etapes: [
        { t: 'Mon feu est vert depuis un moment', x: 'Il peut changer d’une seconde à l’autre. Je me tiens prêt.', cam: 'pov', va: { S: 25 } },
        { t: 'Il passe au jaune', x: 'Je suis encore loin : j’ai la place de m’arrêter en douceur. Je freine.', cam: 'pov', feu: { S: 'orange', N: 'orange' }, va: { S: 16 } },
        { t: 'Rouge : je suis arrêté avant la ligne', x: 'Jamais sur le passage piéton, jamais après le feu.', cam: 'drone', feu: { S: 'rouge', N: 'rouge', E: 'vert', W: 'vert' }, va: { S: 'ligne' }, dit: { S: 'stop:Arrêté' } },
        { t: 'Les autres passent', x: 'Leur feu est vert à leur tour. Si j’avais accéléré au jaune, nous nous serions croisés au milieu.', cam: 'drone', trace: ['E'], va: { E: 'passe' }, dit: { S: 'stop:J’attends', E: 'va:Vert' } }
      ] },
      pres: { libre: 1, nom: 'Le jaune, je suis tout près', scene: { r: 'x', fx: { S: 'vert', N: 'vert', E: 'rouge', W: 'rouge' }, lg: F }, etapes: [
        { t: 'J’arrive au feu vert', x: 'Je suis à quelques mètres de la ligne.', cam: 'pov', va: { S: 14.5 } },
        { t: 'Il passe au jaune juste devant moi', x: 'Pour m’arrêter ici, il faudrait piler. Celui qui me suit risquerait de me rentrer dedans.', cam: 'pov', feu: { S: 'orange', N: 'orange' }, va: { S: 12.5 } },
        { t: 'Je passe', x: 'C’est la seule exception : je dégage le croisement sans accélérer.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:Je dégage' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Le jaune ne veut pas dire « dépêche-toi ». Il veut dire « arrête-toi si tu peux ».'],
    pieges: [['L’erreur classique', 'Accélérer au jaune. À 50 km/h, en 3 secondes de jaune, je parcours déjà plus de 40 mètres.'], ['Où m’arrêter', 'Avant la ligne en pointillés. S’il n’y en a pas, à hauteur du feu.'], ['Quand il passe au vert', 'Je regarde avant de partir : un piéton finit parfois de traverser, et quelqu’un peut griller son rouge.']],
    sanction: 'Passer au rouge coûte 135 € et 4 points.', source: source('articles R412-30 à R412-33', 'jaune')
  },

  panne: {
    titre: 'Feu jaune clignotant ou éteint', resume: 'Le feu ne décide plus. Je regarde les panneaux. S’il n’y en a pas, c’est la priorité à droite.',
    films: {
      sans: { libre: 1, nom: 'Sans panneau', scene: { r: 'x', fx: { S: 'orangeC', E: 'orangeC' }, lg: { S: 'feu', E: 'feu' }, v: [rouge('E')] }, etapes: [
        { t: 'Le jaune clignote', x: 'Il ne me demande pas de m’arrêter. Il me dit : attention, ici personne ne règle le passage.', cam: 'pov', va: { S: 15 } },
        { t: 'Je cherche un panneau', x: 'Ni stop, ni cédez-le-passage, ni triangle avec une flèche. Alors je reviens à la règle de base : la droite.', cam: ['pov', 32], va: { S: 13.5, E: 12.5 }, dit: { E: 'À ma droite' } },
        { t: 'Je cède à droite', x: 'La rouge arrive par ma droite : elle passe avant moi.', cam: 'drone', trace: ['E'], va: { S: 'ligne', E: 'passe' }, dit: { S: 'stop:J’attends', E: 'va:1' } },
        { t: 'Je passe', x: 'Prudemment, car tout le monde ne connaît pas la règle.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      avec: { libre: 1, nom: 'Avec un panneau', scene: { r: 'x', fx: { S: 'orangeC', E: 'orangeC' }, sg: [['AB2', 'S', { d: 13 }], ['AB3a', 'E', { d: 12 }]], lg: { S: 'feu', E: 'cede' }, v: [rouge('E')] }, etapes: [
        { t: 'Le feu clignote, mais il y a un panneau', x: 'À côté du feu, le triangle avec la flèche me donne la priorité.', cam: 'pov', va: { S: 17 } },
        { t: 'Le panneau reprend la main', x: 'La rouge vient de droite, mais elle a un cédez-le-passage. C’est elle qui attend.', cam: 'drone', va: { S: 'ligne', E: 'ligne' }, dit: { S: 'Moi', E: 'stop:Elle attend' } },
        { t: 'Je passe', x: 'En vérifiant qu’elle s’arrête vraiment.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:1', E: 'stop:Elle attend' } }
      ] }
    },
    astuce: ['L’ordre à suivre', 'L’agent, puis le feu, puis le panneau, puis la priorité à droite. Je prends le premier que je trouve.'],
    pieges: [['L’erreur classique', 'Croire que le jaune clignotant me donne la priorité, ou au contraire qu’il m’oblige à m’arrêter.'], ['À quoi servent les panneaux sous les feux', 'À rien tant que le feu marche. Ils sont là pour les pannes et la nuit.']],
    source: source('articles R412-32 et R415-5', 'intersections')
  },

  fleche: {
    titre: 'La flèche jaune clignotante', resume: 'Mon feu est rouge, mais la flèche me laisse tourner dans son sens, en laissant passer tout le monde.',
    films: { fleche: { libre: 1, nom: 'Je tourne à droite', scene: { r: 'x', cg: 'D', mvS: 'D', fx: { S: 'rouge+', W: 'vert' }, lg: { S: 'feu', W: 'feu' }, v: [rouge('W')] }, etapes: [
      { t: 'Le rouge et une flèche', x: 'Le feu reste rouge pour aller tout droit ou à gauche. La petite flèche jaune ne concerne que ceux qui tournent à droite.', cam: 'pov', va: { S: 14 } },
      { t: 'Je n’ai pas la priorité', x: 'La rouge a le feu vert. Elle va dans la rue où je veux tourner.', cam: 'drone', trace: ['S', 'W'], croise: ['S', 'W'], va: { S: 'ligne', W: 'ligne' }, dit: { S: 'Moi', W: 'Feu vert' } },
      { t: 'Je la laisse passer', x: 'Je laisse aussi passer les piétons qui traversent.', cam: 'drone', trace: ['W'], va: { W: 'passe' }, dit: { S: 'stop:J’attends', W: 'va:1' } },
      { t: 'Je tourne', x: 'Tout est libre : je tourne au pas.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
    ] } },
    astuce: ['Pour m’en souvenir', 'Flèche jaune qui clignote : comme un cédez-le-passage.'],
    pieges: [['Si je vais tout droit', 'La flèche n’est pas pour moi. J’attends le vert.'], ['Flèche verte', 'Elle, c’est un vrai feu vert, mais seulement pour la direction indiquée.']],
    source: source('article R412-30')
  },

  m12: {
    titre: 'Le petit panneau vélo sous le feu', resume: 'Il laisse les cyclistes passer au rouge dans la direction indiquée. Personne d’autre.',
    films: { m12: { nom: 'Un cycliste au feu rouge', etapes: [
      { t: 'Je lis le panneau', x: 'Un triangle pointe en bas, un vélo jaune et une flèche : c’est un cédez-le-passage réservé aux cyclistes.', img: 'p:M12a' },
      { t: 'Ce qu’il permet', x: 'Au feu rouge, le cycliste peut aller dans le sens de la flèche, sans attendre le vert.', img: 'p:M12a' },
      { t: 'Ce qu’il ne permet pas', x: 'Il ne donne aucune priorité : le cycliste laisse passer les piétons et tous ceux qui ont le vert.', img: 'p:M12a' },
      { t: 'Et moi, en voiture ?', x: 'J’attends le vert. Je ne m’étonne pas de voir un vélo partir avant moi, et je vérifie ma droite avant de tourner.', img: 's:feuRouge' }
    ] } },
    pieges: [['L’erreur classique', 'Le prendre pour une flèche qui autorise les voitures à tourner au rouge.']],
    source: source('article R415-15')
  },

  agent: {
    titre: 'Quand un agent règle la circulation', resume: 'L’agent passe avant tout : avant le feu, avant les panneaux, avant la priorité à droite.',
    films: {
      stop: { nom: 'Il me fait face', scene: { r: 'x', fx: { S: 'vert' }, lg: { S: 'feu' }, o: [['agent', '', .5, 4.4, 180, { agent: 'A' }]] }, etapes: [
        { t: 'Mon feu est vert, mais il y a un agent', x: 'Dès qu’un agent règle la circulation, je ne regarde plus le feu. Je regarde l’agent.', cam: 'pov', va: { S: 17 } },
        { t: 'Il est de face, bras tendus', x: 'Son corps me barre la route comme une barrière. De face ou de dos, cela veut dire : **arrêt**.', cam: 'pov', va: { S: 13.2 } },
        { t: 'Je m’arrête, même au vert', x: 'J’attends qu’il se tourne ou qu’il me fasse signe.', cam: 'drone', va: { S: 'ligne' }, dit: { S: 'stop:J’attends', o0: 'Agent' } }
      ] },
      passe: { libre: 1, nom: 'Il me fait signe de passer', scene: { r: 'x', fx: { S: 'rouge' }, lg: { S: 'feu' }, o: [['agent', '', -2.6, 3.2, 110, { agent: 'P' }]] }, etapes: [
        { t: 'Mon feu est rouge, l’agent me fait signe', x: 'Il m’invite à passer. Son geste vaut plus que le feu.', cam: 'pov', va: { S: 'ligne' } },
        { t: 'Je passe', x: 'Doucement, en gardant un œil sur lui et sur les piétons.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:Je passe', o0: 'Agent' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Je vois son ventre ou son dos : stop. Je le vois de profil : je peux passer.'],
    pieges: [['L’ordre à connaître', 'L’agent, puis les feux, puis les panneaux, puis la priorité à droite.'], ['Bras levé à la verticale', 'Tout le monde s’arrête, sauf celui qui est déjà engagé et ne peut plus s’arrêter en sécurité.']],
    source: source('article R411-28', 'intersections')
  },

  vertPieton: {
    titre: 'Le feu est vert, mais un piéton traverse encore', resume: 'Le feu vert ne me donne pas le droit de presser quelqu’un qui traverse déjà.',
    films: { pieton: { nom: 'Il finit de traverser', scene: { r: 'x', fx: { S: 'vert' }, lg: { S: 'feu' }, pp: ['S', 'N'], dr: [3, 13, 25, 1, 8], o: [['pieton', 'orange', -3.2, 9.7, 90, { n: 4, robe: false, sac: false }]] }, etapes: [
      { t: 'Mon feu passe au vert', x: 'Un piéton est encore sur la chaussée. Il a commencé quand c’était son tour.', cam: 'pov', de: { S: 15 }, va: { o0: [[-1.4, 9.7]] } },
      { t: 'Il passe avant moi', x: 'Je ne démarre pas, je n’avance pas « juste un peu » et je ne klaxonne pas.', cam: 'drone', va: { S: 'ligne', o0: [[4.9, 9.7]] }, dit: { S: 'stop:J’attends', o0: 'va:1' } },
      { t: 'Je démarre', x: 'Il est sur le trottoir : je pars.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
    ] } },
    astuce: ['Pour m’en souvenir', 'Le feu vert dit « tu peux », pas « fonce ».'],
    pieges: [['Une personne âgée ou en fauteuil', 'Le temps du feu est parfois trop court pour elle. J’attends qu’elle ait fini, même si mon feu est vert depuis un moment.']],
    sanction: 'Ne pas laisser passer un piéton coûte 135 € et 6 points.', source: source('article R415-11', 'points')
  },

  sas: {
    titre: 'Le sas vélo', resume: 'Au feu rouge, l’espace entre les deux lignes est réservé aux vélos. Je m’arrête avant la première.',
    films: { sas: { nom: 'Au feu rouge', scene: { r: 'x', fx: { S: 'rouge' }, lg: { S: 'sas' }, dr: [6, 15, 27, 1.2, 9], v: [['velo', 'vert', 'P', 3.2, 30]] }, etapes: [
      { t: 'Deux lignes au lieu d’une', x: 'Entre les deux, un vélo est peint au sol. C’est le sas.', cam: 'pov', de: { S: 26 }, va: { S: 19 } },
      { t: 'Je m’arrête à la première ligne', x: 'Même s’il n’y a aucun vélo. L’espace doit rester libre.', cam: 'drone', va: { S: 15.4 }, dit: { S: 'stop:Arrêté' } },
      { t: 'Pourquoi ce sas ?', x: 'Le cycliste se place devant : je le vois, et il démarre avant moi au lieu de rester dans mon angle mort.', cam: 'drone', va: { v0: [[3.15, 20], [3, 15.5], [2.1, 11.6], [1.9, 10.8]] }, ms: { v0: 3600 }, dit: { S: 'Moi', v0: 'Vélo' } }
    ] } },
    astuce: ['Pour m’en souvenir', 'Première ligne : moi. Deuxième ligne : le vélo.'],
    pieges: [['Si le feu devient rouge alors que j’y suis déjà', 'Je ne recule pas. J’attends sur place.']],
    source: source('article R415-2')
  }
};
