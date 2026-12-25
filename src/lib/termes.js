/* Les mots que l'on ne connaît pas forcément, et la petite image qui les suit dans les cours et les explications.
   Un terme : [code, nom, image ou images (src/lib/symboles.js), expression qui le reconnaît partout, ou rien s'il dépend de la carte].
   Le détail montré quand on appuie est dans termes-details.js, avec le même code. Dans une expression, une espace vaut aussi l'espace insécable. */
const LISTE = [
  // Feux
  ['croisement', 'Feux de croisement', 'v:croisement', 'feux? de croisement'],
  ['route', 'Feux de route', 'v:route', 'feux? de route|pleins phares'],
  ['position', 'Feux de position', 'v:position', 'feux? de position'],
  ['brouAR', 'Feux de brouillard arrière', 'v:brouAR', 'feux? de brouillard arrière|antibrouillards? arrière|brouillard arrière(?= ?:)'],
  ['brouAV', 'Feux de brouillard avant', 'v:brouAV', 'feux? de brouillard avant|antibrouillards? avant'],
  ['brouillard', 'Feux de brouillard', 'v:brouAV v:brouAR', 'feux? de brouillard|antibrouillards?'],
  ['detresse', 'Feux de détresse', 'v:detresse', 'feux de détresse|warnings?'],
  ['clignotant', 'Clignotant', 'v:clignotant', '(?<!(?:jaune|orange|rouge|vert|feu|flèche|voyant)s? )clignotants?'],
  ['feuxStop', 'Feux stop', 'o:feuxStop', 'feux? stop'],
  ['feuxJour', 'Feux de jour', 'o:feuxJour', 'feux de jour'],
  ['appel', 'Appel de phares', 'v:route', 'appels? de phares'],
  // Voyants et commandes
  ['huile', 'Voyant de pression d’huile', 'v:huile', 'pression d’huile|voyant d’huile|voyant de l’huile'],
  ['temp', 'Voyant de température', 'v:temp', 'voyant de température'],
  ['batterie', 'Voyant de batterie', 'v:batterie', 'voyant (?:de )?(?:la )?batterie'],
  ['frein', 'Voyant de frein', 'v:frein', 'voyant (?:de |des )?freins?'],
  ['moteur', 'Voyant moteur', 'v:moteur', 'voyant (?:du )?moteur'],
  ['pneu', 'Voyant de pression des pneus', 'v:pneu', 'voyant (?:de )?(?:pression des )?pneus?'],
  ['carburant', 'Voyant de carburant', 'v:carburant', 'voyant de carburant|réserve de carburant'],
  ['ceinture', 'Voyant de ceinture', 'v:ceinture', 'voyant (?:de )?(?:la )?ceinture'],
  ['voyantAirbag', 'Voyant d’airbag', 'v:airbag', 'voyant (?:d’|de l’)airbag'],
  ['airbag', 'Airbag', 'v:airbagB', 'airbags?'],
  ['prechauffage', 'Voyant de préchauffage', 'v:prechauffage', 'préchauffage'],
  ['abs', 'ABS', 'v:abs', 'ABS'],
  ['esp', 'ESP', 'v:esp', 'ESP'],
  ['freinMain', 'Frein à main', 'v:freinMain', 'freins? à main'],
  ['regul', 'Régulateur de vitesse', 'v:regul', 'régulateurs?(?: de vitesse)?(?: adaptatif)?'],
  ['limit', 'Limiteur de vitesse', 'v:limit', 'limiteurs?(?: de vitesse)?'],
  ['essuie', 'Essuie-glaces', 'v:essuie', 'essuie-glaces?'],
  ['lave', 'Lave-glace', 'v:lave', 'lave-glaces?'],
  ['clim', 'Climatisation', 'v:clim', 'climatisation'],
  ['embrayage', 'Pédale d’embrayage', 'o:embrayage', 'embrayage'],
  ['pedFrein', 'Pédale de frein', 'o:pedFrein', 'pédale de frein'],
  ['accelerateur', 'Pédale d’accélérateur', 'o:accelerateur', '(?<!relâché l’)accélérateur'],
  ['pointMort', 'Point mort', 'o:pointMort', 'point mort'],
  // Panneaux
  ['cedez', 'Cédez-le-passage', 'p:AB3a', 'cédez.le.passage'],
  ['giratoire', 'Carrefour à sens giratoire', 'p:AB25', '(?:carrefours? )?(?:à )?sens giratoire|giratoires?'],
  ['sensInterdit', 'Sens interdit', 'p:B1', 'sens interdit'],
  ['prioritaire', 'Route prioritaire', 'p:AB6', 'losange jaune'],
  ['finPriorite', 'Fin de route prioritaire', 'p:AB7', 'losange (?:jaune )?barré'],
  ['zone30', 'Zone 30', 'p:B30', 'zones? 30'],
  ['rencontre', 'Zone de rencontre', 'p:B52', 'zones? de rencontre'],
  ['pietonne', 'Aire piétonne', 'p:B54', 'aires? piétonnes?'],
  ['zfe', 'Zone à faibles émissions', 'p:B56', '[Zz]ones? à faibles émissions|ZFE'],
  ['passageNiveau', 'Passage à niveau', 'p:A7', 'passages? à niveau'],
  ['pontMobile', 'Pont mobile', 'p:A6', 'ponts? mobiles?'],
  ['ralentisseur', 'Ralentisseur', 'p:A2b', 'ralentisseurs?|dos d’âne'],
  ['chaines', 'Chaînes à neige', 'p:B26', 'chaînes?(?: à neige)?'],
  ['piste', 'Piste ou bande cyclable', 'p:C113', '(?:pistes?|bandes?) cyclables?'],
  ['voieBus', 'Voie de bus', 'p:B27a', 'voies? (?:de )?bus'],
  ['horsAgglo', 'Hors agglomération', 'p:EB20', 'hors agglomération'],
  ['agglo', 'Agglomération', 'p:EB10', '(?<!sortie d’)agglomération'],
  ['piquet', 'Piquet d’un agent de chantier', 'p:K10', 'piquet'],
  // Marquages et parties de la route
  ['discontinue', 'Ligne discontinue', 'o:discontinue', 'lignes? discontinues?'],
  ['continue', 'Ligne continue', 'o:continue', 'lignes? continues?'],
  ['zebras', 'Zébras', 'o:zebras', 'zébras?'],
  ['rabattement', 'Flèches de rabattement', 'o:rabattement', 'flèches? de rabattement'],
  ['sas', 'Sas vélo', 'o:sas', 'sas vélos?'],
  ['bau', 'Bande d’arrêt d’urgence', 'o:bau', 'bandes? (?:d’arrêt )?d’urgence'],
  ['insertion', 'Voie d’insertion', 'o:insertion', 'voies? (?:d’insertion|d’accélération)'],
  ['sortie', 'Voie de décélération', 'o:sortie', 'voies? de décélération'],
  ['separees', 'Chaussées séparées', 'o:separees', 'chaussées séparées'],
  ['glissiere', 'Glissière de sécurité', 'o:glissiere', 'glissières?(?: de sécurité)?'],
  ['borneSos', 'Borne orange', 'o:borneSos', 'bornes? oranges?|bornes? d’appel(?: d’urgence)?'],
  ['angleMort', 'Angle mort', 'o:angleMort', 'angles? morts?'],
  // Objets
  ['gilet', 'Gilet de haute visibilité', 'o:gilet', 'gilets?(?: de haute visibilité| jaunes?| rétroréfléchissants?)?'],
  ['ethylotest', 'Éthylotest', 'o:ethylotest', 'éthylotests?'],
  ['extincteur', 'Extincteur', 'o:extincteur', 'extincteurs?'],
  ['disqueA', 'Disque « A »', 'o:disqueA', 'disque « ?A ?»|« ?A ?»(?: rouge)?'],
  ['critair', 'Vignette Crit’Air', 'o:critair', '(?:vignettes? )?Crit’Air'],
  ['tpmsf', 'Marquage 3PMSF', 'o:tpmsf', '3PMSF'],
  ['gyrophare', 'Gyrophare', 'o:gyroO', 'gyrophares?(?: oranges?)?'],
  ['feuBleu', 'Feu bleu', 'o:gyroB', 'feux? bleus?'],
  ['lunette', 'Lunette arrière', 'o:lunette', 'lunette arrière'],
  ['usure', 'Témoin d’usure', 'o:usure', 'témoins? d’usure'],
  ['plaquettes', 'Plaquettes de frein', 'o:plaquettes', 'plaquettes?(?: de freins?)?'],
  ['amortisseur', 'Amortisseurs', 'o:amortisseur', 'amortisseurs?'],
  ['essieu', 'Essieu', 'o:essieu', 'essieux?'],
  ['coffreToit', 'Coffre de toit', 'o:coffre', 'coffres? de toit'],
  ['dae', 'Défibrillateur', 'o:dae', 'défibrillateurs?'],
  ['garrot', 'Garrot', 'o:garrot', 'garrots?'],
  // Reconnus seulement là où CARTES les place : le mot seul voudrait dire autre chose ailleurs
  ['stop', 'Stop', 'p:AB4'], ['triangle', 'Triangle de présignalisation', 'o:triangle'], ['borneRecharge', 'Place de recharge', 'p:CE15h'],
  ['disqueBleu', 'Disque de stationnement', 'o:disqueBleu'], ['telepeage', 'Télépéage', 'p:C64d'], ['routeReservee', 'Route à accès réglementé', 'p:C107'],
  ['borneTunnel', 'Borne d’appel', 'p:CE2a'], ['buee', 'Air chaud sur le pare-brise', 'v:buee'], ['sos', 'Bouton SOS', 'v:sos'], ['retroAngle', 'Alerte d’angle mort', 'v:retroAngle'],
  ['levierP', 'Levier sur P', 'o:levierP'], ['rondE', 'Essence', 'o:rondE'], ['carreB', 'Gazole', 'o:carreB'],
  ['medicJ', 'Médicament, niveau 1', 'o:medicJ'], ['medicO', 'Médicament, niveau 2', 'o:medicO'], ['medicR', 'Médicament, niveau 3', 'o:medicR'],
  ['formeDanger', 'Panneau de danger', 'o:formeDanger'], ['formeInterdit', 'Panneau d’interdiction', 'o:formeInterdit'], ['formeOblige', 'Panneau d’obligation', 'o:formeOblige'], ['formeInfo', 'Panneau d’indication', 'o:formeInfo'],
  ['prochaine', 'Priorité à la prochaine intersection', 'p:AB2'], ['aDroite', 'Priorité à droite', 'p:AB1'], ['jeCede', 'Je cède en face', 'p:B15'], ['jePasse', 'Je passe d’abord', 'p:C18'],
  ['avantPanneau', 'Tourner avant le panneau', 'p:B21-1'], ['apresPanneau', 'Tourner à la prochaine intersection', 'p:B21c1'], ['contourner', 'Contourner par ce côté', 'p:B21a1'],
  ['stationInterdit', 'Stationnement interdit', 'p:B6a1'], ['arretInterdit', 'Arrêt et stationnement interdits', 'p:B6d'], ['distance', 'Distance', 'p:M1'], ['etendue', 'Étendue', 'p:M2'],
  ['temporaire', 'Danger temporaire', 'p:AK14'], ['feuxChantier', 'Feux de chantier', 'p:AK17'], ['cone', 'Cône', 'p:K5a'], ['balise', 'Balise', 'p:K5c'], ['barriere', 'Barrière de chantier', 'p:K2'], ['chevrons', 'Chevrons', 'p:K8'],
  ['avecBarrieres', 'Passage à niveau avec barrières', 'p:A7'], ['sansBarriere', 'Passage à niveau sans barrière', 'p:A8'],
  ['hauteur', 'Hauteur limitée', 'p:B12'], ['largeur', 'Largeur limitée', 'p:B11'], ['poids', 'Poids limité', 'p:B13'],
  ['stopSol', 'Ligne de stop', 'o:ligneStop'], ['cedezSol', 'Ligne de cédez-le-passage', 'o:ligneCedez'], ['triBlancs', 'Triangles d’un ralentisseur', 'o:triBlancs'],
  ['jauneC', 'Ligne jaune continue', 'o:jauneC'], ['jauneD', 'Ligne jaune discontinue', 'o:jauneD'],
  ['dirAuto', 'Direction par l’autoroute', 'p:D_AUTO'], ['dirVert', 'Direction d’un grand itinéraire', 'p:D_VERT'], ['dirBlanc', 'Direction proche', 'p:D_BLANC'], ['dirJaune', 'Direction temporaire', 'p:KD22D'], ['cartRouge', 'Cartouche rouge', 'p:E42'], ['cartJaune', 'Cartouche jaune', 'p:E43'],
  ['maximum', 'Vitesse maximale', 'p:B14'], ['minimum', 'Vitesse minimale', 'p:B25'], ['conseil', 'Vitesse conseillée', 'p:C4a']
];

