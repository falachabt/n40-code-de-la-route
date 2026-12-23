// S'installer, manœuvrer, voyants, entretien, ceinture, aides à la conduite, écologie. R311-1 à R317-28, R412-1 à R412-3, R416-19, R417-7 à R417-12.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, auto as voit, C } from '../dessins.js';
const ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, A = { r: 'r', env: 'auto', dev: 0, face: 0 }, tr1 = { trace: ['moi'] }, R = 0xd5202a, V = 0x1c9a50, B = 0x3f7fe0;
const dit = (o, plus) => ({ dit: o, ...plus }), stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } }), g = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${c}</g>`;
const pres = { p: [-6.2, 4.2, 5.6], v: [2, .5, -1.5], f: 44 }, arriere = { p: [-5.5, 5.4, -7], v: [2.2, .3, 2.6], f: 48 };
const mainsV = (a, nom) => ({ nom, svg: svg(320, 170, `<circle cx="160" cy="86" r="62" fill="none" stroke="${C.N}" stroke-width="12"/>` + ro(160, 86, 18) + tr('M100 86h42M178 86h42M160 104v44', C.N, 9) + a.map(d => { const x = 160 + 62 * Math.sin(d * Math.PI / 180), y = 86 - 62 * Math.cos(d * Math.PI / 180); return ro(x.toFixed(1), y.toFixed(1), 15, C.V); }).join('')) });
const siege = (genou, ok, l) => ({ nom: l, svg: svg(320, 170, tr('M84 24l22 92h70', C.G, 18) + ro(112, 26, 15, C.B) + tr('M116 50l12 58', C.B, 24) + tr(genou === 2 ? 'M130 110L200 90L214 136' : genou === 1 ? 'M130 110L190 100L246 128' : 'M130 110L262 122', C.B, 15) + tr('M120 60L172 72L206 58', C.B, 10) + tr('M200 40l22 34', C.N, 8) + tr(genou === 2 ? 'M212 128l14 22' : 'M250 112l18 24', C.N, 8) + (ok ? C.coche(290, 30, 1.1) : C.croix(290, 30, 1.1))) });
const retro = (contenu, l) => ({ nom: l, svg: svg(320, 170, re(30, 34, 260, 92, C.N, 26) + re(40, 44, 240, 72, '#cfe0f5', 18) + contenu) });
const lunette = retro(pl('M70 112L86 58h148l16 54z', '#8fb0d6') + tr('M70 112L86 58h148l16 54', C.N, 5) + pl('M140 112l14-40h12l14 40z', '#5b616b') + t(160, 152, 'Toute la vitre arrière', { s: 15 }), 'Le rétroviseur intérieur montre toute la vitre arrière');
const aile = retro(pl('M40 62a18 18 0 0 1 18-18h10v72H58a18 18 0 0 1-18-18z', C.B) + pl('M110 116l60-46h16l40 46z', '#5b616b') + t(160, 152, 'Un petit bout de ma voiture, puis la route', { s: 14 }), 'Le rétroviseur extérieur montre un petit bout de la voiture');
const choc = (n, l) => ({ nom: l, svg: svg(320, 180, re(196, 14, 84, 154, '#dfe5ee', 4) + [0, 1, 2, 3].map(i => re(206, 24 + i * 37, 24, 20, '#8fb0d6', 2) + re(246, 24 + i * 37, 24, 20, '#8fb0d6', 2) + t(300, 40 + i * 37, 3 - i || 'RdC', { s: 13, w: 600 })).join('') + re(150, 168, 160, 6, C.N) + g(150, 36, .62, C.debout(0, 0, 1, C.R)) + tr('M150 94v56M140 138l10 12 10-12', C.R, 5) + t(74, 70, '50 km/h', { s: 22 }) + t(74, 96, 'sans ceinture', { s: 15, w: 600 }) + t(74, 130, '= 10 mètres', { s: 18, f: C.R })) });
const jauge = (y, ok, l, bas = 'min', h = 'max') => ({ nom: l, svg: svg(320, 170, re(130, 14, 60, 142, '#eef1f4', 10, `stroke="${C.N}" stroke-width="4"`) + re(134, y, 52, 152 - y, ok ? C.J : C.R, 6) + tr('M190 48h22M190 118h22', C.N, 4) + t(240, 54, h, { s: 16 }) + t(240, 124, bas, { s: 16 }) + (ok ? C.coche(80, 86, 1.3) : C.croix(80, 86, 1.3))) });
const pression = (p, ok, l) => ({ nom: l, svg: svg(320, 170, ro(100, 80, 58, C.N) + ro(100, 80, 28, '#c9ced6') + (ok ? '' : pl('M46 118h108l10 20H36z', C.N)) + re(20, 138, 160, 8, '#5b616b') + `<path d="M206 118a44 44 0 0 1 88 0" fill="none" stroke="${C.N}" stroke-width="7"/>` + tr(ok ? 'M250 116V84' : 'M250 116L222 98', C.R, 5) + t(250, 148, p, { s: 18 })) });
const barres = (L, unite = '') => ({ nom: L.map(l => `${l[0]} : ${l[1]}${unite}`).join(', '), svg: svg(340, 170, (() => { const m = Math.max(...L.map(l => l[1])); return L.map(([a, b, c], i) => t(8, 28 + i * 54, a, { s: 15, a: 'start' }) + `<g class="det-pousse">${re(8, 36 + i * 54, 250 * b / m, 20, c ?? C.B, 4)}</g>` + t(16 + 250 * b / m, 52 + i * 54, `${String(b).replace('.', ',')}${unite}`, { s: 15, a: 'start' })).join(''); })()) });
const prise = { nom: 'Le moteur recharge la batterie quand je ralentis', svg: svg(320, 170, voit(14, 46, 1.2, C.V) + re(210, 56, 84, 44, '#fff', 8, `stroke="${C.N}" stroke-width="5"`) + re(294, 68, 8, 20, C.N) + `<g class="det-pousse">${re(216, 62, 62, 32, C.V, 4)}</g>` + tr('M182 78h18M192 70l10 8-10 8', C.V, 5) + t(160, 142, 'Je ralentis : la batterie se remplit', { s: 15 })) };
const poubelle = { nom: 'L’huile usée va à la déchèterie, pas à l’égout', svg: svg(320, 170, re(40, 40, 60, 84, C.N, 8) + re(56, 26, 22, 16, C.N, 3) + t(70, 90, 'Huile', { s: 15, f: '#fff' }) + tr('M116 66h60M164 56l12 10-12 10', C.V, 6) + t(236, 72, 'Déchèterie', { s: 17, f: C.V }) + tr('M116 112h60M164 102l12 10-12 10', C.R, 6) + t(240, 118, 'Égout, terre', { s: 17, f: C.R })) };
const crit = { nom: 'La vignette se colle en bas à droite du pare-brise', svg: svg(320, 180, pl('M52 26c70-12 146-12 216 0l34 118c-90-14-194-14-284 0z', '#dfeaf5', `stroke="${C.N}" stroke-width="6" stroke-linejoin="round"`) + `<g class="det-clig">${ro(264, 116, 15, C.V)}</g>` + t(160, 90, 'Vue depuis mon siège', { s: 14, w: 600 }) + t(160, 172, 'En bas à droite, visible de dehors', { s: 14 })) };
const cable = { nom: 'Un câble orange : haute tension', svg: svg(320, 170, re(30, 24, 260, 110, '#dfe5ee', 14) + tr('M50 100c40-70 80 40 120-20s60 30 100-20', C.O, 13) + pl('M150 40l22 38h-44z', C.J, `stroke="${C.N}" stroke-width="4" stroke-linejoin="round"`) + pl('M152 50l-8 15h7l-3 9 9-14h-7l4-10z') + t(160, 158, 'Orange : je ne touche pas', { s: 16 })) };
const voyant = (code, nom, dit, faire, plus) => images(nom, [['Je le vois s’allumer', dit, 'v:' + code], ['Ce que je fais', faire, 'v:' + code], ...(plus ? [[...plus, 'v:' + code]] : [])]);
export default {
  /* ---- Avant de partir ---- */
  installer: {
    titre: 'S’installer au volant', resume: 'Toujours dans le même ordre : siège, volant, appuie-tête, rétroviseurs, ceinture.',
    films: {
      siege: images('Le siège', [
        ['Trop loin', 'Jambe tendue : je n’arrive pas à appuyer à fond, et le choc remonte dans la hanche.', siege(0, 0, 'Jambe tendue : trop loin')], ['Trop près', 'Mes genoux touchent, et l’airbag est trop près de moi.', siege(2, 0, 'Jambe pliée : trop près')], ['Juste bien', 'J’enfonce l’embrayage à fond, ou le frein sur une automatique : ma jambe reste **un peu pliée**.', siege(1, 1, 'Jambe légèrement fléchie')]
      ]),
      ordre: images('L’ordre des réglages', [
        ['Le siège d’abord', 'Tout le reste en dépend.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 0)], ['Puis le volant et l’appuie-tête', 'Le haut du volant ne me cache pas les compteurs.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 1)], ['Ensuite les rétroviseurs', 'Si je les règle avant, tout est décalé quand j’avance le siège.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 2)], ['La ceinture en dernier', 'Je peux démarrer.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 3)]
      ]),
      volant: images('Les mains sur le volant', [
        ['9 h 15 ou 10 h 10', 'Comme les aiguilles d’une montre. Je tourne vite des deux côtés.', mainsV([-90, 90], 'Mains à 9 h 15')], ['Pas une seule main en haut', 'Je contrôle mal, et l’airbag me jetterait le bras au visage.', mainsV([5], 'Une seule main en haut')]
      ]),
      tete: images('L’appuie-tête', [
        ['Trop bas, il ne sert à rien', 'Dans un choc par l’arrière, ma tête bascule par-dessus : c’est le « coup du lapin ».', 'f:appui'], ['Le haut au niveau du haut de ma tête', 'Et le plus près possible, à quelques centimètres.', 'f:appui']
      ]),
      retros: images('Les rétroviseurs', [
        ['Au milieu : toute la vitre arrière', 'Je le règle sans me pencher.', lunette], ['Sur les côtés : un petit bout de ma voiture', 'Le reste montre la route. L’horizon est au milieu.', aile], ['Il reste un angle mort', 'Même bien réglés, je tourne la tête avant de me déporter.', aile]
      ]),
      chaussures: images('Mes chaussures', [
        ['Elles doivent tenir au pied', 'Une tong se plie et se coince sous la pédale.', C.coches(['Fermées ou attachées', 'Semelle pas trop épaisse', 'Rien qui traîne au sol'])], ['Aucune n’est interdite par son nom', 'Mais si je ne peux pas manœuvrer sans gêne, je peux avoir une amende.', C.coches(['Fermées ou attachées', 'Semelle pas trop épaisse', 'Rien qui traîne au sol'])]
      ]),
      commandes: images('Connaître ses commandes', [
        ['Avant de démarrer', 'Feux, essuie-glaces, clignotants, désembuage : je les cherche à l’arrêt.', C.coches(['Feux', 'Essuie-glaces', 'Désembuage'])], ['En roulant, je les trouve sans regarder', 'Surtout dans une voiture de location ou d’ami.', C.coches(['Feux', 'Essuie-glaces', 'Désembuage'])]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je règle de bas en haut : les pieds, les mains, la tête, les yeux.'], source: source('articles R412-1 et R412-6', 'guide')
  },
  tour: {
    titre: 'Avant de monter en voiture', resume: 'Un tour à pied prend dix secondes : pneus, feux, et personne derrière.',
    films: {
      tour: film('Le tour de la voiture', { ...ville, o: [['pieton', 'orange', 2.2, 4.2, 200, { enfant: 1, arret: 1 }]] }, [
        ['Je suis pressé, je monte', 'Du siège, je ne vois rien de ce qui est au ras du sol.', 'p', 0], ['Un enfant joue derrière', 'Plus petit que ma vitre arrière : invisible dans le rétroviseur.', arriere, undefined, dit({ o0: 'Enfant' })], ['En marchant autour, je l’aurais vu', 'Je regarde aussi les pneus, les feux et s’il y a une flaque sous la voiture.', arriere, { o0: [[5.4, 4.4]] }, va('Je peux partir')]
      ]),
      verifier: images('Avant de démarrer', [
        ['Tout le monde est attaché', 'Je demande à voix haute.', C.coches(['Ceintures', 'Portes fermées', 'Rien sous les pédales'])], ['Les portes sont fermées', 'Le voyant est éteint.', C.coches(['Ceintures', 'Portes fermées', 'Rien sous les pédales'])], ['Rien ne roule par terre', 'Une bouteille sous la pédale de frein m’empêche de freiner.', C.coches(['Ceintures', 'Portes fermées', 'Rien sous les pédales'])]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Dehors je fais le tour, dedans je fais le tour.'], source: source('article R412-6', 'guide')
  },
  /* ---- Manœuvres ---- */
  manoeuvre: {
    titre: 'Démarrer, reculer, se garer', resume: 'Une manœuvre ne doit gêner personne : je regarde partout, je vais lentement, et les autres passent d’abord.',
    films: {
      partir: film('Quitter ma place', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 6.4], ['voiture', 'rouge', 1, -30]] }, [
        ['Je veux partir', 'Clignotant à gauche, puis je regarde derrière.', 'pres', undefined, { de: { moi: [4.4, 0] } }], ['Une voiture arrive', 'Je la vois dans le rétroviseur : elle passe d’abord.', 'pres', { 1: [[1.75, 8]] }, dit({ 1: 'va:1', moi: 'stop:J’attends' })], ['Un coup d’œil par-dessus l’épaule', 'Pour le vélo caché dans l’angle mort. Puis je sors.', 'pres', { moi: [[3.4, 3], [1.75, 9], [1.75, 20]], 1: [[1.75, 50]] }, { trace: ['moi'], dit: { moi: 'va:2' } }]
      ]),
      reculer: film('Reculer', { ...ville, o: [['pieton', 'orange', 5.6, 12, -90, { enfant: 1 }]] }, [
        ['La caméra ne montre pas tout', 'Je me retourne et je regarde par la vitre arrière.', arriere, undefined, { de: { moi: [1.75, 2] } }], ['Quelqu’un passe derrière', 'Tous les autres ont la priorité sur moi : piétons, vélos, voitures.', arriere, { moi: [[1.75, -2]], o0: [[1.6, 9.5]] }, { recule: ['moi'], dit: { moi: 'stop:Je m’arrête', o0: 'va:1' } }], ['Je recule au pas', 'Prêt à m’arrêter à tout moment.', arriere, { o0: [[-5.4, 9.5]], moi: [[1.75, -7]] }, { recule: ['moi'], retard: { moi: 3000 }, dit: { o0: 'va:1' } }]
      ]),
      creneau: film('Le créneau', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 13], ['voiture', 'noir', 0, 0]] }, [
        ['Clignotant avant de m’arrêter', 'Celui qui me suit comprend que je vais me garer, et il garde ses distances.', 'pres', { moi: [[1.75, 13.6]] }, dit({ moi: 'Clignotant à droite' })], ['Je recule en tournant à droite', 'Quand mon arrière arrive au niveau de l’arrière de la voiture grise.', 'pres', { moi: [[1.75, 11.6], [2.6, 9], [3.6, 7.2]] }, { recule: ['moi'], ms: { moi: 3600 } }], ['Puis je tourne à gauche', 'Pour ramener l’avant dans la place.', 'pres', { moi: [[4.2, 6.2], [4.4, 5.2]] }, { recule: ['moi'], ms: { moi: 2600 } }], ['Bien parallèle, près du trottoir', 'Je laisse de la place devant et derrière.', 'pres', { moi: [[4.4, 6.2], [4.4, 6.5]] }, va('Garé')]
      ]),
      radar: images('Le radar de recul', [
        ['Bip… bip… bip', 'Plus les bips sont rapprochés, plus l’obstacle est proche.', barres([['Bips espacés', 150, C.V], ['Bips rapprochés', 80, C.J], ['Son continu', 30, C.R]], ' cm')], ['Un son continu : stop', 'Il reste environ 30 centimètres. Je m’arrête.', barres([['Bips espacés', 150, C.V], ['Bips rapprochés', 80, C.J], ['Son continu', 30, C.R]], ' cm')]
      ]),
      cote: film('Démarrer en côte', { r: 'r', env: 'camp', cote: 1, face: 0, dev: 0, v: [['voiture', 'gris', 1, -8]] }, [
        ['Je suis arrêté dans la montée', 'Si je lâche le frein, je recule sur celui de derrière.', 'd', 0, stop('Je risque de reculer')], ['Je tire le frein à main', 'Il retient la voiture pendant que mon pied passe du frein à l’accélérateur.', 'p', undefined], ['Je sens la voiture prête', 'L’avant se lève un peu : je lâche le frein à main. Beaucoup de voitures ont une aide qui retient toute seule quelques secondes.', 'd', { moi: [[1.75, 16]] }, va('Je pars')]
      ]),
      demitour: film('Faire demi-tour', { r: 'r', env: 'ville', face: 0, dev: 0, axe: 'c' }, [
        ['Il y a une ligne continue', 'Je n’ai pas le droit de la franchir : pas de demi-tour ici.', 'd', 10, stop('Pas ici')], ['Je cherche un endroit sûr', 'Un giratoire, un parking, une rue calme où l’on me voit de loin.', 'd', 40], ['Jamais ici non plus', 'Sur autoroute et dans un tunnel.', 'd', undefined, { img: 'p:B2c' }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Celui qui manœuvre attend.'], source: source('articles R412-10, R415-9 et R417-7')
  },
  quitter: {
    titre: 'Quitter sa voiture', resume: 'Frein à main, moteur coupé, clé, portes. Et jamais un enfant ou un animal à l’intérieur.',
    films: {
      ordre: images('Dans l’ordre', [
        ['Frein à main, puis moteur', 'La voiture ne peut plus bouger.', C.frise([['Frein'], ['Moteur'], ['Clé'], ['Portes']], 1)], ['Je prends la clé et je ferme', 'Rien de visible à l’intérieur, et pas de papiers dans la boîte à gants.', C.frise([['Frein'], ['Moteur'], ['Clé'], ['Portes']], 3)]
      ]),
      chaud: images('Cinq minutes au soleil', [
        ['Une voiture fermée est un four', 'Dehors il fait 27 °C. Dedans, environ 45 °C en une demi-heure.', barres([['Dehors', 27, C.V], ['Dedans, 10 min', 37, C.O], ['Dedans, 30 min', 46, C.R]], ' °C')], ['La vitre entrouverte ne change rien', 'Un enfant se réchauffe bien plus vite qu’un adulte. Je l’emmène **toujours** avec moi.', barres([['Dehors', 27, C.V], ['Dedans, 10 min', 37, C.O], ['Dedans, 30 min', 46, C.R]], ' °C')], ['J’en vois un enfermé ?', 'J’appelle le 112 tout de suite.', C.tel112]
      ]),
      auto: images('Boîte automatique', [
        ['Je m’arrête, pied sur le frein', 'Le levier est encore sur D : si je lâche le frein, elle avance.', 'f:boite'], ['P, puis frein à main', 'P bloque les roues. Le frein à main évite que tout le poids repose dessus.', 'f:boite']
      ]),
      enfant: film('Faire descendre un enfant', { ...ville, pk: 1, sansmoi: 1, v: [['voiture', 'bleu', 0, 8, { portD: 1 }], ['voiture', 'rouge', 1, -30]], o: [['pieton', 'orange', 6.9, -7, 60, { enfant: 1, arret: 1 }], ['pieton', 'violet', 7.6, -8.4, 100, { arret: 1 }]] }, [
        ['Côté route, des voitures passent', 'Un enfant saute de la voiture sans regarder.', { p: [-4, 4.4, 2], v: [4, .4, -8], f: 46 }, { 1: [[1.75, 30]] }], ['Je le fais sortir côté trottoir', 'J’ouvre moi-même, de l’extérieur.', { p: [-4, 4.4, 2], v: [4, .4, -8], f: 46 }, undefined, dit({ o0: 'va:Trottoir' })], ['La sécurité enfants', 'Un petit cran dans la porte arrière : elle ne s’ouvre plus de l’intérieur.', { p: [-4, 4.4, 2], v: [4, .4, -8], f: 46 }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Personne dedans, rien dedans.'], source: source('articles R412-6, R417-7 et R417-8')
  },
  /* ---- Voyants ---- */
  voyants: {
    titre: 'Les voyants du tableau de bord', resume: 'Rouge : je m’arrête. Orange : je fais vérifier vite. Vert ou bleu : simple information.',
    films: {
      couleurs: images('Trois couleurs', [
        ['Rouge : danger', 'Je m’arrête dès que c’est possible, en sécurité, et je coupe le moteur.', 'v:huile'], ['Orange : à vérifier', 'Je peux rouler doucement jusqu’au garage, sauf s’il clignote.', 'v:moteur'], ['Vert ou bleu : ça marche', 'Il me dit simplement qu’une fonction est allumée.', 'v:croisement']
      ]),
      huile: voyant('huile', 'Pression d’huile', 'Une burette avec une goutte. L’huile ne circule plus : les pièces du moteur frottent à sec.', 'Je m’arrête et je coupe **tout de suite**. En quelques instants, le moteur peut être détruit.', ['Puis je vérifie le niveau', 'Moteur froid. Si le voyant reste, j’appelle un dépanneur.']),
      temp: voyant('temp', 'Température', 'Un thermomètre dans des vagues. Le moteur est trop chaud.', 'Je m’arrête et j’attends qu’il refroidisse.', ['Je n’ouvre jamais le bouchon à chaud', 'Le liquide est bouillant et sous pression : il jaillit et brûle.']),
      batterie: voyant('batterie', 'Batterie', 'La batterie ne se recharge plus. La voiture vit sur ses réserves.', 'J’éteins ce qui ne sert pas, je rejoins un endroit sûr et je fais contrôler. Le moteur peut s’arrêter à tout moment.'),
      frein: voyant('frein', 'Freins', 'Il s’allume quand le frein à main est serré. Desserré, il devrait s’éteindre.', 'S’il reste allumé, il manque peut-être du liquide de frein. **Je ne roule plus** et j’appelle un dépanneur.'),
      abs: voyant('abs', 'ABS', 'Le système qui empêche les roues de se bloquer est en panne.', 'Mes freins marchent encore. Mais si je freine fort, les roues peuvent se bloquer : je roule doucement jusqu’au garage.'),
      moteur: voyant('moteur', 'Moteur', 'Un défaut du moteur ou du système antipollution.', 'Fixe : je prends rendez-vous vite.', ['S’il clignote', 'Je lève le pied et je m’arrête : le pot catalytique peut surchauffer.']),
      pneu: voyant('pneu', 'Pneus', 'Un pneu coupé en deux avec un point d’exclamation. Un pneu perd de l’air.', 'Je ralentis, je contrôle la pression à la prochaine station, puis je réinitialise le système.'),
      brouAR: voyant('brouAR', 'Brouillard arrière', 'Orange, les traits vont vers la **droite**. Mon feu rouge très puissant est allumé.', 'Je l’éteins dès que le brouillard ou la neige s’arrête.', ['Et le vert ?', 'Vert, traits vers la gauche : ce sont les feux de brouillard avant.']),
      route: voyant('route', 'Feux de route', 'Bleu, avec des traits bien droits. Ils éclairent loin et ils éblouissent.', 'Dès que je croise ou que je suis quelqu’un, le bleu doit s’éteindre.'),
      croisement: voyant('croisement', 'Feux de croisement', 'Vert, avec des traits qui descendent : la lumière va vers le sol.', 'Rien à faire : c’est le bon réglage pour croiser quelqu’un.'),
      ceinture: voyant('ceinture', 'Ceinture', 'Quelqu’un n’est pas attaché.', 'Je m’attache avant de rouler, et je vérifie tous mes passagers.'),
      prechauffage: voyant('prechauffage', 'Préchauffage', 'Un petit ressort orange. Sur un diesel, le moteur chauffe avant de démarrer.', 'J’attends qu’il s’éteigne, deux ou trois secondes, puis je démarre.'),
      airbag: voyant('airbag', 'Airbag', 'Un défaut du système. En cas de choc, il pourrait ne pas s’ouvrir.', 'Je fais contrôler rapidement. La ceinture, elle, me protège toujours.'),
      esp: voyant('esp', 'ESP', 'Il clignote : la voiture glissait, et le système vient de la rattraper.', 'Je ralentis tout de suite. J’allais trop vite pour cette route.', ['S’il reste allumé sans clignoter', 'Le système est coupé ou en panne.']),
      clignotant: voyant('clignotant', 'Clignotant trop rapide', 'Il bat deux fois plus vite que d’habitude.', 'Une ampoule est grillée. Je fais le tour pour trouver laquelle et je la change.'),
      carburant: voyant('carburant', 'Carburant', 'Il me reste en général de quoi faire 50 kilomètres environ. Cela dépend de la voiture.', 'Je fais le plein à la prochaine station. Sur autoroute, tomber en panne sèche met tout le monde en danger.')
    },
    astuce: ['Pour m’en souvenir', 'Les couleurs du feu tricolore : rouge je m’arrête, orange je me méfie, vert tout va bien.'], source: ['Notice du constructeur', 'Sécurité routière, guide du bon conducteur', 'https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_guide_bon_conducteur-exe_bd.pdf']
  },
  /* ---- Entretien ---- */
  pneus: {
    titre: 'Les pneus', resume: 'Seul contact avec la route : quatre surfaces grandes comme une carte postale. Rainures de 1,6 mm au moins, pression contrôlée chaque mois.',
    films: {
      usure: images('L’usure', [
        ['Je cherche les petits ponts', 'Dans les rainures, de petites barres de gomme. On les appelle témoins d’usure.', 'f:pneu'], ['Au ras de la gomme : je change', 'Il reste alors 1,6 mm, le minimum légal. En dessous : 135 €, et la voiture peut être immobilisée.', 'f:pneu'], ['Par deux, sur le même essieu', 'Même marque, même type, même taille à gauche et à droite. Sinon, la voiture tire d’un côté au freinage.', 'f:pneu']
      ]),
      pression: images('La pression', [
        ['Une fois par mois', 'Et avant un long trajet. Le bon chiffre est écrit dans la portière, la trappe à essence ou la notice.', pression('2,3 bar', 1, 'Pneu bien gonflé')], ['À froid', 'Avant de rouler, ou après moins de 3 kilomètres. Chaud, l’air gonfle et le chiffre est faux.', pression('2,3 bar', 1, 'Pneu bien gonflé')], ['Si je suis obligé de le faire à chaud', 'J’ajoute 0,3 bar au chiffre conseillé et je ne dégonfle jamais.', pression('+ 0,3 bar', 1, 'À chaud, 0,3 bar de plus')]
      ]),
      sous: images('Un pneu pas assez gonflé', [
        ['Il s’écrase', 'Ses bords frottent et chauffent. Il peut **éclater**.', pression('1,6 bar', 0, 'Pneu sous-gonflé')], ['Il freine moins bien sous la pluie', 'Et il flotte plus vite sur l’eau.', pression('1,6 bar', 0, 'Pneu sous-gonflé')], ['Il consomme plus', '0,5 bar en moins, c’est environ 2,4 % de carburant en plus.', barres([['Bien gonflé', 100, C.V], ['0,5 bar en moins', 102.4, C.R]])]
      ])
    },
    astuce: ['Pour m’en souvenir', '1,6 mm, 1 fois par mois, à froid.'], sanction: 'Pneu usé : 135 € et immobilisation possible.', source: source('article R314-1', 'equipement')
  },
  capot: {
    titre: 'Sous le capot', resume: 'Moteur froid, sol plat, niveau entre mini et maxi. Si un niveau baisse sans arrêt, il y a une fuite.',
    films: {
      huile: images('L’huile', [
        ['Moteur froid, sol plat', 'Sinon, l’huile n’est pas toute redescendue et le chiffre est faux.', C.coches(['Moteur froid', 'Sol plat'])], ['Je tire la jauge, je l’essuie, je la remets', 'Je la ressors et je lis la trace.', jauge(80, 1, 'Niveau entre mini et maxi')], ['Entre mini et maxi : c’est bon', 'En dessous, j’ajoute un peu d’huile. Au-dessus, ce n’est pas mieux.', jauge(80, 1, 'Niveau entre mini et maxi')]
      ]),
      frein: images('Le liquide de frein', [
        ['Le niveau a baissé', 'Ce liquide ne se consomme pas : il s’échappe, ou mes plaquettes sont usées.', jauge(134, 0, 'Niveau sous le mini')], ['Je n’ajoute pas, je fais contrôler', 'C’est ce liquide qui pousse mes freins. Il se remplace environ tous les 2 ans.', 'v:frein']
      ]),
      refroid: images('Le liquide de refroidissement', [
        ['Je regarde le petit réservoir', 'On voit le niveau à travers, sans l’ouvrir.', jauge(80, 1, 'Niveau entre mini et maxi')], ['Jamais à chaud', 'Le liquide est à plus de 100 °C, sous pression. Si j’ouvre, il me saute au visage.', 'v:temp']
      ]),
      amortisseurs: film('Des amortisseurs usés', { ...camp, dos: 0 }, [
        ['La voiture rebondit', 'Après une bosse, elle continue de monter et descendre.', 'p', 10], ['Les roues quittent un peu la route', 'Je freine plus long et je tiens moins bien les virages.', 'd', [[1.75, 20], [1.95, 26], [1.6, 32], [1.75, 38]], { trace: ['moi'], ...stop('Freinage plus long') }], ['Je les fais contrôler', 'Environ tous les 80 000 kilomètres, toujours par deux.', 'd', undefined, { img: 'f:capot' }]
      ]),
      tire: film('Elle tire d’un côté', camp, [
        ['Je freine, elle part à droite', 'Je dois tenir le volant pour rester droit.', 'd', [[1.75, 14], [2.2, 22], [2.6, 28]], { trace: ['moi'], ...stop('Elle tire') }], ['Un côté freine plus que l’autre', 'Un frein, une pression ou un pneu usé. Je commence par la pression, puis le garage.', 'd', undefined, { img: 'v:pneu' }]
      ]),
      descente: film('La pédale devient molle', { r: 'r', env: 'mont', cote: -1, axe: 'c', face: 0, dev: 0 }, [
        ['Longue descente, pied sur le frein', 'Les freins chauffent. Le liquide aussi : il fait des bulles.', 'p', 10], ['La pédale s’enfonce sans effet', 'Je rétrograde : le moteur retient la voiture.', 'd', 30, stop('Frein mou')], ['Je m’arrête et je laisse refroidir', 'Un bon quart d’heure, sans jeter d’eau dessus. La prochaine fois, je rétrograde **avant** la descente.', 'd', [[1.9, 40], [2.6, 48], [2.65, 52]]]
      ]),
      cable: images('Un câble orange', [
        ['Voiture électrique ou hybride', 'Sous le capot, de gros câbles orange.', cable], ['Haute tension', 'Plusieurs centaines de volts. Je n’y touche jamais, même voiture arrêtée. Seul un professionnel formé intervient.', cable]
      ]),
      vidange: images('L’huile usée', [
        ['Je fais ma vidange', 'Il me reste un bidon d’huile noire.', poubelle], ['En déchèterie ou au garage', 'Un litre d’huile suffit à polluer une très grande surface d’eau. Dans l’égout ou la terre, c’est interdit.', poubelle]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Froid et plat pour tout regarder.'], source: ['Notice du constructeur', 'Sécurité routière, guide du bon conducteur', 'https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_guide_bon_conducteur-exe_bd.pdf']
  },
  /* ---- Sécurité ---- */
  ceinture: {
    titre: 'La ceinture', resume: 'À toutes les places, pour tous les trajets. Elle passe sur l’épaule et sur les hanches, bien tendue.',
    films: {
      tous: images('Devant et derrière', [
        ['À l’avant et à l’arrière', 'Même pour aller chercher le pain. Beaucoup d’accidents arrivent tout près de chez soi.', 'f:ceinture'], ['Derrière sans ceinture', 'Dans un choc, je suis projeté sur la personne assise devant moi.', 'f:ceinture'], ['Une ceinture, une personne', 'Jamais deux enfants dans la même.', C.coches(['Une place', 'Une ceinture', 'Une personne'])]
      ]),
      mettre: images('Bien la mettre', [
        ['En bas : sur les hanches', 'Bien à plat sur les os, pas sur le ventre. Enceinte, la sangle passe **sous** le ventre.', 'f:ceinture'], ['En haut : au milieu de l’épaule', 'Ni sur le cou, ni sous le bras.', 'f:ceinture'], ['Je tire pour la tendre', 'J’enlève le gros manteau : il laisse du jeu, et je glisserais dessous.', 'f:ceinture']
      ]),
      choc: images('Sans ceinture, à 50', [
        ['Un choc à 50 km/h', 'La voiture s’arrête d’un coup. Moi, je continue à 50.', choc(3, 'Un choc à 50 km/h')], ['Comme tomber du troisième étage', 'Environ 10 mètres. Personne ne peut se retenir avec les bras.', choc(3, 'Un choc à 50 km/h équivaut à une chute de 10 mètres')]
      ]),
      amende: images('Qui paie', [
        ['Le conducteur sans ceinture', '135 € et 3 points.', C.points(12, 3, '3 points perdus')], ['Un passager adulte', 'Il paie lui-même 135 €. Pas de points.', C.coches(['Adulte : il paie pour lui'])], ['Un passager de moins de 18 ans', 'C’est le **conducteur** qui paie : 135 € par enfant.', C.coches(['Adulte : il paie pour lui', 'Mineur : le conducteur paie'])]
      ]),
      airbag: images('Et l’airbag ?', [
        ['Il complète la ceinture', 'Il sort à environ 300 km/h. Sans ceinture, je le prends en plein visage.', 'v:airbag'], ['25 centimètres au moins', 'Entre ma poitrine et le volant. Pas de pieds sur le tableau de bord.', 'f:siege']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Clic, je tire, je roule.'], sanction: 'Conducteur sans ceinture : 135 € et 3 points.', source: source('articles R412-1 et R412-2', 'ceinture')
  },
  enfants: {
    titre: 'Transporter un enfant', resume: 'Un siège à sa taille jusqu’à 10 ans, à l’arrière. Dos à la route le plus longtemps possible.',
    films: {
      dix: images('Jusqu’à 10 ans', [
        ['Un siège adapté', 'La ceinture est faite pour un adulte. Sur un petit, elle passe sur le cou et le ventre.', 'f:enfant'], ['Sauf s’il est assez grand', 'Quand la ceinture passe bien sur l’épaule et les hanches, soit environ 1,50 mètre.', 'f:enfant'], ['Chaque enfant mal attaché : 135 €', 'C’est le conducteur qui paie.', C.coches(['Siège homologué R44 ou R129', 'Bien fixé', 'Sangles serrées'])]
      ]),
      avant: images('À l’avant ?', [
        ['Pas avant 10 ans', 'À l’arrière, il est plus loin du choc et de l’airbag.', 'f:enfant'], ['Trois exceptions', 'Il est dans un siège **dos à la route**, il n’y a pas de ceinture ou de place à l’arrière, ou toutes les places arrière sont prises par d’autres enfants de moins de 10 ans.', C.coches(['Siège dos à la route', 'Pas de ceinture derrière', 'Places prises par des enfants'])]
      ]),
      bebe: images('Le siège bébé', [
        ['Dos à la route', 'Dans un choc, tout son dos est retenu. Sa tête est lourde et son cou fragile.', 'f:bebe'], ['Jusqu’à 15 mois au moins', 'C’est la norme i-Size (R129). Plus longtemps, c’est encore mieux.', 'f:bebe'], ['À l’avant : j’éteins l’airbag', 'S’il sort, il frappe le dos du siège avec une force **mortelle**.', 'v:airbag']
      ])
    },
    astuce: ['Pour m’en souvenir', '10 ans, 1 mètre 50, à l’arrière.'], source: source('articles R412-2 et R412-3', 'ceinture')
  },
  gilet: {
    titre: 'Gilet et triangle', resume: 'Le gilet à portée de main, le triangle dans la voiture. Je mets le gilet avant de sortir.',
    films: {
      obligatoire: images('Ce qui doit être à bord', [
        ['Un gilet et un triangle', 'Obligatoires. Sans eux : une amende.', 'f:gilet'], ['L’éthylotest est conseillé', 'Il n’est plus obligatoire, mais il est utile après une soirée.', C.coches(['Gilet : obligatoire', 'Triangle : obligatoire', 'Éthylotest : conseillé'])]
      ]),
      ou: film('Où ranger le gilet', { ...camp, w: 'nuit', vie: 0, v: [['voiture', 'jaune', 0, 30, { lat: 4.4, cl: 'W' }]], o: [['pieton', 0x59606b, 2.6, -26, 200, { arret: 1 }]] }, [
        ['Il est dans le coffre', 'Pour l’attraper, je sors et je marche sur la route, invisible.', 'p', 8, dit({ o0: 'stop:Invisible' })], ['Il est dans la portière', 'Je l’enfile assis. Quand je sors, on me voit à plus de 150 mètres.', 'p', undefined, { img: 'f:gilet' }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je dois pouvoir l’attraper sans détacher ma ceinture.'], source: source('article R416-19', 'equipement')
  },
  /* ---- Aides ---- */
  aides: {
    titre: 'Les aides à la conduite', resume: 'Elles corrigent une erreur, elles ne conduisent pas à ma place. Je reste responsable.',
    films: {
      abs: film('L’ABS', { ...camp, o: [['carton', '', 1.8, -42, 12]] }, [
        ['Un obstacle devant moi', 'Je freine à fond.', 'p', 8], ['Sans ABS, les roues se bloquent', 'La voiture glisse tout droit. Tourner le volant ne sert à rien.', 'd', { moi: [[1.75, 22]] }, { sol: [[.2, 3.3, 24, 43, R, 'Tout droit']] }], ['Avec l’ABS, je peux tourner', 'Il relâche et reprend le frein très vite. **La pédale vibre : c’est normal, je continue d’appuyer à fond.**', 'd', { moi: [[1.4, 28], [-1.2, 38], [-1.6, 46]] }, tr1]
      ]),
      esp: film('L’ESP', { ...camp, vir: [55, 26], axe: 'c' }, [
        ['J’arrive trop vite dans le virage', 'L’avant ou l’arrière commence à glisser.', 'd', 24], ['Il freine une seule roue', 'La bonne, au bon moment : la voiture revient dans sa trajectoire.', 'd', 48, dit({ moi: 'ESP' })], ['Il a ses limites', 'Si je vais vraiment trop vite, je sors de la route quand même.', 'd', undefined, { img: 'v:esp' }]
      ]),
      limiteur: images('Le limiteur', [
        ['Je choisis 80', 'La voiture ne dépasse pas 80, même si j’appuie.', 'f:regul'], ['C’est moi qui accélère', 'Si je lâche la pédale, elle ralentit.', 'f:regul'], ['En cas d’urgence, j’appuie à fond', 'Le limiteur se coupe et je peux accélérer.', 'f:regul']
      ]),
      regulateur: images('Le régulateur', [
        ['Je choisis 110', 'La voiture reste à 110 toute seule. Je n’appuie plus.', 'f:regul'], ['Je freine : il se coupe', 'C’est la façon la plus simple de l’arrêter.', 'f:regul'], ['Pas sous la pluie, ni dans un bouchon', 'Sur l’eau ou la neige, il peut accélérer alors que je glisse.', pneuEau()]
      ]),
      adaptatif: film('Le régulateur adaptatif', { ...A, v: [['voiture', 'rouge', 1, 40]] }, [
        ['Je règle 130 et une distance', 'Un radar mesure l’écart avec la voiture de devant.', 'd', { moi: [[1.75, 8]], 0: [[1.75, 58]] }, { sol: [[.2, 3.3, 11, 54, V, 'Distance gardée']] }], ['Elle ralentit, je ralentis', 'Tout seul. Puis il reprend sa vitesse.', 'd', { moi: [[1.75, 26]], 0: [[1.75, 66]] }, { sol: [[.2, 3.3, 29, 62, V, 'Distance gardée']] }], ['Il ne voit pas tout', 'Une voiture arrêtée ou une moto peuvent lui échapper. Je garde le pied près du frein.', 'p', undefined]
      ]),
      urgence: film('Le freinage automatique', { ...camp, v: [['voiture', 'rouge', 1, 30, { stop: 1 }]] }, [
        ['Je regarde ailleurs', 'Celui de devant s’arrête d’un coup.', 'd', { moi: [[1.75, 10]] }, dit({ 0: 'Arrêtée' })], ['La voiture m’alerte, puis freine', 'Elle évite le choc, ou le rend moins fort.', 'd', { moi: [[1.75, 23]] }, stop('Freinage auto')], ['Je ne compte pas dessus', 'Sous la pluie, face au soleil ou avec une caméra sale, elle peut ne rien voir.', 'p']
      ]),
      ligne: film('L’alerte de ligne', { ...A, w: 'nuit', vie: 0 }, [
        ['Je dérive sans clignotant', 'La voiture croit que je m’endors.', 'd', [[1.9, 14], [2.8, 24]], tr1], ['Un son, ou le volant qui vibre', 'Certaines me remettent doucement au milieu.', 'd', [[2.2, 34], [1.75, 42], [1.75, 50]], stop('Bip')], ['Avec le clignotant, elle se tait', 'Elle comprend que je change de voie exprès.', 'p']
      ]),
      ecall: images('L’appel automatique', [
        ['Un choc grave', 'Les airbags s’ouvrent.', 'v:airbag'], ['La voiture appelle le 112', 'Elle envoie ma position toute seule, même si je ne peux pas parler.', C.tel112], ['Le bouton SOS', 'Près du plafonnier. Je peux aussi l’utiliser pour quelqu’un d’autre. Tous les nouveaux modèles l’ont depuis 2018.', C.tel112]
      ]),
      responsable: film('Qui conduit ?', A, [
        ['La voiture tient sa voie et sa vitesse', 'J’ai l’impression qu’elle conduit.', 'p', 10], ['Une ligne effacée, une caméra sale', 'Et elle se trompe sans prévenir.', 'd', [[1.9, 26], [2.6, 36]], stop('Elle se trompe')], ['C’est moi le conducteur', 'Mains sur le volant, yeux sur la route. En cas d’accident, c’est ma responsabilité.', 'd', [[1.75, 46], [1.75, 56]], va('Je reprends')]
      ]),
      auto: images('La boîte automatique', [
        ['Deux pédales', 'Frein et accélérateur, toujours avec le pied **droit**. Le gauche ne fait rien.', 'f:boite'], ['En D, elle avance toute seule', 'Dès que je lâche le frein, même sans accélérer. À l’arrêt, je garde le pied dessus.', 'f:boite'], ['P, R, N, D', 'P : garé. R : marche arrière. N : point mort. D : j’avance.', 'f:boite']
      ]),
      angle: film('Le détecteur d’angle mort', { ...A, el: 1, v: [['moto', 'noir', 2, -12]] }, [
        ['Une lumière dans mon rétroviseur', 'Quelqu’un est à côté de moi.', 'c', { moi: [[1.75, 14]], 0: [[-1.75, 12.6]] }, dit({ 0: 'Moto' })], ['J’attends', 'Je ne change pas de voie tant qu’elle est allumée.', 'c', { moi: [[1.75, 30]], 0: [[-1.75, 46]] }, stop('J’attends')], ['Éteinte, je tourne quand même la tête', 'Le capteur peut rater un vélo ou une moto rapide.', 'c', { moi: [[.8, 42], [-1.75, 56]], 0: [[-1.75, 90]] }, tr1]
      ])
    },
    astuce: ['Pour m’en souvenir', 'L’aide aide. Le conducteur conduit.'], source: source('sécurité routière et règlement (UE) 2019/2144 sur la sécurité des véhicules', 'guide')
  },
  /* ---- Écologie ---- */
  eco: {
    titre: 'Conduire en consommant moins', resume: 'J’anticipe, je roule souple, je coupe le moteur à l’arrêt. C’est aussi plus sûr.',
    films: {
      souple: film('Rouler souple', { r: 'x', env: 'ville', fx: { S: 'rouge' }, lg: { S: 'feu' } }, [
        ['Le feu est rouge, au loin', 'Accélérer jusqu’au bout puis freiner fort : je brûle du carburant pour rien.', 'p', 28], ['Je lâche l’accélérateur tôt', 'Sans débrayer. Le moteur freine la voiture et ne consomme **presque rien**.', 'c', 17, { dit: { S: 'va:Pied levé' } }], ['J’arrive, il passe au vert', 'Je repars sans m’être arrêté.', 'c', 'passe', { feu: { S: 'vert' }, dit: { S: 'va:Je repars' } }]
      ]),
      gestes: images('Les bons gestes', [
        ['Je passe les vitesses tôt', 'Le moteur tourne lentement, il boit moins.', C.coches(['Vitesses passées tôt'])], ['Je regarde loin', 'Moins de freinages, donc moins de reprises.', C.coches(['Vitesses passées tôt', 'J’anticipe'])], ['Une conduite nerveuse coûte 20 % de plus', 'En ville, pour gagner à peine une ou deux minutes. Et j’use mes freins et mes pneus.', barres([['Conduite souple', 100, C.V], ['Conduite nerveuse', 120, C.R]])]
      ]),
      arret: images('Moteur au ralenti', [
        ['Plus de 10 secondes ?', 'Le couper consomme moins que le laisser tourner.', C.cle], ['Laisser tourner garé est interdit', '135 €. Ça pollue pour rien, surtout devant une école.', C.cle]
      ]),
      vitesse: images('120 au lieu de 130', [
        ['Sur 500 kilomètres', 'J’économise de 1 à 3 litres.', barres([['À 130 : 3 h 51', 231, C.R], ['À 120 : 4 h 10', 250, C.V]], ' min')], ['Je perds moins de 20 minutes', 'Et je m’arrête plus court en cas de danger.', barres([['À 130 : 3 h 51', 231, C.R], ['À 120 : 4 h 10', 250, C.V]], ' min')]
      ]),
      coffre: film('Un coffre de toit vide', { ...A, moi: ['voiture', 'bleu', { coffre: 1 }] }, [
        ['Les vacances sont finies', 'Il est resté sur le toit.', { p: [-4.5, 2.7, 4], v: [1.7, .7, 0], f: 40 }, 0], ['L’air pousse dessus', 'Même vide : **10 à 20 %** de carburant en plus. Je le démonte.', 'd', 40, stop('+ 10 à 20 %')]
      ]),
      clim: images('La climatisation', [
        ['Elle consomme', 'Surtout en ville, quand la voiture est brûlante.', C.air], ['J’ouvre d’abord les vitres', 'Une minute, pour chasser l’air chaud. Puis je règle quelques degrés sous la température de dehors.', barres([['Dehors', 32, C.R], ['Dans la voiture', 27, C.V]], ' °C')]
      ]),
      electrique: images('La voiture électrique', [
        ['Je ralentis : elle se recharge', 'Le moteur tourne à l’envers et produit de l’électricité.', prise], ['J’anticipe', 'Plus je lève le pied tôt, plus je récupère. Freiner fort gaspille cette énergie.', prise]
      ]),
      court: images('Les petits trajets', [
        ['Moteur froid, moteur gourmand', 'Sur les premiers kilomètres, une voiture consomme et pollue beaucoup plus.', barres([['1er kilomètre, moteur froid', 145, C.R], ['Moteur chaud', 100, C.V]])], ['Un trajet en ville sur deux fait moins de 3 kilomètres', 'À pied ou à vélo, c’est souvent aussi rapide, et je ne cherche pas de place.', C.coches(['À pied', 'À vélo', 'En bus'])]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je conduis comme si je n’avais plus de freins : j’anticipe.'], source: ['ADEME, conseils d’éco-conduite', 'Sécurité routière, guide du bon conducteur', 'https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_guide_bon_conducteur-exe_bd.pdf']
  },
  air: {
    titre: 'Pollution et partage', resume: 'La vignette Crit’Air dit combien ma voiture pollue. Dans certaines villes, elle décide si je peux entrer.',
    films: {
      crit: images('La vignette', [
        ['Un numéro de 0 à 5', 'Verte pour l’électrique, puis 1, 2, 3, 4, 5. Plus le chiffre est grand, plus la voiture pollue.', 'f:crit'], ['Les plus anciennes n’en ont pas', 'Elles sont « non classées ».', 'f:crit'], ['3,85 € sur le site officiel', 'Je me méfie des copies de site, qui la vendent bien plus cher.', C.carte('Certificat qualité de l’air', ['3,85 €', 'port compris'], C.V)]
      ]),
      coller: images('Où la coller', [['À l’intérieur, en bas à droite', 'Vu depuis mon siège. Sur un verre propre et sec : elle ne se recolle pas.', crit], ['On doit la lire de dehors', 'Sinon, c’est comme si je ne l’avais pas.', crit]]),
      pic: images('Un pic de pollution', [
        ['L’air est mauvais ce jour-là', 'Pas de vent, il fait chaud ou très froid.', 'p:B14_70'], ['Le préfet peut baisser les vitesses', 'Souvent 20 km/h de moins. C’est affiché sur les panneaux lumineux, et c’est obligatoire.', 'p:B14_70'], ['Et interdire certaines voitures', 'Les plus polluantes, selon leur vignette.', 'f:crit']
      ]),
      covoiturage: film('Une voie pour ceux qui partagent', { ...A, el: 2, losange: 1, v: [['voiture', 'rouge', 1, 26, { stop: 1 }], ['voiture', 'gris', 1, 33, { stop: 1 }], ['voiture', 'noir', 1, 40, { stop: 1 }]] }, [
        ['Un losange blanc au sol', 'Sur la voie de gauche. Un panneau dit combien il faut être : 2 ou 3 et plus.', 'p', 6], ['Nous sommes deux, j’y ai droit', 'Les bus et les taxis aussi. Seul, je n’y vais pas : 135 €.', 'd', { moi: [[-3.4, 20], [-5.25, 30], [-5.25, 56]] }, tr1], ['À plusieurs, tout le monde gagne', 'Moins de voitures, et on partage l’essence et le péage.', 'd', { moi: [[-5.25, 90]] }]
      ]),
      megot: images('Par la fenêtre', [
        ['Un mégot, un papier, un gobelet', 'C’est interdit, avec une amende de 135 €.', C.coches(['Un sac dans la voiture', 'Une poubelle à l’aire'])], ['Un mégot peut tuer', 'Il déclenche un feu de forêt, ou brûle le motard qui me suit.', C.coches(['Un sac dans la voiture', 'Une poubelle à l’aire'])]
      ]),
      silence: film('Une voiture sans bruit', { ...ville, zb: 26, o: [['pieton', 'orange', 4.6, -27.5, 90, { tel: 1 }]] }, [
        ['Je roule en électrique, à 20', 'On ne m’entend presque pas.', 'p', 8], ['Il ne m’a pas entendu', 'Beaucoup de gens traversent à l’oreille. Une personne aveugle ne fait que ça.', 'c', { moi: [[1.75, 18]], o0: [[-4.6, -27.5]] }, dit({ moi: 'stop:Je m’arrête', o0: 'va:1' })], ['Je redouble d’attention', 'Les modèles récents émettent un petit son à basse vitesse. Ça ne suffit pas toujours.', 'c']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Petit chiffre, petit nuage.'], source: source('articles L318-1, R318-2 et R411-19', 'critair')
  }
};
function pneuEau() { return { nom: 'Un pneu qui flotte sur l’eau', svg: svg(320, 180, re(0, 142, 320, 38, '#5b616b') + re(0, 122, 320, 20, '#7db4ea') + ro(170, 72, 50, C.N) + ro(170, 72, 26, '#c9ced6') + tr('M112 132h116', C.R, 5) + t(170, 170, 'Le pneu ne touche plus la route', { s: 15, f: '#fff' })) }; }
