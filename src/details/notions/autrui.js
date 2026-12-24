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
const fig = (nom, c, h = 170) => ({ nom, svg: svg(320, h, c) }), g = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${c}</g>`, tete = { ...ville, pi: 0 };
const portD = k => fig(k ? 'La portière s’ouvre devant un cycliste' : 'La piste passe entre la voiture et le trottoir', re(0, 0, 100, 170, '#5b616b') + re(100, 0, 60, 170, '#cfe9d8') + re(160, 0, 160, 170, '#e3e6ea') + tr('M130 14v20M130 60v0', C.V, 5) + re(28, 30, 62, 108, C.B, 16) + re(36, 56, 46, 18, '#dce8f5', 4) + re(36, 100, 46, 14, '#dce8f5', 4) + (k ? pl('M88 62l44 30-4 7-42-27z', C.R) : '') + `<g class="det-pousse">${tr('M130 124v32', C.N, 5) + ro(130, 122, 7, C.N) + ro(130, 158, 7, C.N) + ro(130, 140, 10, C.V)}</g>` + tr('M112 118v-16M106 110l6-9 6 9', C.V, 4) + t(238, 60, 'Trottoir', { s: 16 }) + t(238, 98, 'Piste cyclable', { s: 14, f: C.V }) + t(238, 118, 'juste à côté', { s: 14, w: 600 }) + (k ? C.croix(148, 88, .9) : ''));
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
      ]),
      zone: film('Tout l’endroit où il peut être', { ...tete, o: [['pieton', 'orange', 4.4, -26, 180, { tel: 1 }]] }, [
        ['Il marche, les yeux sur l’écran', 'Il est sur le trottoir. Mais où sera-t-il dans trois secondes ?', 'p', 8], ['Sa zone d’incertitude', 'Tout l’endroit où il **peut** aller. Il ne regarde pas, donc elle est grande, et elle déborde sur ma voie.', 'c', 16, { sol: [[-1.2, 5.4, 21, 32, R]], dit: { o0: 'Il peut aller partout là' } }], ['J’y entre au pas, ou pas du tout', 'Je ralentis et je m’écarte. S’il descend, je peux m’arrêter.', 'c', { moi: [[1.3, 19]], o0: [[3, -27], [.4, -28]] }, dit({ moi: 'stop:Je m’arrête', o0: 'Il descend' })]
      ]),
      tourner: { nom: 'Je tourne, il traverse sans passage', scene: { r: 't', no: 'N', cg: 'D', mvS: 'D', o: [['pieton', 'orange', 8.2, 4.6, 0, { n: 4 }]] }, etapes: [
        { t: 'Je tourne à droite', x: 'Pas de feu, pas de passage piéton. Je regarde quand même la rue où je vais.', cam: 'pov', va: { S: 15 } },
        { t: 'Il est déjà sur la chaussée', x: 'Quand je tourne, le piéton engagé passe avant moi, avec ou sans bandes blanches.', cam: 'drone', trace: ['S'], va: { S: 11, o0: [[8.2, .8]] }, dit: { S: 'stop:J’attends', o0: 'va:1' } },
        { t: 'Je le laisse finir', x: 'Sans klaxonner et sans avancer par petits coups. Il pourrait reculer, ou tomber.', cam: 'drone', va: { o0: [[8.2, -5.6]] }, dit: { S: 'stop:J’attends', o0: 'va:1' } },
        { t: 'Je tourne', x: 'Il est sur le trottoir d’en face.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      rollers: images('Rollers, planche, trottinette sans moteur', [
        ['Pour la loi, c’est un piéton', 'Pas de moteur : la personne va sur le trottoir et prend les passages piétons.', C.coches(['Rollers', 'Planche à roulettes', 'Trottinette sans moteur'])], ['À l’allure du pas', 'C’est la règle. Mais il peut aller plus vite que prévu, et ne pas savoir s’arrêter.', 'p:C20a'], ['Au passage, je m’arrête', 'Exactement comme pour quelqu’un à pied. Avec un moteur, c’est autre chose : piste cyclable ou chaussée.', C.croixTexte(['Trottinette électrique', 'Vélo'])]
      ]),
      fauteuil: film('Un fauteuil roulant sur la chaussée', { ...tete, v: [['fauteuil', 'orange', 1, 22, { lat: 2.5 }]] }, [
        ['Elle roule sur la route', 'Elle en a le droit. C’est une piétonne, et un trottoir est souvent trop étroit, encombré, ou sans rampe.', 'p', { moi: [[1.75, 8]], 0: [[2.5, 24]] }], ['Je ralentis et je reste derrière', 'Elle roule à l’allure du pas. Je ne klaxonne pas.', 'c', { moi: [[1.75, 19]], 0: [[2.5, 28]] }, dit({ moi: 'stop:Je patiente', 0: 'Au pas' })], ['Je passe large, lentement', '1 mètre au moins en ville, quand personne n’arrive en face.', 'c', { moi: [[.8, 22], [-.8, 27], [-.8, 31]], 0: [[2.5, 34]] }, tr1]
      ]),
      travaux: film('Le trottoir est barré', { ...ville, pi: 0, nu: 1, sg: [['AK5', 10]], o: [['eq', '', 5.4, -23, 0, { t: 'K2', y: .13 }], ['eq', '', 5.4, -32, 0, { t: 'K2', y: .13 }], ['eq', '', 5.6, -27, 0, { t: 'terre', y: .13 }], ['ouvrier', '', 5, -29, 200, { arret: 1, y: .13 }], ['pieton', 'violet', 4.6, -18.6, 0, { n: 4 }]] }, [
        ['Des travaux sur le trottoir', 'Une barrière, un tas de terre : on ne peut plus passer à pied.', 'p', 5], ['Les piétons descendent sur la route', 'Ils n’ont pas d’autre choix, et ils ne me voient pas forcément.', 'c', { moi: [[1.75, 11]], o4: [[3, -20], [2.7, -24], [2.7, -28]] }, { ms: { o4: 4200 }, dit: { moi: 'stop:Je ralentis', o4: 'va:1' } }], ['Je leur laisse la place', 'Je ralentis, je m’écarte si la voie d’en face est libre, ou j’attends derrière.', 'c', { o4: [[2.7, -32], [4.8, -35]] }, { ms: { o4: 3600 }, dit: { moi: 'stop:J’attends' } }]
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
      ]),
      court: film('Quelqu’un court vers son bus', { r: 'r', env: 'ville', pk: 1, pkG: 0, abri: 24, face: 0, dev: 0, v: [['bus', 'blanc', 0, 26, { cl: 'W' }]], o: [['pieton', 'orange', -6.6, -21, -90, { vite: 1, n: 4, robe: false, long: false, sac: false }]] }, [
        ['Le bus est à son arrêt', 'Sur le trottoir d’en face, quelqu’un se met à courir.', 'p', 6], ['Il a peur de le rater', 'Il regarde le bus, plus du tout les voitures. Il va traverser.', 'c', { moi: [[1.75, 11]], o0: [[-4.4, -21]] }, dit({ moi: 'stop:Je ralentis', o0: 'Il court' })], ['Il traverse devant moi', 'J’avais déjà le pied sur le frein.', 'c', { o0: [[3.6, -20.4]] }, { ms: { o0: 2200 }, dit: { moi: 'stop:Arrêté', o0: 'va:1' } }]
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
      ]),
      queue: film('Le dépasser, puis tourner devant lui', { r: 'x', cg: 'D', mvS: 'D', v: [['velo', 'vert', 'P', 2.9, 15]] }, [
        ['Je l’ai rattrapé juste avant ma rue', 'Je pourrais le doubler et tourner aussitôt. Je lui couperais la route.', 'p', 24], ['Je reste derrière lui', 'Clignotant assez tôt, et je ralentis. Je perds trois secondes.', 'd', { S: 13, v0: [[2.9, 5]] }, { dit: { S: 'stop:J’attends', v0: 'va:1' } }], ['Il traverse', 'Il va tout droit, sans freiner à cause de moi.', 'd', { v0: [[2.9, -14]] }, { dit: { S: 'stop:J’attends', v0: 'va:1' } }], ['Puis je tourne', 'Je vérifie qu’un deuxième vélo n’arrive pas.', 'd', 'passe', { trace: ['S'], dit: { S: 'va:2' } }]
      ]),
      piste: film('Je coupe une piste cyclable', { r: 'x', cg: 'D', mvS: 'D', v: [['velo', 'vert', 'P', 3.3, 24], ['velo', 'rouge', 'P', 4.1, -18, { rot: 180 }]] }, [
        ['Je tourne à droite', 'Pour entrer dans la rue, je traverse la piste.', 'p', 15], ['Un vélo vient de derrière moi', 'Je le vois dans le rétroviseur droit, s’il n’est pas dans l’angle mort.', 'd', { S: 'ligne', v0: [[3.3, 13]], v1: [[4.1, -9]] }, dit({ S: 'stop:J’attends', v0: 'va:1' })], ['Un autre arrive en face', 'Beaucoup de pistes ont deux sens. C’est lui qu’on oublie.', 'd', { v0: [[3.3, -6]], v1: [[4.1, 14]] }, { ms: { v0: 3200, v1: 3600 }, dit: { S: 'stop:J’attends', v1: 'va:1' } }], ['Plus personne : je tourne', 'J’ai regardé à droite **des deux côtés**.', 'd', 'passe', { trace: ['S'], dit: { S: 'va:2' } }]
      ]),
      electrique: { nom: 'Un vélo électrique à droite', scene: { r: 'x', v: [['velo', 'vert', 'E', 'T']] }, etapes: [
        { t: 'Un vélo, à ma droite', x: 'Il paraît loin. Avec un vélo ordinaire, j’aurais peut-être le temps.', cam: 'pov', de: { E: 28 }, va: { S: 16 } },
        { t: 'Mais il est électrique', x: 'Son moteur l’aide jusqu’à 25 km/h, même en montée, sans effort visible. Il arrive bien plus vite.', cam: 'drone', va: { S: 'ligne', E: 13 }, ms: { E: 1500 }, dit: { S: 'stop:J’attends', E: '25 km/h' } },
        { t: 'Il passe d’abord', x: 'Il vient de droite : la règle est la même pour tous les vélos.', cam: 'drone', trace: ['E'], va: { E: 'passe' }, ms: { E: 2600 }, dit: { S: 'stop:J’attends', E: 'va:1' } },
        { t: 'Je passe ensuite', x: 'Dans le doute, je crois toujours un vélo plus rapide qu’il n’en a l’air.', cam: 'drone', trace: ['S'], va: { S: 'passe' }, dit: { S: 'va:2' } }
      ] },
      remorque: film('Un vélo avec une remorque', { ...camp, axe: 'c', v: [['velo', 'vert', 1, 24, { lat: 2.5, remorque: 1 }]] }, [
        ['Il tire une remorque', 'Un enfant est souvent dedans. Elle est basse et plus **large** que le vélo.', 'p', { moi: [[1.75, 8]], 0: [[2.5, 22]] }], ['Je mesure à partir de la remorque', '1,50 mètre hors agglomération, 1 mètre en ville. Pas la place ? J’attends.', 'c', { moi: [[1.75, 18]], 0: [[2.5, 29]] }, stop('Je patiente')], ['Je me décale vraiment', 'Et je me rabats plus loin : l’ensemble est long.', 'c', { moi: double(18, 70, -1.6), 0: [[2.5, 44]] }, tr1]
      ]),
      vent: film('Dépasser un cycliste par grand vent', { ...camp, axe: 'c', sg: [['A24', 9]], v: [['velo', 'vert', 1, 24, { lat: 2.7 }]] }, [
        ['Le vent souffle', 'Le minimum est de 1,50 mètre. Aujourd’hui, il ne suffit pas.', 'p', { moi: [[1.75, 6]], 0: [[2.7, 26]] }], ['Une rafale le pousse', 'D’un coup, il est à plus d’un mètre de sa ligne. Le souffle de ma voiture fait pareil.', 'c', { moi: [[1.75, 16]], 0: [[2.7, 32], [1.3, 36], [1.9, 40]] }, { trace: [0], dit: { 0: 'stop:Écart' } }], ['Je laisse bien plus que le minimum', 'Je change complètement de voie, ou je ne dépasse pas.', 'c', { moi: double(16, 72, -1.9), 0: [[2.5, 50]] }, tr1]
      ]),
      passager: images('La portière du passager', [
        ['Il est du côté du trottoir', 'Il se croit tranquille. Mais une piste cyclable passe entre la voiture et le trottoir.', portD(0)], ['Un vélo arrive', 'La portière s’ouvre devant lui : il ne peut rien faire. Ça peut le tuer.', portD(1)], ['Lui aussi doit regarder', 'La règle vaut pour **tous** les occupants. Passager à droite, il ouvre avec la main gauche.', main]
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
      ]),
      ecouteurs: images('Des écouteurs à vélo ou en trottinette', [
        ['C’est interdit', 'Même une seule oreille, même à faible volume. Comme en voiture.', C.croixTexte(['Écouteurs', 'Une seule oreille', 'Casque audio'])], ['Il n’entend rien arriver', 'Ni ma voiture, ni une sirène.', C.croixTexte(['Le moteur', 'Le klaxon', 'La sirène'])], ['Moi, j’en tiens compte', 'S’il porte quelque chose aux oreilles, je pense qu’il ne sait pas que je suis là. Je passe plus large.', C.coches(['Je ralentis', '1 mètre au moins'])]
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
      ]),
      bouchon: film('Des motos remontent la file', { ...A, el: 1, v: [['voiture', 'gris', 1, 9, { stop: 1 }], ['voiture', 'blanc', 1, 17, { stop: 1 }], ['voiture', 'noir', 2, 4, { stop: 1 }], ['voiture', 'vert', 2, 12, { stop: 1 }], ['moto', 'rouge', 1, -26, { lat: 0 }], ['moto', 'noir', 1, -60, { lat: 0 }]] }, [
        ['Le trafic est presque arrêté', 'Entre ma file et celle de gauche, il reste un couloir.', 'd', { 4: [[0, -16]] }], ['Une moto y passe', 'Je reste bien dans ma voie, sans zigzaguer. Je ne la bloque pas en me décalant.', 'd', { 4: [[0, 10], [0, 32]] }, { ms: { 4: 4200 }, dit: { moi: 'Je reste droit', 4: 'Moto' } }], ['Avant le moindre écart', 'Rétroviseur, clignotant, angle mort. Une deuxième suit souvent la première.', 'retroG', { 5: [[-.3, -6]] }]
      ]),
      virage: film('Une moto penchée arrive en face', { ...camp, vir: [-55, 14], axe: 'c', v: [['moto', 'noir', -1, 46, { pen: -.42 }]] }, [
        ['Un virage à gauche', 'Une moto arrive. Elle se penche pour tourner.', 'p', { moi: [[1.75, 6]], 0: [[-1.2, 36]] }], ['Sa tête dépasse la ligne', 'Ses roues sont dans sa voie, mais son casque et ses épaules sont au-dessus de la mienne.', 'p', { moi: [[2.1, 10]], 0: [[-.9, 24]] }, dit({ 0: 'Penchée' })], ['Je serre à droite', 'Loin de la ligne du milieu, sans freiner fort dans le virage.', 'c', { moi: [[2.5, 16], [2.5, 22]], 0: [[-.9, 4]] }, tr1]
      ]),
      freine: film('Elle ralentit sans feu stop', { ...camp, v: [['moto', 'noir', 1, 20]] }, [
        ['Je la suis', 'Je surveille son feu stop. Il est éteint.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 27]] }], ['Elle ralentit quand même', 'Le motard a juste lâché l’accélérateur. Son moteur la freine fort, et **rien ne s’allume**.', 'p', { moi: [[1.75, 18]], 0: [[1.75, 29]] }, dit({ 0: 'Feu éteint' })], ['Je garde plus de distance', 'Je regarde l’écart entre nous, pas seulement sa lumière. 3 secondes, c’est bien.', 'd', { 0: [[1.75, 56]] }, { sol: [[.2, 3.3, 22, 52, V, '3 secondes']] }]
      ]),
      cinquante: film('Je rattrape un cyclomoteur', { ...camp, axe: 'c', v: [['moto', 'vert', 1, 40, { lat: 2.3 }]] }, [
        ['Une petite moto, loin devant', 'Je roule à 80. Elle, un « 50 », fait 45 au maximum. C’est la loi.', 'p', { moi: [[1.75, 8]], 0: [[2.3, 44]] }], ['Je la rattrape très vite', 'Presque 10 mètres de moins entre nous, chaque seconde.', 'c', { moi: [[1.75, 34]], 0: [[2.3, 56]] }, stop('Je lève le pied')], ['Je prépare tôt mon dépassement', 'Si la voie d’en face est libre, je me décale largement : 1,50 mètre.', 'c', { moi: double(34, 90, -1.6), 0: [[2.3, 68]] }, tr1]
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
      ]),
      champ: film('Le tracteur va tourner', { ...camp, axe: 'c', v: [['tracteur', 'vert', 1, 24]] }, [
        ['Il ralentit et se met à gauche', 'On dirait qu’il me laisse passer.', 'p', { moi: [[1.75, 8]], 0: [[1.2, 28]] }], ['Je cherche l’entrée d’un champ', 'Il y en a une à gauche. Son clignotant est sale, ou caché par la remorque.', 'c', { moi: [[1.75, 16]], 0: [[.5, 33]] }, stop('Je reste derrière')], ['Il tourne d’un coup', 'Si j’avais dépassé, il m’aurait percuté.', 'c', { 0: [[-.8, 37], [-4.5, 39.5], [-9, 40]] }, { trace: [0], dit: { moi: 'stop:J’attends', 0: 'Il tourne' } }]
      ]),
      recule: film('Un camion recule', { ...ville, vie: 0, nu: 1, vide: [14, 30], v: [['camion', 'bleu', 1, 24, { rot: 48, recul: 1, cl: 'W', disque: 0 }], ['voiture', 'rouge', 1, -26]] }, [
        ['Il se met en travers', 'Feux blancs, « bip bip » : il recule pour entrer dans une cour.', 'p', { moi: [[1.75, 5]] }], ['Il ne voit rien derrière lui', 'Juste derrière sa remorque, il n’a ni vitre, ni rétroviseur.', 'c', 9, { sol: [[3.4, 8.4, 13.5, 20, R, 'Il ne voit pas ici']] }], ['Je m’arrête loin et je préviens', 'Feux de détresse pour ceux qui me suivent. Je ne passe pas derrière lui, et je n’essaie pas de le guider.', 'd', { 0: [[3.6, 22.2], [6.4, 19.6]], 1: [[1.75, -3]] }, { recule: ['0'], ms: { 0: 4200 }, dit: { moi: 'stop:J’attends', 0: 'Il recule' } }]
      ]),
      convoi: film('Un convoi exceptionnel en face', { ...camp, axe: 'n', v: [['voiture', 'blanc', -1, 40, { pilote: 1, lat: -2.2 }], ['camion', 'bleu', -1, 56, { convoi: 1, disque: 0, lat: -1 }]] }, [
        ['Une voiture avec un gyrophare orange', 'C’est la voiture pilote. Elle annonce un véhicule très large ou très long.', 'p', { moi: [[1.75, 5]], 0: [[-2.2, 26]], 1: [[-1, 46]] }], ['Je ralentis et je serre à droite', 'Si le pilote me fait signe, je m’arrête, sur le côté.', 'c', { moi: [[2.3, 12]], 0: [[-2.2, 10]], 1: [[-1, 34]] }, stop('Je serre')], ['Il prend une partie de ma voie', 'Il ne peut pas faire autrement. Je repars quand tout le convoi est passé.', 'd', { 0: [[-2.2, -4]], 1: [[-1, 16]] }, dit({ moi: 'stop:J’attends', 1: 'va:1' })]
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
      qui: images('Qui est prioritaire', [['Les bleus qui passent d’abord', 'Police, gendarmerie, pompiers, SAMU, quand la sirène **et** la lumière bleue marchent.', equip(['Police et gendarmerie', 'Pompiers', 'SAMU'])], ['Sans sirène, comme tout le monde', 'S’ils roulent normalement, ils respectent les mêmes règles que moi.', equip(['Police et gendarmerie', 'Pompiers', 'SAMU'])], ['Orange, ce n’est pas une priorité', 'Dépanneuse, engin de chantier, tracteur : je me méfie, mais je garde ma priorité.', C.feu(C.O, 1)]]),
      face: film('Ils arrivent en face, sur ma voie', { ...ville, v: [['pompiers', 'rouge', -1, 60, { lat: -.5 }]] }, [
        ['Une sirène, droit devant', 'Les pompiers doublent une file. Ils prennent une partie de ma voie.', 'p', { moi: [[1.75, 6]], 0: [[-.5, 40]] }], ['Ils ont le droit', 'En intervention, ils peuvent sortir des règles habituelles. Ce n’est pas à eux de se rabattre.', 'c', { moi: [[2.3, 12]], 0: [[-.3, 26]] }, dit({ moi: 'Je serre à droite', 0: 'va:1' })], ['Je ralentis, et je m’arrête', 'Tout à droite, s’il le faut. Ils passent, puis je repars.', 'c', { moi: [[2.7, 15]], 0: [[-.3, -8]] }, dit({ moi: 'stop:Arrêté', 0: 'va:1' })]
      ]),
      anneau: { nom: 'Une sirène dans le giratoire', scene: { r: 'o', sg: [['AB3a', 'S']], lg: { S: 'cede', E: 'cede', N: 'cede', W: 'cede' }, v: [['ambulance', 'blanc', 'W', 'T']], chemins: { S: { vers: 'N' }, W: { vers: 'E' } } }, etapes: [
        { t: 'Je suis sur l’anneau', x: 'J’entends une sirène. Mon réflexe serait de m’arrêter là.', cam: 'drone', va: { S: -52 }, clig: 'D', dit: { S: 'Moi' } },
        { t: 'Arrêté ici, je bloque tout', x: 'L’anneau est étroit : l’ambulance ne pourrait plus passer.', cam: 'drone', va: { W: 24 }, dit: { S: 'stop:Pas ici', W: 'Secours' } },
        { t: 'Je sors d’abord', x: 'Je prends la sortie la plus proche, sans m’affoler.', cam: 'drone', trace: ['S'], va: { S: -36 }, clig: 'D', dit: { S: 'va:Je dégage' } },
        { t: 'Ensuite, je me range', x: 'À droite, après la sortie. L’ambulance a tout l’anneau pour elle.', cam: 'drone', va: { W: 'passe' }, ms: { W: 4200 }, dit: { S: 'stop:Rangé', W: 'va:1' } }
      ] }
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
      ]),
      laisse: film('On me laisse traverser la file', { r: 'x', sg: [['AB3a', 'S']], lg: { S: 'cede' }, v: [['voiture', 'gris', 'P', -6.6, 1.75, { rot: -90, stop: 1 }], ['voiture', 'blanc', 'P', 7.6, 1.75, { rot: -90, stop: 1 }], ['voiture', 'noir', 'P', 14, 1.75, { rot: -90, stop: 1 }], ['moto', 'rouge', 'P', -30, 3.4, { rot: -90 }]] }, [
        ['La file est arrêtée', 'Une voiture me fait signe : « Vas-y ». Merci, mais…', 'd', { S: 'ligne' }, dit({ v0: 'Elle me laisse passer' })], ['Son geste ne vaut que pour elle', 'Une moto remonte la file. Elle ne m’a pas vu, et je ne la vois pas.', 'd', { v3: [[-12, 3.4]] }, { ms: { v3: 2600 }, dit: { S: 'stop:J’attends', v3: 'Cachée' } }], ['J’avance par petits bouts', 'Je m’arrête dès que mon capot dépasse, je regarde, puis je continue.', 'd', { v3: [[22, 3.4]] }, { ms: { v3: 2600 }, dit: { S: 'stop:Je regarde', v3: 'va:1' } }], ['Libre des deux côtés', 'Là, je traverse.', 'd', 'passe', { trace: ['S'], dit: { S: 'va:2' } }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je préfère arriver deux minutes plus tard qu’avoir raison à l’hôpital.'], source: source('article R412-6', 'guide')
  }
};
