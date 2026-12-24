'use client';
import { ETAPES } from '../moteur/data/cours.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { aRevoir } from '../lib/series.js';
import { pl } from '../lib/textes.js';
import Lancer from './Lancer.jsx';
import { Liste, Rangee } from './Liste.jsx';
import Titre from './Titre.jsx';
export default function Series() {
  const { pret } = useEtat(), B = useBanque(), la = pret && B, n = la ? aRevoir(B).length : 0;
  return <div className="page"><Titre intro="Des séries de 10 questions, corrigées une par une. Les questions ratées reviennent après 1, 3, 7 puis 16 jours.">S’entraîner</Titre>
    <div className="direction vedette">{n ? <div><h2>Mes erreurs</h2><p>{pl(n, 'question')} à revoir maintenant.</p></div> : <div><h2>Série mélangée</h2><p>10 questions de tous les thèmes.</p></div>}<Lancer type={n ? 'revoir' : 'serie'}>{n ? 'Réviser' : 'Commencer'}</Lancer></div>
    <div className="large2"><ul className="liste-g">{n ? <Rangee type="serie" ico="series" titre="Série mélangée" note="10 questions de tous les thèmes" /> : <Rangee type="revoir" ico="rejouer" titre="Mes erreurs" note="Elles s’ajoutent ici toutes seules" valeur="Aucune" disabled />}
      <Rangee type="croix" ico="croisement" titre="Carrefours 3D" note="10 intersections, jamais les mêmes" /></ul></div>
    <Liste titre="Par thème" className="large2">{ETAPES.map(e => { const L = la ? B.deTheme(e.id) : null, k = L?.filter(q => E.su(q.id)).length ?? 0; return <Rangee key={e.id} type="serie" args={{ t: e.id }} titre={e.titre} valeur={L ? `${k} / ${L.length}` : '\u00a0'} />; })}</Liste><p className="petit doux sous-liste">À droite : les questions réussies, sur le total du thème.</p></div>;
}
