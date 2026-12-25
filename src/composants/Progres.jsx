'use client';
import Link from 'next/link';
import { ETAPES, KM_TOTAL } from '../moteur/data/cours.js';
import { km } from '../moteur/js/parcours.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { avancement, estimation, BADGES } from '../lib/avancement.js';
import { jouables, reussie } from '../lib/conduite.js';
import { avancementConduite, BADGES_CONDUITE } from '../lib/badgesConduite.js';
import { pl, typo } from '../lib/textes.js';
import Barres from './Barres.jsx';
const nombre = n => n.toLocaleString('fr-FR');
/* L'anneau se remplit selon ce qui est fait ; il devient noir une fois le badge gagné. */
const Badges = ({ L, A, gagnes }) => <ul className="badges">{Object.entries(L).map(([k, [s, nom]]) => {
  const [fait, but] = A[k], gagne = !!gagnes[k] || fait >= but, n = Math.min(fait, but), compte = !gagne && but > 1;
  return <li key={k} className={gagne ? 'a' : ''}><i aria-hidden="true" style={compte && n ? { '--part': `${Math.max(3, 100 * n / but)}%` } : undefined}>{s}</i>{typo(nom)}{compte && <small><span aria-hidden="true">{nombre(n)} / {nombre(but)}</span><span className="sr">, {n} sur {but}</span></small>}<span className="sr">{gagne ? ', gagné' : ', à gagner'}</span></li>;
})}</ul>;
export default function Progres() {
  const { pret, etat } = useEtat(), B = useBanque();
  if (!pret || !B) return <div className="page"><div className="titre"><h1>Tes progrès</h1></div><p className="charge">On compte tes kilomètres…</p></div>;
  const X = estimation(B), ex = etat.sess.filter(s => s.type === 'examen').slice(-12), reg = etat.reg, tot = Object.keys(etat.jours).reduce((s, j) => s + E.faitLe(j), 0), suite = E.serieJours(), A = avancement();
  const T = Object.fromEntries(ETAPES.map(e => { const L = B.deTheme(e.id); return [e.id, [L.filter(q => E.su(q.id)).length, L.length]]; }));
  const reste = reg.examen ? Math.round((new Date(reg.examen + 'T12:00') - E.plusJours(0)) / 864e5) : null;
  const roule = Object.keys(etat.conduite.s ?? {}).length, volant = jouables(reg);
  const jours = Array.from({ length: 28 }, (_, i) => { const j = E.jourDe(E.plusJours(i - 27)); return { j, n: E.faitLe(j) }; });
  return <div className="page">
    <div className="titre"><h1>{X.vues < 40 ? 'Tes progrès' : X.score >= 37 ? 'Tu es prêt à passer le code' : X.score >= 35 ? 'Tu y es presque' : 'Continue, ça monte'}</h1></div>
    <div className="but"><p><span>Aujourd’hui</span><span>{E.faitLe(E.jourDe())} / {pl(reg.but, 'réponse')}</span></p><i aria-hidden="true"><i style={{ width: `${Math.min(100, 100 * E.faitLe(E.jourDe()) / reg.but)}%` }} /></i></div>
    <div className="chiffres">
      <div><b>{X.vues < 40 ? '?' : `${X.score} / 40`}</b><span>{X.vues < 40 ? `Réponds à ${40 - X.vues} questions de plus pour voir ton score estimé` : 'score estimé d’après tes réponses'}</span></div>
      <div><b>{km(etat)} km</b><span>sur {KM_TOTAL}</span></div><div><b>{suite}</b><span>{suite > 1 ? 'jours' : 'jour'} de suite</span></div><div><b>{tot}</b><span>{tot > 1 ? 'réponses données' : 'réponse donnée'}</span></div>
      {roule > 0 && volant.length > 0 && <div><b>{volant.filter(s => reussie(etat, s.id)).length} / {volant.length}</b><span>situations réussies au volant</span></div>}
      {reste != null && reste >= 0 && <div><b>J-{reste}</b><span>avant ton examen</span></div>}
    </div>
    <div className="deux"><section><h2>Questions réussies par thème</h2><Barres T={T} /></section>
      <section><h2>Examens blancs</h2>{ex.length ? <div className="histo" role="img" aria-label={`Notes : ${ex.map(s => s.ok).join(', ')} sur 40`}>{ex.map(s => <i key={s.id} className={s.ok >= 35 ? 'ok' : ''} style={{ height: `${Math.max(16, 100 * s.ok / 40)}%` }}>{s.ok}</i>)}</div> : <p className="intro">Aucun examen passé. <Link href="/examens">Faire le premier</Link></p>}
        <h2 className="suivant">28 derniers jours</h2><div className="calendrier" role="img" aria-label="Activité des 28 derniers jours">{jours.map(({ j, n }, i) => <i key={j} className={`${n >= reg.but ? 'b' : n ? 'a' : ''} ${i === 27 ? 'auj' : ''}`} title={`${j.split('-').reverse().join('/')} : ${pl(n, 'réponse')}`} />)}</div><p className="petit doux">Bleu foncé : objectif du jour atteint.</p></section></div>
    <section><h2>Badges du code</h2><Badges L={BADGES} A={A} gagnes={etat.badges} /></section>
    <section><h2>Badges de conduite</h2><Badges L={BADGES_CONDUITE} A={avancementConduite(etat)} gagnes={etat.badges} /></section>
    <p className="petit"><Link href="/compte#reglages">Changer mon objectif, ma date d’examen ou la lecture audio</Link></p></div>;
}
