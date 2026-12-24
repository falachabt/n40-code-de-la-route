// Priorités aux intersections. R415-4 à R415-9, R422-3, R414-3. Sources dans sources.js.
import droite from './droite.js'; import { source } from '../sources.js';
const S4 = { S: 'stop' }, C4 = { S: 'cede' }, rouge = (b, mv = 'T') => ['voiture', 'rouge', b, mv], jaune = (b, mv = 'T') => ['voiture', 'jaune', b, mv];

export default {
  droite,

  stop: {
    titre: 'Le stop', resume: 'Au stop, je m’arrête toujours, même si la route est vide. Ensuite je laisse passer à gauche et à droite.',
    films: {
      stop: { nom: 'Je m’arrête, je regarde', scene: { r: 'x', sg: [['AB4', 'S'], ['AB2', 'W'], ['AB2', 'E']], lg: S4, v: [rouge('W'), jaune('E')] }, etapes: [
        { t: 'Je vois le panneau stop', x: 'C’est le seul panneau à huit côtés. Il est doublé d’une **large ligne blanche** au sol.', cam: 'pov', va: { S: 17 } },
        { t: 'Je m’arrête avant la ligne', x: 'Les roues ne bougent plus du tout. Ralentir au pas ne suffit pas : c’est l’arrêt complet qui compte.', cam: 'pov', va: { S: 'ligne' } },
        { t: 'Je regarde des deux côtés', x: 'La route que je coupe est prioritaire, **dans les deux sens**. La rouge vient de gauche, la jaune de droite : je les laisse passer toutes les deux.', cam: 'drone', zone: ['W', 'E'], va: { W: 'ligne', E: 'ligne' }, dit: { S: 'stop:Arrêté' } },
        { t: 'Elles passent', x: 'Elles n’ont pas à ralentir pour moi.', cam: 'drone', trace: ['W', 'E'], va: { W: 'passe', E: 'passe' }, dit: { S: 'stop:J’attends', W: 'va:1', E: 'va:1' } },
        { t: 'Je repars', x: 'Je regarde encore à gauche, à droite, puis à gauche. La route est libre : je passe.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      vide: { nom: 'Et si la route est vide ?', scene: { r: 'x', sg: [['AB4', 'S']], lg: S4 }, etapes: [
        { t: 'Personne en vue', x: 'Il n’y a aucun véhicule. Le stop reste un stop.', cam: 'pov', va: { S: 15 } },
        { t: 'Je m’arrête quand même', x: 'Mes roues s’immobilisent avant la ligne. Si je vois mal, je m’arrête d’abord à la ligne, puis j’avance doucement pour voir.', cam: 'drone', va: { S: 'ligne' }, dit: { S: 'stop:Arrêté' } },
        { t: 'Puis je passe', x: 'J’ai regardé des deux côtés : c’est libre.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:Je passe' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Stop : mes roues s’arrêtent toujours. Cédez-le-passage : elles s’arrêtent seulement s’il le faut.'],
    pieges: [['L’erreur classique', 'Le « stop glissé » : je ralentis, je regarde et je repars sans m’être arrêté. C’est une infraction, même sans personne.'], ['Où m’arrêter', 'Avant la ligne blanche. S’il n’y a pas de ligne, juste avant la chaussée que je vais couper.'], ['Ce que le stop ne dit pas', 'S’il y a un feu qui fonctionne, c’est le feu qui commande. Le stop sert quand le feu est éteint ou jaune clignotant.']],
    panneaux: [['AB4', 'Stop : arrêt obligatoire.'], ['AB5', 'Un stop arrive, à la distance indiquée.']], sanction: 'Ne pas marquer l’arrêt coûte 135 € et 4 points.', source: source('article R415-6', 'intersections')
  },

  cede: {
    titre: 'Le cédez-le-passage', resume: 'Je laisse passer la route que je rejoins. Je m’arrête seulement si quelqu’un arrive.',
    films: {
      cede: { nom: 'Une voiture arrive', scene: { r: 'x', sg: [['AB3a', 'S'], ['AB2', 'W']], lg: C4, v: [rouge('W')] }, etapes: [
        { t: 'Je vois le triangle pointe en bas', x: 'C’est le seul triangle **posé sur la pointe**. Au sol, de larges pointillés barrent ma voie.', cam: 'pov', va: { S: 18 } },
        { t: 'Je ralentis et je regarde', x: 'La route que je coupe est prioritaire. La rouge y arrive par ma gauche.', cam: ['pov', -32], va: { S: 14, W: 13 }, dit: { W: 'Prioritaire' } },
        { t: 'Je m’arrête pour elle', x: 'Elle passe devant moi si j’avance : j’attends derrière les pointillés.', cam: 'drone', zone: 'W', trace: ['S', 'W'], croise: ['S', 'W'], va: { S: 'ligne', W: 'ligne' }, dit: { S: 'stop:J’attends', W: 'La rouge' } },
        { t: 'Elle passe', x: 'Peu importe qu’elle vienne de gauche : ici, ce n’est plus la priorité à droite, c’est le panneau qui décide.', cam: 'drone', trace: ['W'], va: { W: 'passe' }, dit: { S: 'stop:J’attends', W: 'va:1' } },
        { t: 'Je passe', x: 'La route est libre.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      vide: { nom: 'Personne n’arrive', scene: { r: 'x', env: 'camp', sg: [['AB3a', 'S']], lg: C4 }, etapes: [
        { t: 'Je ralentis à l’approche', x: 'Je lève le pied assez tôt pour pouvoir m’arrêter.', cam: 'pov', va: { S: 17 } },
        { t: 'Je regarde à gauche et à droite', x: 'Je vois loin des deux côtés, et personne n’arrive.', cam: ['pov', 30], va: { S: 13.5 } },
        { t: 'Je passe sans m’arrêter', x: 'C’est permis : le cédez-le-passage n’oblige pas à s’arrêter quand la route est libre.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:Je passe' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Triangle pointe en bas : c’est à moi de laisser la place.'],
    pieges: [['L’erreur classique', 'Obliger l’autre à freiner. Si le conducteur prioritaire doit ralentir ou changer de trajectoire à cause de moi, je n’ai pas cédé le passage.'], ['Si je vois mal', 'Une haie, un mur, un camion garé ? Je m’arrête comme à un stop, puis j’avance doucement.'], ['À ne pas confondre', 'Le triangle pointe **en haut** annonce un danger. Pointe **en bas**, il me demande de céder.']],
    panneaux: [['AB3a', 'Je cède le passage ici.'], ['AB3b', 'Un cédez-le-passage arrive, à la distance indiquée.']], sanction: 'Ne pas céder le passage coûte 135 € et 4 points.', source: source('article R415-7', 'intersections')
  },

  prioritaire: {
    titre: 'Quand je suis prioritaire', resume: 'Le triangle avec la flèche vaut pour un seul croisement. Le losange jaune vaut pour tous, jusqu’à ce qu’il soit barré.',
    films: {
      ab2: { nom: 'Au prochain croisement', scene: { r: 'x', env: 'camp', sg: [['AB2', 'S', { d: 24 }], ['AB3a', 'E']], lg: { E: 'cede' }, v: [rouge('E')] }, etapes: [
        { t: 'Je vois ce panneau', x: 'Une grosse flèche, c’est ma route. Le trait fin, c’est la route de côté. À ce croisement, je suis prioritaire.', cam: { p: [1.2, 1.5, 32], v: [4.2, 1.9, 10], f: 58 }, de: { S: 'loin' } },
        { t: 'Celui de droite m’attend', x: 'La rouge vient de ma droite, mais elle a un cédez-le-passage. Le panneau l’emporte sur la priorité à droite.', cam: 'drone', va: { S: 14, E: 'ligne' }, dit: { S: 'Moi', E: 'stop:Elle attend' } },
        { t: 'Je passe en gardant l’œil', x: 'Je lève un peu le pied et je vérifie qu’elle s’arrête vraiment.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:1', E: 'stop:Elle attend' } },
        { t: 'Elle passe ensuite', x: 'Au croisement suivant, sans autre panneau, je reviens à la priorité à droite.', cam: 'drone', trace: ['E'], va: { E: 'passe' }, dit: { E: 'va:2' } }
      ] },
      face: { nom: 'Je tourne à gauche', scene: { r: 'x', cg: 'G', mvS: 'G', sg: [['AB2', 'S'], ['AB2', 'N'], ['AB3a', 'E'], ['AB3a', 'W']], lg: { E: 'cede', W: 'cede' }, v: [rouge('N')] }, etapes: [
        { t: 'Je suis prioritaire, mais je tourne', x: 'La rouge arrive en face, sur la même route prioritaire que moi.', cam: 'pov', va: { S: 12, N: 'ligne' } },
        { t: 'Je coupe sa route', x: 'En tournant à gauche, je passe devant elle. Mon panneau ne me protège pas de celui qui vient en face.', cam: 'drone', trace: ['S', 'N'], croise: ['S', 'N'], va: { S: 'ligne' }, dit: { S: 'Moi', N: 'La rouge' } },
        { t: 'Je la laisse passer', x: 'Celui qui tourne à gauche attend celui qui va tout droit.', cam: 'drone', trace: ['N'], va: { N: 'passe' }, dit: { S: 'stop:J’attends', N: 'va:1' } },
        { t: 'Je tourne', x: 'La voie d’en face est libre.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Triangle : un seul croisement. Losange : toute la route.'],
    pieges: [['L’erreur classique', 'Voir le triangle et se croire prioritaire jusqu’au bout de la rue. Il ne compte que pour le prochain croisement.'], ['Prioritaire ne veut pas dire seul', 'Je dois quand même ralentir si je vois qu’on ne me laisse pas passer. La priorité ne protège pas du choc.']],
    panneaux: [['AB2', 'Prioritaire au prochain croisement seulement.'], ['AB6', 'Route prioritaire : je le suis à tous les croisements.'], ['AB7', 'Fin de la route prioritaire.']], source: source('articles R415-5 à R415-8', 'intersections')
  },

  gauche: {
    titre: 'Tourner à gauche', resume: 'Quand je tourne à gauche, je laisse passer ceux qui arrivent en face.',
    films: {
      face: { nom: 'Une voiture en face', scene: { r: 'x', cg: 'G', mvS: 'G', fx: { S: 'vert', N: 'vert', E: 'rouge', W: 'rouge' }, lg: { S: 'feu', N: 'feu', E: 'feu', W: 'feu' }, v: [rouge('N')] }, etapes: [
        { t: 'Je me prépare', x: 'Rétroviseurs, angle mort, clignotant à gauche. Je me rapproche de la ligne du milieu, sans la dépasser.', cam: 'pov', va: { S: 13 } },
        { t: 'Elle va tout droit, moi je coupe', x: 'Son feu est vert, le mien aussi. Mais ma route traverse la sienne : c’est à moi d’attendre.', cam: 'drone', trace: ['S', 'N'], croise: ['S', 'N'], va: { S: 'ligne', N: 'ligne' }, dit: { S: 'Moi', N: 'La rouge' } },
        { t: 'Elle passe', x: 'J’attends, roues droites. Si on me touchait par derrière, je ne serais pas poussé vers la voie d’en face.', cam: 'drone', trace: ['N'], va: { N: 'passe' }, dit: { S: 'stop:J’attends', N: 'va:1' } },
        { t: 'Je tourne', x: 'Plus personne en face. Je regarde aussi si un piéton traverse la rue où j’entre, puis je tourne.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      moto: { nom: 'Une moto en face', scene: { r: 'x', cg: 'G', mvS: 'G', sg: [['AB2', 'S'], ['AB2', 'N']], v: [['moto', 'noir', 'N', 'T']] }, etapes: [
        { t: 'Une moto, au loin', x: 'Elle est petite, donc elle paraît plus loin et plus lente qu’elle ne l’est.', cam: 'pov', de: { N: 26 }, va: { S: 'ligne', N: 24 }, dit: { N: 'Moto' } },
        { t: 'Si je tourne maintenant…', x: 'Nos chemins se coupent, et elle arrive avant que j’aie fini de tourner.', cam: 'drone', trace: ['S', 'N'], croise: ['S', 'N'], va: { N: 13 }, dit: { S: 'Moi', N: 'Moto' } },
        { t: 'J’attends qu’elle passe', x: 'Dans le doute, j’attends toujours.', cam: 'drone', trace: ['N'], va: { N: 'passe' }, dit: { S: 'stop:J’attends', N: 'va:1' } },
        { t: 'Je tourne', x: 'La voie est libre.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      phares: { nom: 'On me fait un appel de phares', scene: { r: 'x', cg: 'G', mvS: 'G', sg: [['AB2', 'S'], ['AB2', 'N']], v: [rouge('N')] }, etapes: [
        { t: 'Elle me fait un appel de phares', x: 'Est-ce qu’elle me laisse tourner ? Ou est-ce qu’elle prévient : « attention, j’arrive » ?', cam: 'pov', de: { N: 28 }, va: { S: 'ligne', N: 24 }, dit: { N: 'Appel de phares' } },
        { t: 'Il ne donne pas la priorité', x: 'Aucun texte ne le dit. Nos chemins se coupent, et c’est toujours à moi d’attendre.', cam: 'drone', trace: ['S', 'N'], croise: ['S', 'N'], va: { N: 15 }, dit: { S: 'stop:J’attends', N: 'La rouge' } },
        { t: 'Je regarde ses roues', x: 'Elle ralentit vraiment, elle s’arrête ? Alors je peux y aller. Là, elle continue.', cam: 'drone', trace: ['N'], va: { N: 'passe' }, dit: { S: 'stop:J’attends', N: 'va:1' } },
        { t: 'Je tourne', x: 'La voie est libre, je ne me suis fié qu’à ce que j’ai vu.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Je coupe la route de l’autre ? Alors c’est moi qui attends.'],
    pieges: [['L’erreur classique', 'Croire que le feu vert me donne le passage dans tous les cas. Le feu vert d’en face vaut autant que le mien.'], ['Bien me placer', 'Sur une route à double sens, je serre la ligne du milieu sans mordre dessus. Dans une rue à sens unique, je serre le bord gauche.'], ['Et le vélo ?', 'Un vélo ou une moto qui arrive en face passe aussi avant moi.']],
    sanction: 'Couper la route à celui d’en face coûte 135 € et 4 points.', source: source('articles R415-3 et R415-4', 'intersections')
  },

  adroite: {
    titre: 'Tourner à droite', resume: 'Je serre à droite, je clignote, et je vérifie que personne ne se trouve entre le trottoir et moi.',
    films: {
      pieton: { nom: 'Un piéton traverse', scene: { r: 'x', cg: 'D', mvS: 'D', fx: { S: 'vert', E: 'rouge' }, lg: { S: 'feu' }, pp: ['E', 'S'], pi: 0, dr: [-4, 13, 24, 4.4, 2.5], o: [['pieton', 'orange', 9.6, 5.2, 0, { n: 4 }]] }, etapes: [
        { t: 'Je mets mon clignotant', x: 'Je me rapproche du bord droit et je ralentis. Mon feu est vert.', cam: 'pov', va: { S: 15 } },
        { t: 'Je regarde la rue où je vais', x: 'Un piéton y traverse. Son feu à lui est vert aussi : il passe avant moi.', cam: 'drone', trace: ['S'], va: { S: 12.6, o0: [[9.6, 1.6]] }, dit: { S: 'Moi', o0: 'Il traverse' } },
        { t: 'Je m’arrête avant le passage', x: 'Je ne le frôle pas et je ne klaxonne pas. J’attends qu’il ait fini.', cam: 'drone', va: { o0: [[9.6, -5.4]] }, dit: { S: 'stop:J’attends', o0: 'va:1' } },
        { t: 'Je tourne', x: 'Je reste près du trottoir de droite.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Rétro intérieur, rétro droit, clignotant, puis un coup d’œil par-dessus l’épaule droite.'],
    pieges: [['L’erreur classique', 'Regarder seulement les voitures à gauche et oublier le vélo qui remonte à droite, ou le piéton qui traverse.'], ['Bien me placer', 'Je serre à droite avant de tourner, pour que personne ne puisse se glisser entre le trottoir et moi.']],
    sanction: 'Ne pas laisser passer un piéton coûte 135 € et 6 points. Oublier le clignotant : 35 € et 3 points.', source: source('articles R415-3, R415-11 et R412-10', 'points')
  },

  sortie: {
    titre: 'Sortir d’un parking ou d’un chemin', resume: 'Celui qui sort d’un parking, d’un garage ou d’un chemin de terre laisse passer tout le monde.',
    films: {
      parking: { nom: 'Je sors d’un parking', scene: { r: 't', no: 'N', garage: 1, cg: 'D', mvS: 'D', v: [rouge('W')], o: [['pieton', 'orange', -3.4, 6.1, -90, { n: 3, sac: false }]] }, etapes: [
        { t: 'Je sors d’un parking', x: 'Je ne suis pas sur une rue. Je n’ai donc aucune priorité, même sans panneau.', cam: 'pov', va: { S: 14.5, o0: [[-2, 6.1]] } },
        { t: 'D’abord, les piétons du trottoir', x: 'Je traverse leur trottoir : je m’arrête avant et je les laisse passer.', cam: 'drone', va: { o0: [[5.4, 6.1]] }, dit: { S: 'stop:J’attends', o0: 'va:1' } },
        { t: 'Ensuite, les voitures de la rue', x: 'La rouge arrive par la gauche. Elle est sur la rue : elle passe avant moi.', cam: 'drone', trace: ['W'], de: { W: 26 }, va: { S: 10.4, W: 'passe' }, dit: { S: 'stop:J’attends', W: 'va:2' } },
        { t: 'Enfin, je m’engage', x: 'Trottoir libre, rue libre des deux côtés : j’avance au pas.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:3' } }
      ] },
      chemin: { nom: 'Un tracteur sort d’un chemin', scene: { r: 't', no: 'W', env: 'camp', terre: 'E', v: [['tracteur', 'vert', 'E', 'G']] }, etapes: [
        { t: 'Un tracteur à ma droite', x: 'Il arrive par la droite, sans panneau. On pourrait croire que c’est une priorité à droite.', cam: ['pov', 22], va: { S: 16 }, dit: { E: 'À ma droite' } },
        { t: 'Mais il sort d’un chemin de terre', x: 'Un chemin de terre n’est pas une route ouverte à tous. Celui qui en sort laisse passer la route.', cam: 'drone', va: { S: 13, E: 'ligne' }, dit: { S: 'Moi', E: 'stop:Il attend' } },
        { t: 'Je passe', x: 'Je ralentis quand même : le tracteur est lent et son conducteur voit parfois mal.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:1', E: 'stop:Il attend' } },
        { t: 'Il s’engage ensuite', x: 'La route est libre pour lui.', cam: 'drone', trace: ['E'], va: { E: 'passe' }, dit: { E: 'va:2' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Pas une vraie rue ? Pas de priorité.'],
    pieges: [['Les endroits concernés', 'Garage, cour, parking de magasin, station-service, chemin de terre, sortie d’une aire piétonne.'], ['L’erreur classique', 'S’engager parce qu’on vient de la droite. À la sortie d’un parking, la priorité à droite ne joue pas.']],
    sanction: 'S’engager sans céder le passage coûte 135 € et 4 points.', source: source('article R415-9', 'intersections')
  },

  tram: {
    titre: 'Le tramway', resume: 'Je laisse passer le tramway, d’où qu’il vienne : il ne peut ni m’éviter ni s’arrêter vite.',
    films: { tram: { libre: 1, nom: 'Un tram arrive', scene: { r: 'x', tramv: 1, v: [['tram', 'vert', 'W', 'T']] }, etapes: [
      { t: 'Je vois des rails', x: 'Je cherche un tram des deux côtés, même sans feu ni panneau.', cam: 'pov', de: { W: 30 }, va: { S: 15 } },
      { t: 'Il vient de ma gauche', x: 'Avec une voiture, ce serait à elle d’attendre. Avec un tram, c’est l’inverse : c’est toujours moi qui cède.', cam: 'drone', va: { S: 'ligne', W: 22 }, dit: { S: 'stop:J’attends', W: 'Tram' } },
      { t: 'Il passe', x: 'J’attends avant les rails, jamais dessus.', cam: 'drone', trace: ['W'], va: { W: 'passe' }, ms: { W: 4600 }, dit: { S: 'stop:J’attends', W: 'va:1' } },
      { t: 'Je regarde s’il y en a un autre', x: 'Un tram peut en cacher un second, dans l’autre sens. Rien ? Je passe.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
    ] },
      derriere: { nom: 'Un tram me suit', scene: { r: 'r', env: 'ville', rails: 1, pk: 1, nu: 1, face: 0, dev: 0, v: [['tram', 'vert', 1, -52], ['voiture', 'rouge', 1, 78, { stop: 1 }]] }, etapes: [
        { t: 'Je roule sur les rails', x: 'C’est permis ici. Un tram arrive derrière moi.', cam: { p: [8.5, 8, -13], v: [-.5, .6, 12], f: 50 }, va: { moi: [[1.75, 8]], 0: [[1.75, -30]] }, dit: { 0: 'Tram' } },
        { t: 'Il ne peut pas m’éviter', x: 'Il est guidé par ses rails. Et il lui faut bien plus de mètres que moi pour s’arrêter.', cam: { p: [8.5, 8, -13], v: [-.5, .6, 12], f: 50 }, va: { moi: [[1.75, 18]], 0: [[1.75, -16]] }, dit: { moi: 'stop:Je ne freine pas d’un coup' } },
        { t: 'Je ne m’arrête jamais dessus', x: 'Ça bouche devant ? Je me range à droite, hors des rails, et je le laisse passer.', cam: 'drone', trace: ['moi'], va: { moi: [[2.6, 26], [4.6, 33], [4.6, 37]] }, dit: { moi: 'va:Je dégage' } },
        { t: 'Il passe', x: 'Puis je repars, clignotant et coup d’œil derrière.', cam: 'drone', va: { 0: [[1.75, 56]] }, ms: { 0: 4200 }, dit: { moi: 'stop:J’attends', 0: 'va:1' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Rails au sol : je cède, je ne m’arrête jamais dessus.'],
    pieges: [['Pourquoi lui', 'Il pèse plusieurs dizaines de tonnes et glisse sur des rails. Il lui faut bien plus de distance qu’une voiture pour s’arrêter.'], ['L’exception', 'Le tram respecte lui aussi les feux et les panneaux qui lui sont destinés.']],
    panneaux: [['A9b', 'Traversée de voies de tramway.']], sanction: 'Ne pas céder le passage à un tram coûte 135 € et 4 points.', source: source('article R422-3', 'points')
  },

  pente: {
    titre: 'Se croiser dans une pente étroite', resume: 'Sur une route raide et étroite, celui qui descend s’arrête le premier.',
    films: { pente: { nom: 'Je descends', scene: { r: 'r', env: 'mont', axe: 'n', cote: -1, v: [rouge(-1, 46)] }, etapes: [
      { t: 'La route est étroite', x: 'Je descends. Une voiture monte vers moi. Il n’y a pas la place pour passer à deux sans ralentir.', cam: 'pov', va: { moi: [[1.75, 6]], 0: [[-1.75, 34]] }, allure: { moi: 'sort' } },
      { t: 'Je m’arrête le premier', x: 'Repartir en montée est difficile. En descente, c’est facile : c’est donc à moi de m’arrêter, bien à droite.', cam: 'drone', va: { moi: [[2.1, 12]], 0: [[-1.75, 24]] }, dit: { moi: 'stop:Je m’arrête', 0: 'Elle monte' } },
      { t: 'Elle passe', x: 'Elle garde son élan.', cam: 'drone', va: { 0: [[-1.9, -14]] }, ms: { 0: 3400 }, dit: { moi: 'stop:J’attends', 0: 'va:1' } },
      { t: 'Je repars', x: 'Je lâche le frein, la pente fait le reste.', cam: 'drone', va: { moi: [[1.75, 34]] }, dit: { moi: 'va:2' } }
    ] },
      camion: { nom: 'Face à un camion', scene: { r: 'r', env: 'mont', axe: 'n', cote: 1, face: 0, v: [['camion', 'bleu', -1, 44, { disque: 0, lat: -1.2 }]] }, etapes: [
        { t: 'Impossible de se croiser', x: 'La route est trop étroite. L’un de nous deux doit reculer.', cam: 'pov', va: { moi: [[1.75, 14]], 0: [[-.9, 32]] }, dit: { 0: 'Camion' } },
        { t: 'C’est moi, la voiture', x: 'Je suis plus légère et plus courte. La règle : voiture avant camion, camion avant autocar, et un véhicule seul avant celui qui tire une remorque.', cam: 'drone', dit: { moi: 'stop:À moi de reculer', 0: 'va:1' } },
        { t: 'Je recule lentement', x: 'Jusqu’à un endroit plus large. Je me retourne pour bien voir le bord.', cam: 'drone', trace: ['moi'], recule: ['moi'], va: { moi: [[2.2, 9], [3.2, 2], [3.3, 0]] }, ms: { moi: 3600 } },
        { t: 'Il passe', x: 'Entre deux voitures, c’est en général celle qui descend qui recule.', cam: 'drone', va: { 0: [[-1.3, 14], [-1.5, -12]] }, ms: { 0: 4000 }, dit: { moi: 'stop:J’attends', 0: 'va:1' } }
      ] }
    },
    astuce: ['Pour m’en souvenir', 'Celui qui monte garde son élan.'],
    pieges: [['Si on ne peut vraiment pas se croiser', 'L’un des deux recule. Entre deux voitures, c’est en principe celle qui descend, sauf si c’est nettement plus facile pour l’autre, par exemple avec un élargissement juste derrière lui.'], ['Avec un gros véhicule', 'Le véhicule seul recule devant celui qui a une remorque. La voiture recule devant le camion, et le camion devant le car.']],
    source: source('article R414-3')
  },

  degager: {
    titre: 'Ne pas bloquer le croisement', resume: 'Même au vert, je n’entre dans un croisement que si je suis sûr de pouvoir en sortir.',
    films: { plein: { nom: 'C’est bouché en face', scene: { r: 'x', fx: { S: 'vert', E: 'rouge', W: 'rouge' }, lg: { S: 'feu', E: 'feu' }, dr: [5, 20.5, 22.5, .4, 0], v: [['voiture', 'gris', 'P', 1.75, -10.6, { stop: 1 }], ['voiture', 'jaune', 'P', 1.75, -16, { stop: 1 }], rouge('E')] }, etapes: [
      { t: 'Mon feu est vert', x: 'Mais de l’autre côté, la file est arrêtée. Il n’y a pas de place pour moi.', cam: 'pov', va: { S: 14.5 } },
      { t: 'Si j’avance, je reste coincé au milieu', x: 'Quand le feu passera au vert pour la rouge, je lui barrerai la route.', cam: 'drone', trace: ['S', 'E'], croise: ['S', 'E'], va: { S: 'ligne', E: 'ligne' }, dit: { S: 'Moi' } },
      { t: 'J’attends derrière la ligne', x: 'J’avance seulement quand une place se libère de l’autre côté, même si on klaxonne derrière.', cam: 'drone', dit: { S: 'stop:J’attends' } }
    ] } },
    astuce: ['Pour m’en souvenir', 'Pas de place de l’autre côté, pas d’entrée.'],
    pieges: [['L’erreur classique', 'Suivre la voiture de devant en regardant seulement le feu. Je regarde la place, pas seulement la couleur.'], ['Ça vaut aussi pour', 'Un passage à niveau, un passage pour piétons, un giratoire.']],
    source: source('article R415-2', 'intersections')
  }
};
