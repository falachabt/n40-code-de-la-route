// Piétons, vélos, trottinettes, motos, camions, bus, secours. R110-2, R412-6 à R412-11-3, R412-34 à R412-43-3, R414-4, R414-9, R415-3 à R415-12, R416-1, R431-1 à R431-9.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, auto as voit, C } from '../dessins.js';
const camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, A = { r: 'r', env: 'auto', dev: 0, face: 0 }, zebre = { ...ville, zb: 26, sg: [['C20a', 25]] };
const tr1 = { trace: ['moi'] }, R = 0xd5202a, V = 0x1c9a50, B = 0x3f7fe0;
const stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } }), dit = (o, plus) => ({ dit: o, ...plus }), feu = o => ({ r: 'x', fx: { S: 'vert' }, lg: { S: 'feu' }, ...o });
const haut = { p: [-4.4, 4.6, -1], v: [2.6, .5, -11], f: 46 };
const double = (a, b, l = -1.75) => [[1.2, a + 4], [l, a + 12], [l, b - 12], [1.2, b - 4], [1.75, b], [1.75, b + 4]];
const yeux = { nom: 'Un enfant ne voit pas par-dessus une voiture', svg: svg(320, 180, re(0, 150, 320, 10, '#5b616b') + `<g transform="translate(110 96)">${voit(0, 0, 1.06)}</g>` + `<g transform="translate(276 78)">${C.debout(0, 0, .9)}</g><g transform="translate(66 112)">${C.debout(0, 0, .48, C.B)}</g>` + tr('M262 78H40', C.V, 4, 'stroke-dasharray="8 7"') + tr('M74 112h30', C.R, 4) + t(66, 172, 'Enfant', { s: 14 }) + t(276, 172, 'Adulte', { s: 14 }) + t(160, 34, 'L’adulte voit par-dessus, pas l’enfant', { s: 15 })) };
const main = { nom: 'J’ouvre avec la main la plus éloignée', svg: svg(320, 170, re(20, 20, 118, 130, C.B, 22) + re(34, 52, 90, 40, '#dce8f5', 8) + ro(58, 108, 15, C.N) + tr('M66 120C84 134 44 146 22 104', C.V, 7) + tr('M22 94v26', C.N, 8) + t(80, 14, 'Voiture vue d’en haut', { s: 13, w: 600 }) + tr('M50 98C20 70 6 60 0 40', C.V, 3, 'stroke-dasharray="6 6"') + t(230, 60, 'Conducteur :', { s: 16 }) + t(230, 84, 'main droite', { s: 18, f: C.V }) + t(230, 116, 'Passager à droite :', { s: 16 }) + t(230, 140, 'main gauche', { s: 18, f: C.V })) };
const equip = L => ({ nom: L.join(', '), svg: svg(320, 170, L.map((l, i) => re(24, 14 + i * 38, 272, 30, C.V, 8) + t(44, 35 + i * 38, l, { s: 16, a: 'start', f: '#fff' })).join('')) });
const zones = { nom: 'Les quatre zones où le conducteur du camion ne me voit pas', svg: svg(340, 180, pl('M214 66h70v48h-70z', C.R, 'opacity=".28"') + pl('M20 66h50v48H20z', C.R, 'opacity=".28"') + pl('M74 62L206 62L150 14H60z', C.R, 'opacity=".28"') + pl('M74 118L210 118L230 172H40z', C.R, 'opacity=".28"') + re(74, 66, 92, 48, C.V, 4) + re(170, 68, 38, 44, C.N, 8) + re(192, 72, 10, 36, '#dce8f5', 3) + tr('M296 90h30M314 80l12 10-12 10', C.N, 5) + t(248, 96, 'Devant', { s: 13 }) + t(45, 96, 'Derrière', { s: 12 }) + t(130, 44, 'À gauche', { s: 13 }) + t(136, 150, 'À droite : la plus grande', { s: 13 })) };
export default {
  /* ---- Piétons ---- */
  pieton: {
    titre: 'Laisser passer les piétons', resume: 'Un piéton engagé, ou qui montre qu’il veut traverser : je m’arrête. Ne pas le faire coûte 135 € et 6 points.',
    films: {
      engage: film('Il traverse', { ...zebre, o: [['pieton', 'orange', 4.6, -27.5, 90]] }, [
        ['Le panneau me prévient', 'Un passage piéton arrive. Je lève déjà le pied.', 'p', 6], ['Il a posé le pied sur la route', 'Il passe, quel que soit son côté.', 'c', { moi: [[1.75, 18]], o0: [[2, -27.5]] }, { dit: { moi: 'stop:Je m’arrête', o0: 'va:1' } }], ['Je le laisse finir', 'Je m’arrête **avant** les bandes, sans avancer par petits coups : ça lui fait peur.', 'c', { o0: [[-4.6, -27.5]] }, { dit: { moi: 'stop:J’attends', o0: 'va:1' } }], ['Je repars', 'Quand il est arrivé de l’autre côté, et que personne d’autre ne vient.', 'c', 40, va('2')]
      ]),
      attend: film('Il attend au bord', { ...zebre, o: [['pieton', 'orange', 4.5, -27.5, 90, { arret: 1 }]] }, [
        ['Il n’a pas encore commencé', 'Mais il regarde la route, tout près des bandes.', 'p', 10], ['Je m’arrête quand même', 'La loi protège aussi celui qui **montre** qu’il veut traverser : il s’approche, il me regarde, il tend la main.', 'c', 18, stop('Je m’arrête')], ['Il y va', 'Je lui laisse le temps de comprendre que je l’ai vu.', 'c', { o0: [[-4.6, -27.5]] }, dit({ o0: 'va:1' })]
      ]),
      cache: film('Une voiture arrêtée le cache', { ...ville, nl: 2, el: 2, zb: 28, sg: [['C20a', 27.4]], v: [['voiture', 'orange', 1, 22.6, { stop: 1 }]], o: [['pieton', 'violet', 3.4, -28.4, 90]] }, [
        ['Elle est arrêtée devant le passage', 'Je pourrais la doubler. Pourquoi s’est-elle arrêtée ?', 'p', 8], ['Quelqu’un est devant elle', 'Je ne le vois pas, et il ne me voit pas.', 'c', { moi: [[-1.75, 14]] }, dit({ o0: 'Caché' })], ['Je m’arrête aussi', 'On ne dépasse jamais une voiture arrêtée devant un passage piéton.', 'c', { moi: [[-1.75, 20]], o0: [[-5.5, -28.4]] }, dit({ moi: 'stop:J’attends', o0: 'va:1' })]
      ]),
      hors: film('Loin d’un passage', { ...ville, o: [['pieton', 'orange', 4.6, -30, 90]] }, [
        ['Pas de bandes blanches', 'Un piéton a le droit de traverser là s’il n’y a pas de passage à moins de **50 mètres**.', 'p', 6], ['Il traverse quand même', 'Qu’il ait raison ou tort, je le protège.', 'c', { moi: [[1.75, 18]], o0: [[-4.6, -30]] }, dit({ moi: 'stop:Je m’arrête', o0: 'va:1' })]
      ]),
      aveugle: film('Une canne blanche', { ...zebre, o: [['pieton', 0x35527a, 4.6, -27.5, 90, { canne: 1, robe: false, sac: false }]] }, [
        ['Cette personne ne me voit pas', 'Ou très mal. La canne blanche le dit à tout le monde.', 'p', 10], ['Je m’arrête, moteur allumé, sans klaxon', 'Un geste de la main ne sert à rien. Un coup de klaxon l’effraie. Elle écoute ma voiture pour savoir si elle peut passer.', 'c', 17, stop('Je m’arrête')], ['Elle traverse à son rythme', 'Je ne bouge pas avant qu’elle soit sur le trottoir d’en face.', 'c', { o0: [[-4.6, -27.5]] }, { ms: { o0: 6500 }, dit: { o0: 'va:1' } }]
      ]),
      telephone: film('Il regarde son téléphone', { ...ville, o: [['pieton', 'orange', 4.4, -26, 180, { tel: 1 }]] }, [
        ['Il marche les yeux baissés', 'Il n’a pas levé la tête une seule fois.', 'p', 8], ['Il descend sans regarder', 'Je l’avais prévu : je roulais déjà doucement.', 'c', { moi: [[1.75, 16]], o0: [[3, -27.5], [0, -28.5], [-4.6, -29]] }, stop('Je freine')]
      ]),
      cote: film('Au bord d’une route de campagne', { ...camp, v: [['pieton', 'noir', -1, 40, { lat: 2.9 }]] }, [
        ['Il marche vers moi', 'Un piéton seul marche du côté **gauche** de la route. Pour lui, c’est le mien : il me voit arriver.', 'p', { moi: [[1.75, 8]], 0: [[2.9, 30]] }], ['De l’autre côté, il me tournerait le dos', 'Il ne verrait pas la voiture qui passe près de lui.', 'c', { moi: [[1.75, 14]], 0: [[2.9, 27]] }, dit({ 0: 'Il me voit' })], ['Je lui laisse 1,50 mètre', 'Je ralentis et je m’écarte. S’il n’y a pas la place, j’attends que la voie d’en face soit libre.', 'c', { moi: [[.4, 20], [-.6, 25], [-.6, 32], [1.4, 40]], 0: [[2.9, 22]] }, tr1]
      ])
    },
    astuce: ['Pour m’en souvenir', 'S’il hésite, je m’arrête. S’il court, je m’arrête. S’il ne me voit pas, je m’arrête.'], pieges: [['L’erreur classique', 'Attendre qu’il soit engagé. S’il montre qu’il veut traverser, c’est déjà à lui.']], sanction: 'Refuser le passage à un piéton : 135 € et 6 points.', source: source('articles R412-37 et R415-11', 'points')
  },
  enfant: {
    titre: 'Les enfants', resume: 'Un enfant est petit, rapide et imprévisible. Je ralentis avant de le voir, pas après.',
    films: {
      ballon: film('Un ballon roule sur la route', { ...ville, pk: 1, pi: 'g', v: [['voiture', 'gris', 0, 22], ['voiture', 'noir', 0, 35]], o: [['boule', 'rouge', 5, -29, 0], ['pieton', 'bleu', 6.4, -29.4, 90, { enfant: 1 }]] }, [
        ['Des voitures garées à droite', 'Elles me cachent le trottoir.', 'p', 6], ['Un ballon passe devant moi', 'Je ne regarde pas le ballon. Je pense à celui qui court derrière.', 'p', { moi: [[1.75, 12]], o0: [[1, -29]] }], ['Je freine tout de suite', 'Je n’attends pas de voir l’enfant.', 'c', { moi: [[1.75, 20]], o0: [[-1.4, -29]] }, stop('Je freine')], ['Il arrive', 'Il ne regarde que son ballon.', 'c', { o1: [[2.4, -29.4], [-.8, -29.2]] }, dit({ moi: 'stop:Arrêté', o1: 'Enfant' })]
      ]),
      ecole: film('Devant une école', { ...ville, zb: 30, sg: [['A13a', 10]], pi: 'g', o: [['pieton', 'rouge', 4.6, -28, 100, { enfant: 1, sac: true }], ['pieton', 'jaune', 5.2, -30, 40, { enfant: 1, sac: true }], ['pieton', 'vert', 5.9, -29, 200, { enfant: 1, sac: true }], ['pieton', 'violet', 6.3, -31, 120, { arret: 1 }]] }, [
        ['Le panneau annonce une école', 'C’est l’heure de la sortie.', 'p', 5], ['Je ralentis bien au-dessous de 30', 'Je pose le pied sur le frein, sans appuyer.', 'c', 18, dit({ moi: 'Pied sur le frein' })], ['L’un d’eux part d’un coup', 'Il a vu son père de l’autre côté. Je peux m’arrêter, parce que j’étais lent.', 'c', { o0: [[1, -30.5], [-4.6, -30.5]] }, dit({ moi: 'stop:Je m’arrête', o0: 'va:1' })]
      ]),
      monde: images('Comment un enfant voit la rue', [
        ['Il ne voit pas par-dessus', 'Une voiture garée est un mur pour lui. Et moi, je ne le vois pas non plus.', yeux], ['Il voit mal sur les côtés', 'Son champ de vision est plus étroit que le mien. Il ne me remarque pas.', C.champ(50, 70)], ['Il juge mal ma vitesse', 'Une petite voiture lui paraît loin, une grosse lui paraît proche. Et il croit que, s’il me voit, **je le vois**.', yeux]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Un ballon, un enfant. Un enfant, un deuxième.'], source: source('article R413-17', 'guide')
  },
  bus: {
    titre: 'Bus, cars et leurs passagers', resume: 'En ville, le bus qui met son clignotant part en premier. Et derrière un bus arrêté, quelqu’un peut traverser.',
    films: {
      ville: film('En ville : il part', { ...ville, pk: 1, abri: 24, v: [['bus', 'blanc', 0, 26, { cl: 'G' }]], sg: [['C6', 17]] }, [
        ['Il est à son arrêt, clignotant à gauche', 'Il demande à repartir.', 'p', 6], ['Je ralentis, au besoin je m’arrête', 'En agglomération, je **dois** le laisser sortir de son arrêt.', 'c', 13, dit({ moi: 'stop:J’attends', 0: 'va:1' })], ['Il part, je le suis', 'Un bus transporte autant de monde que cinquante voitures.', 'c', { moi: [[1.75, 22]], 0: [[3, 38], [1.75, 48], [1.75, 58]] }, dit({ 0: 'va:1', moi: 'va:2' })]
      ]),
      route: film('Sur une route : il attend', { ...camp, v: [['bus', 'blanc', 0, 32, { cl: 'G', lat: 5 }]], sg: [['C6', 22]] }, [
        ['Le même clignotant, mais hors de la ville', 'Je roule à 80, il part de zéro.', 'p', 6], ['Ici, c’est lui qui cède', 'La priorité du bus n’existe qu’en agglomération.', 'c', 16, dit({ moi: 'va:1', 0: 'Il attend' })], ['Je reste prudent', 'S’il démarre quand même, je le laisse. Personne ne gagne contre un bus.', 'c', 58, dit({ moi: 'va:1' })]
      ]),
      descendre: film('Des passagers descendent', { ...ville, pk: 1, abri: 24, v: [['bus', 'blanc', 0, 26, { cl: 'W' }]], o: [['pieton', 'orange', 6.4, -33.5, 90]] }, [
        ['Le bus me cache la rue', 'Je ne vois pas ce qu’il y a devant lui.', 'p', 8], ['Je passe lentement, à distance', 'Au pas, le pied sur le frein.', 'c', [[.4, 14], [.2, 18]], dit({ moi: 'Au pas' })], ['Quelqu’un sort de devant le bus', 'Il court vers le trottoir d’en face. Il ne m’a pas vu.', 'c', { moi: [[.2, 24]], o0: [[2, -33.8], [-4.8, -33.8]] }, dit({ moi: 'stop:Je m’arrête', o0: 'va:1' })]
      ])
    },
    astuce: ['Pour m’en souvenir', 'En ville, le bus passe. À la campagne, le bus attend.'], source: source('article R412-11')
  },
  /* ---- Vélos et trottinettes ---- */
  velo: {
    titre: 'Partager la route avec les vélos', resume: 'Un cycliste peut bouger d’un coup : un trou, une portière, le vent. Je lui laisse 1 mètre en ville, 1,50 mètre ailleurs.',
    films: {
      deux: film('Deux de front', { ...camp, v: [['velo', 'vert', 1, 26, { lat: 2.8 }], ['velo', 'rouge', 1, 26.4, { lat: 1.4 }]] }, [
        ['Ils roulent côte à côte', 'De jour, ils en ont le droit.', 'p', { moi: [[1.75, 8]], 0: [[2.8, 32]], 1: [[1.4, 32.4]] }], ['J’arrive pour doubler', 'Ils se remettent l’un derrière l’autre. La nuit aussi, ils roulent en file.', 'c', { moi: [[1.75, 22]], 0: [[2.8, 42]], 1: [[1.6, 38], [2.8, 38]] }], ['Je double en changeant de voie', 'Avec 1,50 mètre d’écart, quand personne n’arrive en face.', 'c', { moi: double(22, 74, -1.4), 0: [[2.8, 52]], 1: [[2.8, 48]] }, tr1]
      ]),
      groupe: film('Un groupe de cyclistes', { ...camp, axe: 'c', v: [['velo', 'vert', 1, 26, { lat: 2.8 }], ['velo', 'rouge', 1, 26.4, { lat: 1.5 }], ['velo', 'jaune', 1, 30, { lat: 2.8 }], ['velo', 'bleu', 1, 30.3, { lat: 1.5 }]] }, [
        ['Ils occupent toute la voie', 'Je les considère comme un véhicule long.', 'p', { moi: [[1.75, 8]], 0: [[2.8, 32]], 1: [[1.5, 32.4]], 2: [[2.8, 36]], 3: [[1.5, 36.3]] }], ['Je ne vois pas assez loin', 'Je reste derrière, à bonne distance, sans klaxonner.', 'c', { moi: [[1.75, 20]], 0: [[2.8, 40]], 1: [[1.5, 40.4]], 2: [[2.8, 44]], 3: [[1.5, 44.3]] }, stop('Je patiente')], ['Je double tout le groupe d’un coup', 'Je ne me glisse pas au milieu. S’il n’y a pas la place, j’attends encore.', 'c', { moi: double(20, 84, -1.6), 0: [[2.8, 54]], 1: [[1.5, 54.4]], 2: [[2.8, 58]], 3: [[1.5, 58.3]] }, tr1]
      ]),
      bras: film('Il tend le bras gauche', { ...ville, v: [['velo', 'vert', 1, 24, { lat: 2.2, bras: 'G' }]] }, [
        ['C’est son clignotant', 'Bras gauche : il va à gauche. Bras droit : à droite.', 'p', { moi: [[1.75, 8]], 0: [[2.2, 24]] }], ['Je ne le double pas', 'Il va traverser devant moi.', 'c', { moi: [[1.75, 16]], 0: [[2, 30]] }, stop('Je reste derrière')], ['Il se place au milieu, puis tourne', 'Je lui laisse tout l’espace.', 'c', { moi: [[1.75, 22]], 0: [[1, 34], [.2, 40], [-.4, 44]] }, dit({ 0: 'va:1' })]
      ]),
      milieu: film('Il roule au milieu de la voie', { ...ville, pk: 1, v: [['velo', 'vert', 1, 22, { lat: 1.5 }], ['voiture', 'gris', 0, 30], ['voiture', 'noir', 0, 36], ['voiture', 'blanc', 0, 42]] }, [
        ['Il ne serre pas à droite', 'Est-ce qu’il me bloque exprès ?', 'p', { moi: [[1.75, 8]], 0: [[1.5, 24]] }], ['Non : il évite les portières', 'Une portière qui s’ouvre le jetterait par terre. Sur les rues à 50 ou moins, il a le droit de s’écarter.', 'c', { moi: [[1.75, 14]], 0: [[1.5, 32]] }, { sol: [[2.6, 3.8, 24, 46, R, 'Portières']] }], ['J’attends la place de doubler', 'Avec 1 mètre d’écart, ou je reste derrière.', 'c', { moi: [[1.75, 24]], 0: [[1.5, 42]] }, stop('Je patiente')]
      ]),
      portiere: film('J’ouvre ma portière', { ...ville, pk: 1, sansmoi: 1, v: [['voiture', 'bleu', 0, 14, { porte: 1 }], ['voiture', 'noir', 0, 21], ['velo', 'vert', 1, -14, { lat: 1.4 }]] }, [
        ['Un vélo arrive derrière', 'Garé, je ne pense qu’à sortir.', haut, { 2: [[1.4, 4]] }, dit({ 2: 'Vélo' })], ['La portière lui coupe la route', 'Il ne peut plus freiner. C’est moi le responsable.', haut, { 2: [[1.4, 7]] }, dit({ 2: 'stop:Choc' })], ['J’ouvre avec l’autre main', 'La plus éloignée de la portière. Mon corps tourne, et je regarde derrière sans y penser.', haut, undefined, { img: main }]
      ]),
      droite: film('Je tourne à droite', { r: 'x', cg: 'D', mvS: 'D', v: [['velo', 'vert', 'P', 3.1, 26]] }, [
        ['Je ralentis pour tourner', 'Je mets mon clignotant à droite.', 'c', 16], ['Un vélo remonte sur ma droite', 'Il va tout droit. Il est dans mon angle mort.', 'retroD', undefined], ['Il passe d’abord', 'Je regarde le rétroviseur droit **et** par-dessus mon épaule, puis je tourne.', 'c', { v0: [[3.1, 8], [3.1, -14]] }, { dit: { S: 'stop:J’attends', v0: 'va:1' } }], ['Je tourne', 'La voie est libre.', 'c', 'passe', { dit: { S: 'va:2' } }]
      ]),
      bande: film('La bande cyclable', { ...ville, bc: 'v', v: [['velo', 'vert', 'C', 20]] }, [
        ['Une bande avec un vélo au sol', 'Elle est réservée aux cyclistes.', 'p', { moi: [[1.75, 6]], 0: [[4.4, 28]] }], ['Je n’y roule pas, je ne m’y arrête pas', 'Même deux minutes : le cycliste devrait aller au milieu des voitures.', 'c', { moi: [[1.75, 16]], 0: [[4.4, 36]] }, stop('Interdit')], ['Je peux la traverser', 'Pour tourner ou entrer dans un parking, en laissant passer les vélos.', 'c', { moi: [[1.75, 30]], 0: [[4.4, 52]] }]
      ]),
      casque: images('Le casque à vélo', [['Moins de 12 ans : obligatoire', 'Pour l’enfant qui pédale et pour celui qui est sur le siège arrière.', equip(['Moins de 12 ans : obligatoire'])], ['Ensuite : très conseillé', 'Il protège la tête, la partie la plus touchée dans une chute.', equip(['Moins de 12 ans : obligatoire', 'Après : conseillé'])], ['C’est l’adulte qui paie', 'Transporter ou accompagner un enfant sans casque coûte 135 €.', equip(['Moins de 12 ans : obligatoire', 'Après : conseillé', 'Sinon : 135 € pour l’adulte'])]]),
      gilet: film('La nuit, le gilet', { ...camp, w: 'nuit', vie: 0, v: [['velo', 'vert', 1, 34, { lat: 2.8, gilet: 1 }]] }, [
        ['Un point brillant devant', 'Son gilet renvoie la lumière de mes phares.', 'p', { moi: [[1.75, 6]], 0: [[2.8, 34]] }], ['Je le vois à plus de 150 mètres', 'Sans gilet, je le verrais à 30 mètres. Le gilet est obligatoire pour lui la nuit, hors agglomération.', 'p', { moi: [[1.75, 16]], 0: [[2.8, 34]] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Ville, 1 mètre. Campagne, 1 mètre 50. Si je n’ai pas la place, j’attends.'], source: source('articles R412-7, R412-9, R414-4, R417-7, R431-1-3 et R431-7', 'guide')
  },
  trottinette: {
    titre: 'Les trottinettes électriques', resume: '14 ans minimum, une seule personne, 25 km/h au plus, et jamais sur le trottoir sauf autorisation du maire.',
    films: {
      regles: images('Qui et comment', [['À partir de 14 ans', 'Depuis septembre 2023. Avant, c’est interdit.', equip(['14 ans minimum'])], ['Une seule personne', 'À deux, l’amende est de 135 €.', equip(['14 ans minimum', 'Une seule personne'])], ['25 km/h au maximum', 'L’engin ne doit pas pouvoir aller plus vite.', equip(['14 ans minimum', 'Une seule personne', '25 km/h au plus'])], ['Pas d’écouteurs, et une assurance', 'Comme pour une voiture, il faut être assuré pour les dégâts causés aux autres.', equip(['14 ans minimum', 'Une seule personne', '25 km/h au plus', 'Assurance obligatoire'])]]),
      ou: film('Où elle roule', { ...ville, bc: 'v', v: [['trottinette', 'violet', 'C', 18]] }, [
        ['Une bande cyclable à droite', 'Quand il y en a une, elle doit la prendre.', 'p', { moi: [[1.75, 6]], 0: [[4.4, 26]] }], ['Sinon, la rue', 'Si elle est limitée à 50 km/h ou moins. Le trottoir lui est interdit, sauf si le maire l’autorise, au pas.', 'c', { moi: [[1.75, 16]], 0: [[4.4, 36]] }], ['Je la dépasse comme un vélo', '1 mètre d’écart en ville. Ses petites roues supportent mal les trous.', 'c', { moi: [[1.2, 30], [1.2, 50]], 0: [[4.4, 44]] }, tr1]
      ])
    },
    astuce: ['Pour m’en souvenir', '14 ans, 25 km/h, 1 personne.'], pieges: [['Une règle locale', 'À Paris, en petite couronne et dans quelques départements, le casque est obligatoire.']], source: ['Code de la route, articles R311-1 et R412-43-1 à R412-43-3', 'Service-public, trottinette électrique', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F308']
  },
  /* ---- Motos ---- */
  moto: {
    titre: 'Faire attention aux motos', resume: 'Une moto est étroite et rapide : je la vois tard et je juge mal sa vitesse. Je regarde deux fois.',
    films: {
      angle: film('Cachée dans l’angle mort', { ...ville, nl: 2, el: 1, v: [['moto', 'noir', 2, -4]] }, [
        ['Je veux aller à gauche', 'Mon rétroviseur gauche est vide.', 'c', { moi: [[1.75, 8]], 0: [[-1.75, 6]] }], ['Pourtant, elle est là', 'Juste à côté de moi : trop près pour le rétroviseur, trop en arrière pour mes yeux. C’est l’**angle mort**.', 'c', { moi: [[1.75, 18]], 0: [[-1.75, 16.6]] }, { sol: [[-3.4, -.2, 13, 18.6, R, 'Angle mort']], dit: { 0: 'Moto' } }], ['Je tourne la tête', 'Un coup d’œil par-dessus l’épaule, puis je décide.', 'c', { moi: [[1.75, 26]], 0: [[-1.75, 44]] }, dit({ moi: 'Je la laisse passer' })]
      ]),
      files: film('Entre les files', { ...A, el: 2, v: [['voiture', 'rouge', 2, 26, { stop: 1 }], ['voiture', 'blanc', 3, 14, { stop: 1 }], ['voiture', 'noir', 3, 24, { stop: 1 }], ['voiture', 'gris', 1, 18, { stop: 1 }], ['moto', 'noir', 2, -20, { lat: -3.5, casque: 0xffc400 }]] }, [
        ['Un bouchon sur l’autoroute', 'Je veux passer sur la voie de gauche.', 'p', { moi: [[-1.75, 15]] }], ['Une moto remonte entre les files', 'C’est autorisé partout en France depuis janvier 2025, sur les autoroutes et les routes à chaussées séparées.', 'd', { 4: [[-3.5, 4]] }, dit({ 4: 'Moto' })], ['50 km/h au plus', 'Et 30 km/h si une des files est arrêtée.', 'd', { 4: [[-3.5, 18]] }, dit({ 4: '30 ou 50 au plus' })], ['Je la laisse passer', 'Clignotant, rétroviseur, angle mort. Puis seulement je change de voie.', 'd', { 4: [[-3.5, 50]] }, stop('J’attends')]
      ]),
      equipement: images('L’équipement du motard', [['Un casque homologué, attaché', 'Sans casque, ou mal attaché : 135 € et 3 points.', equip(['Casque attaché'])], ['Des gants homologués', 'Pour le conducteur et le passager. Sans gants : 68 € et 1 point.', equip(['Casque attaché', 'Gants homologués'])], ['Le reste est conseillé', 'Blouson, pantalon et chaussures montantes. Sur la route, sa peau est sa carrosserie.', equip(['Casque attaché', 'Gants homologués', 'Blouson et bottes : conseillés'])]]),
      pluie: film('Sous la pluie', { ...camp, w: 'pluie', v: [['moto', 'noir', 1, 26, { lat: 2 }]] }, [
        ['Elle n’a que deux roues', 'Si l’une glisse, elle tombe.', 'p', { moi: [[1.75, 6]], 0: [[2, 32]] }], ['Elle évite les lignes blanches', 'La peinture et les plaques d’égout sont glissantes comme du savon.', 'c', { moi: [[1.75, 16]], 0: [[1.4, 40], [2.2, 46]] }, dit({ 0: 'Moins stable' })], ['Je double mes distances', 'Si elle tombe, je dois pouvoir m’arrêter avant elle.', 'c', { moi: [[1.75, 26]], 0: [[2, 72]] }, { sol: [[.2, 3.3, 29, 68, V, 'De la place']] }]
      ]),
      nuit: film('Un seul phare derrière moi', { ...camp, w: 'nuit', vie: 0, v: [['moto', 'noir', 1, -22]] }, [
        ['Un point blanc dans le rétroviseur', 'Moto proche, ou voiture lointaine avec un phare en panne ?', 'retro', { moi: [[1.75, 8]], 0: [[1.75, -10]] }], ['Avec deux phares, je compare', 'L’écart entre eux me dit la distance. Avec un seul, je n’ai rien pour juger.', 'retro', { moi: [[1.75, 22]], 0: [[1.75, 12]] }], ['Je la suppose proche et rapide', 'Je n’entreprends rien avant qu’elle soit passée.', 'c', { moi: [[1.75, 34]], 0: [[1, 32], [-1.6, 42], [-1.4, 60]] }]
      ]),
      zigzag: film('Elle zigzague', { ...camp, axe: 'c', v: [['moto', 'noir', 1, 24, { lat: 2.4 }]], o: [['boule', 'gris', 2.7, -42, 0], ['boule', 'gris', 2.4, -43, 0]] }, [
        ['Elle change de place dans sa voie', 'Ce n’est pas un jeu.', 'p', { moi: [[1.75, 8]], 0: [[2.4, 32]] }], ['Elle évite un piège', 'Gravillons, trou, huile, plaque : ce qui ne me gêne pas peut la faire tomber.', 'c', { moi: [[1.75, 18]], 0: [[1.2, 40], [.9, 46], [2.2, 54]] }, dit({ 0: 'Elle évite' })], ['Je lui laisse toute sa voie', 'Même si elle n’en occupe qu’un bout.', 'c', { moi: [[1.75, 28]], 0: [[2, 66]] }, { sol: [[.2, 3.3, 34, 66, V, 'Sa voie']] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je regarde à gauche, à droite, puis encore à gauche. La moto arrive au deuxième coup d’œil.'], source: source('articles R412-10, R412-11-3, R431-1 et R431-1-2', 'guide')
  },
  /* ---- Camions, engins ---- */
  camion: {
    titre: 'Les angles morts des camions', resume: 'Si je ne vois pas les rétroviseurs du camion, son conducteur ne me voit pas.',
    films: {
      derriere: film('Collé derrière', { ...camp, v: [['camion', 'gris', 1, 14]] }, [
        ['Je ne vois plus la route', 'Le camion me cache tout : feux, piétons, virage.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 20]] }], ['Et lui ne me voit pas', 'Je suis juste derrière sa remorque.', 'c', { moi: [[1.75, 14]], 0: [[1.75, 28]] }, { sol: [[.2, 3.3, 10, 21.5, R, 'Invisible']] }], ['Je recule jusqu’à voir ses deux rétroviseurs', 'À ce moment-là, il peut me voir aussi.', 'p', { moi: [[1.75, 22]], 0: [[1.75, 56]] }]
      ]),
      zones: images('Quatre zones aveugles', [['Tout autour de lui', 'Devant la cabine, derrière, à gauche et surtout à droite.', zones], ['Je n’y reste jamais', 'Je le double franchement, ou je reste loin derrière.', zones], ['Un autocollant me le rappelle', '« Angles morts » est obligatoire sur les véhicules de plus de 3,5 tonnes. Il est collé là où je suis en danger.', zones]]),
      tourne: film('Il serre à gauche pour tourner à droite', { r: 'x', sansmoi: 1, v: [['camion', 'vert', 'S2', 'D', 0]].slice(1).concat([['camion', 'vert', 'P', .6, 22, { cl: 'D' }], ['voiture', 'bleu', 'P', 1.75, 34]]) }, [
        ['Il se déporte à gauche', 'Son clignotant est pourtant à **droite**. Il est trop long pour tourner court.', { p: [-7, 15, 38], v: [3, 0, 10], f: 44 }, { v0: [[.4, 14]], v1: [[1.75, 27]] }], ['La place à droite est un piège', 'Si je m’y glisse, sa remorque me coince contre le trottoir.', { p: [-7, 15, 38], v: [3, 0, 10], f: 44 }, undefined, { sol: [[2.1, 3.5, 8, 22, R, 'N’y va pas']] }], ['Je reste derrière lui', 'Il tourne, puis je repars.', { p: [-7, 15, 38], v: [3, 0, 10], f: 44 }, { v0: [[.2, 6], [1.2, .4], [6, -1.9], [15, -1.9], [30, -1.9]] }, dit({ v1: 'stop:J’attends' })]
      ]),
      benne: film('Le camion des poubelles', { ...ville, v: [['camion', 'vert', 1, 30, { cl: 'W', benne: 1, lat: 2.2 }]], o: [['ouvrier', '', 3.0, -22.6, 40], ['ouvrier', '', .2, -23.4, 0, { arret: 1 }]] }, [
        ['Il s’arrête tous les dix mètres', 'Des agents travaillent autour de lui.', 'p', 6], ['Un agent traverse', 'Il porte des bacs et ne regarde pas toujours.', 'c', { moi: [[1.75, 14]], o1: [[-3, -23.4], [-5, -23.4]] }, dit({ moi: 'stop:J’attends' })], ['Je passe au pas, si la voie d’en face est libre', 'Sans toucher une ligne continue. Sinon, je patiente.', 'c', { moi: [[.4, 18], [-1.6, 26], [-1.6, 42], [1.2, 52], [1.75, 56]] }, { ...tr1, ms: { moi: 5200 } }]
      ]),
      tracteur: film('Derrière un tracteur', { ...camp, axe: 'c', v: [['tracteur', 'vert', 1, 28]] }, [
        ['Il roule à 25 km/h', 'Son gyrophare est **orange** : il prévient d’un véhicule lent ou large. Il ne donne aucune priorité.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 32]] }], ['La ligne est continue', 'L’exception pour les vélos ne marche pas pour un tracteur. Je reste derrière.', 'c', { moi: [[1.75, 22]], 0: [[1.75, 44]] }, stop('Je reste')], ['Je garde mes distances', 'Il peut tourner dans un champ sans prévenir, souvent à gauche. J’attends les pointillés.', 'c', { moi: [[1.75, 34]], 0: [[1.75, 62]] }]
      ]),
      probatoire: film('Le « A » rouge', { ...camp, v: [['voiture', 'rouge', 1, 16, { A: 1 }]] }, [
        ['Un disque blanc avec un A rouge', 'Son conducteur a le permis depuis peu. Il a encore des réflexes à apprendre.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 16]] }], ['Il roule moins vite', '80 là où les autres sont à 90, 100 au lieu de 110, 110 au lieu de 130. C’est la loi.', 'c', { moi: [[1.75, 16]], 0: [[1.75, 32]] }], ['Je lui laisse de la place', 'Je ne le colle pas : la pression fait faire des erreurs.', 'c', { moi: [[1.75, 26]], 0: [[1.75, 60]] }, { sol: [[.2, 3.3, 29, 57, V, 'Distance']] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je cherche le visage du conducteur dans son rétroviseur. Pas de visage : il ne me voit pas.'], source: source('articles R313-28, R313-32-1, R412-19 et R413-5', 'guide')
  },
  /* ---- Secours, klaxon, courtoisie ---- */
  secours: {
    titre: 'Laisser passer les secours', resume: 'Sirène et lumières bleues : je leur fais de la place, même si j’ai le feu vert. Sans me mettre en danger.',
    films: {
      vert: film('Mon feu est vert', feu({ v: [['ambulance', 'blanc', 'W', 'T', 30]] }), [
        ['Mon feu est vert', 'Mais j’entends une sirène.', 'p', 20], ['Elle arrive de la gauche', 'Sirène **et** lumières bleues : elle peut passer au rouge et passe avant tout le monde.', 'd', { S: 'ligne', W: 14 }, { dit: { S: 'stop:Je m’arrête', W: 'va:1' } }], ['Je la laisse passer', 'Même au vert.', 'd', { W: 'passe' }, { dit: { S: 'stop:J’attends', W: 'va:1' } }], ['J’attends encore un instant', 'Une deuxième peut suivre. Je regarde, j’écoute, puis je repars.', 'd', 'passe', { dit: { S: 'va:2' } }]
      ], { libre: 1 }),
      derriere: film('Ils arrivent derrière moi', { ...ville, v: [['pompiers', 'rouge', 1, -44]] }, [
        ['Des lumières bleues dans le rétroviseur', 'Je ne pile pas : ils arrivent vite.', 'retro', { moi: [[1.75, 8]], 0: [[1.75, -14]] }], ['Clignotant à droite, je me range', 'Je ralentis et je serre le bord. Je m’arrête s’il le faut.', 'c', { moi: [[2.4, 20], [2.7, 26]], 0: [[1.2, 8], [.2, 13]] }, tr1], ['Ils passent', 'J’attends qu’ils soient loin. Je ne les suis pas pour gagner du temps.', 'c', { 0: [[-1.4, 24], [-1.6, 40], [1.75, 70]] }, dit({ 0: 'va:1' })]
      ]),
      rouge: film('Je suis bloqué au feu rouge', { ...feu({ fx: { S: 'rouge' } }), v: [['pompiers', 'rouge', 'P', -.6, 40]] }, [
        ['Ils sont derrière moi, mon feu est rouge', 'Je leur bloque le passage.', 'retro', 'ligne'], ['J’avance un peu, en serrant à droite', 'Très lentement, juste ce qu’il faut. Je n’entre pas dans le croisement.', 'd', { S: 9.4 }, { dit: { S: 'Un peu' } }], ['Je ne traverse pas', 'Ceux qui ont le vert ne s’attendent pas à me voir. Je facilite, je ne prends pas de risque.', 'd', { v0: [[-1.2, 22], [-1.6, 6], [-.4, -14]] }, { dit: { v0: 'va:1', S: 'stop:Je reste là' } }]
      ]),
      qui: images('Qui est prioritaire', [['Les bleus qui passent d’abord', 'Police, gendarmerie, pompiers, SAMU, quand la sirène **et** la lumière bleue marchent.', equip(['Police et gendarmerie', 'Pompiers', 'SAMU'])], ['Sans sirène, comme tout le monde', 'S’ils roulent normalement, ils respectent les mêmes règles que moi.', equip(['Police et gendarmerie', 'Pompiers', 'SAMU'])], ['Orange, ce n’est pas une priorité', 'Dépanneuse, engin de chantier, tracteur : je me méfie, mais je garde ma priorité.', C.feu(C.O, 1)]])
    },
    astuce: ['Pour m’en souvenir', 'Bleu qui hurle, je m’écarte. Orange qui tourne, je me méfie.'], sanction: 'Ne pas laisser passer un véhicule de secours : 135 € et 4 points.', source: source('articles R311-1, R414-9, R415-12 et R416-2', 'points')
  },
  klaxon: {
    titre: 'Quand klaxonner', resume: 'En ville, seulement si un danger est immédiat. Ailleurs, aussi pour prévenir. La nuit, presque jamais.',
    films: {
      ville: film('En ville', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 24], ['voiture', 'rouge', 0, 30]] }, [
        ['Une voiture sort sans me voir', 'Elle avance, je vais la toucher.', 'p', { moi: [[1.75, 14]], 1: [[3.4, 31]] }], ['Un coup bref', 'C’est un danger immédiat : là, j’ai le droit.', 'c', { 1: [[2.8, 31.6]] }, stop('Coup de klaxon')], ['Pas pour râler', 'Un feu qui passe au vert, un bouchon, un ami sur le trottoir : c’est interdit, et ça coûte 35 €.', 'c', undefined, { img: 'p:B16' }]
      ]),
      route: film('Sur une petite route', { r: 'r', env: 'mont', face: 0, dev: 0, vir: [-40, 30], axe: 'c' }, [
        ['Un virage que je ne vois pas', 'La route est étroite, le rocher cache tout.', 'p', 14], ['Un coup court avant d’entrer', 'Hors agglomération, je peux prévenir ceux qui arrivent.', 'c', 26, dit({ moi: 'Bref' })]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Le klaxon dit « attention », jamais « dépêche-toi ».'], source: source('articles R416-1 à R416-3')
  },
  courtoisie: {
    titre: 'Rester calme et partager', resume: 'Laisser passer coûte trois secondes. S’énerver peut coûter un accident.',
    films: {
      fermeture: film('Un à la fois', { ...ville, nl: 2, el: 1, v: [['voiture', 'rouge', 1, 24, { stop: 1 }], ['voiture', 'gris', 1, 30, { stop: 1 }], ['voiture', 'jaune', 2, 17, { cl: 'D' }]] }, [
        ['La file est arrêtée', 'La jaune voudrait entrer dans ma file.', 'p', { moi: [[1.75, 10]] }], ['Je laisse un espace', 'Une voiture, pas dix : un de sa file, un de la mienne, comme une fermeture éclair.', 'c', { 0: [[1.75, 30]], 1: [[1.75, 36]] }, dit({ 2: 'va:1', moi: 'Je laisse' })], ['Elle entre, et j’avance', 'La file n’a pas ralenti. Personne ne s’est énervé.', 'c', { 2: [[.2, 21], [1.75, 24]], moi: [[1.75, 17]] }]
      ]),
      colle: film('On me colle', { ...camp, v: [['voiture', 'noir', 1, -9]] }, [
        ['Il est à deux mètres de moi', 'J’ai envie de freiner pour lui faire peur.', 'retro', { moi: [[1.75, 8]], 0: [[1.75, 1.5]] }], ['Je laisse plus de place devant', 'Si ça freine devant moi, je pourrai ralentir doucement, et lui aussi.', 'c', { moi: [[1.75, 20]], 0: [[1.75, 13]] }, { sol: [[.2, 3.3, 23, 60, V, 'Ma marge']] }], ['Je l’aide à passer', 'Je garde une allure régulière et je serre un peu à droite dès que c’est possible.', 'c', { moi: [[2.3, 34]], 0: [[.6, 28], [-1.75, 36], [-1.75, 48], [1.75, 64]] }]
      ]),
      colere: film('Je suis en colère', { ...camp, v: [['voiture', 'rouge', 1, 16]] }, [
        ['Il vient de me couper la route', 'Mon cœur bat vite. J’ai envie de le rattraper.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 18]] }], ['Je le laisse partir', 'Plus de distance, moins de colère. Je ne le reverrai jamais.', 'c', { moi: [[1.75, 18]], 0: [[1.75, 62]] }, { sol: [[.2, 3.3, 21, 58, V, 'Je lâche']] }], ['Je respire lentement', 'Si ça ne passe pas, je m’arrête quelques minutes sur un parking.', 'p', { moi: [[1.75, 26]] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je préfère arriver deux minutes plus tard qu’avoir raison à l’hôpital.'], source: source('article R412-6', 'guide')
  }
};