/* Dans une carte précise, « leçon|titre », ou dans l'explication d'une question, son identifiant : [les mots exacts, le terme]. Un même mot peut y avoir un autre sens que d'habitude.
   Troisième élément : ce qui doit suivre le mot, pour viser la bonne place. Mot vide : terme à ne pas illustrer dans cette carte. */
const CARTES = {
  'L1|La forme parle en premier': [['Triangle', 'formeDanger'], ['Rond rouge', 'formeInterdit'], ['Rond bleu', 'formeOblige'], ['Carré bleu', 'formeInfo']],
  'L1|Même chiffre, trois règles': [['rond rouge', 'maximum'], ['rond bleu', 'minimum'], ['carré bleu', 'conseil']],
  'L1|Les couleurs des directions': [['Bleu', 'dirAuto'], ['Vert', 'dirVert'], ['Blanc', 'dirBlanc'], ['Jaune', 'dirJaune']],
  'L1|Le numéro de la route': [['Cartouche rouge', 'cartRouge'], ['Jaune', 'cartJaune']],
  'L1|Entrer et sortir d’une ville': [['Le nom bordé de rouge', 'agglo'], ['Le nom barré', 'horsAgglo']],
  'L1|Où commence la règle ?': [['panneau de danger', 'formeDanger'], ['interdiction', 'formeInterdit'], ['obligation', 'formeOblige']],
  'L2|Deux lignes côte à côte': [['Discontinue', 'discontinue']],
  'L2|Les marques en travers de ma voie': [['Ligne large et pleine', 'stopSol'], ['stop', 'stop'], ['Pointillés larges', 'cedezSol'], ['Triangles blancs', 'triBlancs']],
  'L2|Les lignes jaunes au bord': [['Continue', 'jauneC'], ['Discontinue', 'jauneD']],
  'L3|Stop': [['Stop', 'stop']],
  'L3|Quand je suis prioritaire': [['flèche noire', 'prochaine'], ['losange jaune', 'prioritaire']],
  'L3|La croix et le losange barré': [['Triangle avec une croix', 'aDroite']],
  'L3.g4jlg0': [['flèche noire', 'prochaine']], 'L4.1a8jdzp': [['', 'cedez']], 'L8.k47vlt': [['Ligne jaune discontinue', 'jauneD'], ['Ligne continue', 'jauneC']], 'R3.ekg780': [['borne', 'borneSos']], 'R4.dsc5ec': [['barrière dessinée', 'avecBarrieres'], ['locomotive', 'sansBarriere'], ['', 'passageNiveau']],
  'L5|Le reconnaître': [['Triangle avec trois flèches', 'giratoire']],
  'L7|Où c’est interdit': [['passage à niveau sans barrière', 'sansBarriere']],
  'L7|Croiser dans un passage étroit': [['Flèche rouge', 'jeCede'], ['Flèche blanche', 'jePasse']],
  'L7|Les flèches des ronds bleus': [['Flèche vers le côté', 'avantPanneau'], ['Flèche coudée', 'apresPanneau'], ['Flèche en biais', 'contourner']],
  'L9|Fond jaune : c’est provisoire': [['triangle jaune', 'temporaire']],
  'L9|Une seule voie pour deux': [['triangle avec trois feux', 'feuxChantier']],
  'L9|Cônes, balises, barrières': [['Cônes', 'cone'], ['balises', 'balise'], ['barrières', 'barriere'], ['chevrons', 'chevrons']],
  'L8|Une barre, deux barres': [['Une barre', 'stationInterdit', ' :'], ['Une croix', 'arretInterdit']],
  'L8|Le disque': [['Le disque', 'disqueBleu']],
  'L8|La place de recharge': [['place de recharge', 'borneRecharge']],
  'L8|Le petit panneau du dessous': [['Une distance seule', 'distance'], ['deux flèches', 'etendue']],
  'C2|Trois couleurs sur les boîtes': [['Jaune', 'medicJ'], ['Orange', 'medicO'], ['Rouge', 'medicR']],
  'C2|Un nouveau traitement': [['niveau jaune', 'medicJ']],
  'C2|À retenir': [['Rouge sur la boîte', 'medicR']],
  'R1|Le brouillard': [['Feux de croisement', 'croisement'], ['de brouillard', 'brouillard']],
  'R1|Avant ou arrière ?': [['Avant', 'brouAV', ' :'], ['Arrière', 'brouAR', ' :']],
  'R2|Trois portées': [['Croisement', 'croisement'], ['Route', 'route'], ['Position', 'position']],
  'R2|À retenir': [['Croisement', 'croisement'], ['route', 'route']],
  'R3|En panne': [['Détresse', 'detresse'], ['triangle', 'triangle']],
  'R3|Le péage': [['« t » jaune', 'telepeage']],
  'R3|Qui n’a pas le droit d’entrer': [['voiture blanche', 'routeReservee']],
  'R4|Barrière ou locomotive': [['Barrière dessinée', 'avecBarrieres'], ['Locomotive', 'sansBarriere']],
  'R4|Bouchon ou panne dans un tunnel': [['borne', 'borneTunnel']],
  'R4|Trop haut, trop large, trop lourd': [['Pointes en haut et en bas', 'hauteur'], ['Pointes sur les côtés', 'largeur'], ['« t »', 'poids']],
  'D3|4 points': [['Stop', 'stop']], 'D3|À retenir': [['Stop', 'stop']],
  'A1|Protéger': [['Détresse', 'detresse'], ['Triangle', 'triangle']], 'A1|À retenir': [['Triangle', 'triangle']],
  'P2|Boîte manuelle, boîte automatique': [['levier sur P', 'levierP']],
  'P1|Charger pour partir': [['Lunette cachée', 'lunette']],
  'M1|Huile': [['Huile', 'huile']], 'M1|Température': [['Température', 'temp']], 'M1|Freins et batterie': [['Freins', 'frein'], ['batterie', 'batterie']],
  'M1|Moteur et pneus': [['Moteur', 'moteur'], ['pneus', 'pneu']], 'M1|Ceinture et airbag': [['Ceinture', 'ceinture'], ['airbag', 'voyantAirbag'], ['', 'airbag']],
  'M1|Les feux': [['Croisement', 'croisement'], ['Route', 'route'], ['Brouillard avant', 'brouAV'], ['Brouillard arrière', 'brouAR']],
  'M1|À retenir': [['Huile', 'huile'], ['feux de route', 'route']],
  'M2|Le bon carburant': [['Rond E', 'rondE'], ['Carré B', 'carreB']],
  'M3|Mes feux': [['Position', 'position'], ['croisement', 'croisement'], ['route', 'route'], ['brouillard', 'brouillard'], ['détresse', 'detresse'], ['stop', 'feuxStop']],
  'M3|Brouillard avant': [['Brouillard avant', 'brouAV']], 'M3|Brouillard arrière': [['Brouillard arrière', 'brouAR']], 'M3|Position': [['Position', 'position'], ['croisements', 'croisement']], 'M3|Détresse': [['Détresse', 'detresse']],
  'M3|La buée': [['Air chaud vers le pare-brise', 'buee']],
  'M3|À retenir': [['croisement', 'croisement'], ['Neige ou brouillard', 'brouillard'], ['Détresse', 'detresse']],
  'S1|L’équipement obligatoire': [['triangle', 'triangle']],
  'S2|Alerte de ligne, angle mort': [['Voyant allumé dans le rétroviseur', 'retroAngle']],
  'S2|L’appel d’urgence': [['bouton SOS', 'sos']]
};

