'use client';
import { ETAPES } from '../moteur/data/cours.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { aRevoir } from '../lib/series.js';
import { pl } from '../lib/textes.js';
import Insigne from './Insigne.jsx';
import Lancer from './Lancer.jsx';
import Titre from './Titre.jsx';
export default function Series() {
  const { pret } = useEtat(), B = useBanque(), la = pret && B, n = la ? aRevoir(B).length : 0;
  return <div className="page"><Titre intro="Des séries de 10 questions, corrigées une par une. Les questions ratées reviennent après 1, 3, 7 puis 16 jours.">S’entraîner</Titre>
    <div className="defis">
      <div className={'defi' + (n ? ' une-f' : '')}><Insigne n="revoir" /><div><h2>Mes erreurs</h2><p>{n ? `${pl(n, 'question')} à revoir maintenant.` : 'Rien à revoir. Elles s’ajoutent ici toutes seules.'}</p></div><Lancer type="revoir" disabled={!n}>Réviser</Lancer></div>
      <div className="defi"><Insigne n="serie" /><div><h2>Série mélangée</h2><p>10 questions de tous les thèmes.</p></div><Lancer type="serie">Commencer</Lancer></div>
      <div className="defi"><Insigne n="croix" /><div><h2>Carrefours 3D</h2><p>10 intersections nouvelles à chaque fois, avec l’ordre de passage.</p></div><Lancer type="croix">Commencer</Lancer></div>
    </div>
    <section><h2>Par thème</h2><div className="lecons">{ETAPES.map(e => { const L = la ? B.deTheme(e.id) : null, k = L?.filter(q => E.su(q.id)).length ?? 0; return <Lancer key={e.id} type="serie" args={{ t: e.id }} className="theme"><span>{e.titre}</span><b>{L ? `${k} / ${L.length}` : '\u00a0'}</b><i className="fil"><i style={{ width: L ? `${100 * k / L.length}%` : 0 }} /></i></Lancer>; })}</div><p className="petit doux">Le compteur montre les questions réussies sur le total du thème.</p></section></div>;
}