const motif = s => s.replace(/ /g, '[ \\u00a0]').replace(/’/g, "[’']");
const echappe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const L = 'A-Za-zÀ-ÖØ-öø-ÿœŒ', mot = (s, o = 'i', suite = '') => new RegExp(`(?<![${L}0-9])(?:${motif(s)})(?![${L}0-9])${suite && `(?=${motif(suite)})`}`, o);
export const TERMES = Object.fromEntries(LISTE.map(([c, nom, i]) => [c, { nom, images: i.split(' ') }]));
const PARTOUT = LISTE.filter(x => x[3]).map(([c, , , re]) => [c, mot(re, /ABS|ESP|ZFE|PMSF|«/.test(re) ? '' : 'i')]);
const ICI = Object.fromEntries(Object.entries(CARTES).map(([k, T]) => [k, T.map(([m, c, suite]) => [c, m && mot(echappe(m), '', suite)])]));

/* Les termes d'un texte sans gras, dans l'ordre : [{ code, a, b }]. « deja » : ceux que la carte a montrés plus haut, à ne pas répéter. */
export function reperer(texte, carte, deja = []) {
  const pris = [], vus = new Set(deja), vues = new Set(deja.map(c => TERMES[c].images.join())), libre = (a, b) => pris.every(p => b <= p.a || a >= p.b);
  for (const T of [ICI[carte] ?? [], PARTOUT]) for (const [code, re] of T) {
    if (vus.has(code) || vues.has(TERMES[code].images.join())) continue;
    if (!re) { vus.add(code); continue; }
    const g = new RegExp(re.source, re.flags + 'g'); let m;
    while ((m = g.exec(texte))) { const a = m.index, b = a + m[0].length; if (!libre(a, b)) continue; pris.push({ code, a, b }); vus.add(code); vues.add(TERMES[code].images.join()); break; }
  }
  return pris.sort((x, y) => x.a - y.a);
}
/* Ceux qu'une carte montre, texte par texte, et ceux que chacun doit taire : le titre d'abord, puis la suite. Une image qui montre déjà ce seul panneau n'a pas besoin de sa copie. */
export function parTexte(carte, textes, visuel) {
  let deja = visuel?.startsWith('p:') && !visuel.includes(' ') ? Object.keys(TERMES).filter(c => TERMES[c].images.join() === visuel) : []; const D = []; let total = 0;
  for (const t of textes) { D.push(deja); const L = reperer(sansGras(t), carte, deja).map(x => x.code); total += L.length; deja = [...deja, ...L]; }
  return { deja: D, total };
}
export const sansGras = s => s.replace(/\*\*/g, '');
