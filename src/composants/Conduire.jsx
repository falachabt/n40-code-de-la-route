'use client';
import Link from 'next/link';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { pl, typo } from '../lib/textes.js';
import { FACONS, MODULES_BIENTOT, MODULES_PRETS, PRETES, essai, etatDe, lienModule, lienVolant, module, reussie, suivante, trouver } from '../lib/conduite.js';
import { SLUG_LECON } from '../lib/adresses.js';
import { LECONS } from '../moteur/data/cours.js';
import Ico from './Ico.jsx';
import { Liste, Rangee } from './Liste.jsx';
import Titre from './Titre.jsx';

export function Facon() {
  const { etat } = useEtat(), f = etat.reg.facon ?? 'code';
  return <fieldset className="facon"><legend>Ce que tu travailles</legend><div className="rang">{Object.entries(FACONS).map(([k, [n]]) => <button key={k} type="button" className="puce" aria-pressed={f === k} onClick={() => E.regler({ facon: k })}>{n}</button>)}</div><p className="petit doux">{FACONS[f][1]}</p></fieldset>;
}
/* Les leçons que les fautes du dernier essai renvoient à relire. */
export function ARelire({ ids }) {
  const { pret, etat } = useEtat(); if (!pret) return null;
  const x = ids.map(id => [id, essai(etat, id)]).filter(([, x]) => x?.l?.length).sort((a, b) => b[1].t - a[1].t)[0], L = x ? x[1].l.map(a => LECONS.find(l => SLUG_LECON[l.id] === a)).filter(Boolean) : [];
  return L.length ? <Liste titre="À revoir après ton dernier essai">{L.map(l => <Rangee key={l.id} href={'/cours/' + SLUG_LECON[l.id]} ico="cours" titre={typo(l.titre)} note={`Faute commise dans « ${trouver(x[0])?.titre ?? 'ta conduite'} »`} />)}</Liste> : null;
}
export default function Conduire() {
  const { pret, etat } = useEtat(), f = etat.reg.facon ?? 'code', s = suivante(etat, f), fait = PRETES.filter(x => reussie(etat, x.id)).length, p = pret ? etat.conduite.p : null;
  return <div className="page"><Titre intro="Des situations courtes, au volant. À la manette, au clavier ou avec les doigts. Chaque faute retire les points du vrai barème, et te renvoie à la bonne leçon." extra={PRETES.length > 0 && <span className="compte selon-etat">{fait} / {PRETES.length}</span>}>Conduire</Titre>
    {s ? <div className="direction vedette selon-etat"><div><h2>{typo(s.titre)}</h2><p>{typo(s.but)}</p><p className="petit">{module(s.module).titre}{p && (p.pts ? `. Permis : ${pl(p.pts, 'point')}` : `. Permis perdu : tu repars avec ${p.prob ? 6 : 12} points`)}</p></div><Link className="pan" href={lienVolant(s, f, '/conduire')}>{essai(etat, s.id) ? 'Réessayer' : 'Rouler'}</Link></div>
      : <div className="direction vedette"><div><h2>Conduite libre</h2><p>{PRETES.length ? 'Tu as tout réussi. ' : ''}Choisis le lieu, le temps et l’heure.</p></div><Link className="pan" href={lienVolant(null, null, '/conduire')}>Rouler</Link></div>}
    {PRETES.length > 0 && <Facon />}
    {MODULES_PRETS.length > 0 && <Liste titre="Modules" className="large2">{MODULES_PRETS.map(m => { const L = m.situations.filter(x => x.pret), n = L.filter(x => reussie(etat, x.id)).length; return <Rangee key={m.id} href={lienModule(m.id)} titre={typo(m.titre)} note={m.resume} valeur={`${n} / ${L.length}`} ton={n === L.length ? 'bon' : ''} />; })}</Liste>}
    <ARelire ids={PRETES.map(x => x.id)} />
    {s && <Liste titre="Autrement"><Rangee href={lienVolant(null, null, '/conduire')} ico="volant" titre="Conduite libre" note="Le lieu, le temps et l’heure que tu veux" /></Liste>}
    {MODULES_BIENTOT.length > 0 && <Liste titre="Bientôt" className="large2 serree">{MODULES_BIENTOT.map(m => <Rangee key={m.id} href={lienModule(m.id)} titre={typo(m.titre)} valeur={pl(m.situations.length, 'situation')} />)}</Liste>}</div>;
}
export function ModuleConduite({ id }) {
  const { pret, etat } = useEtat(), m = module(id), f = etat.reg.facon ?? 'code', pretes = m.situations.filter(s => s.pret), bientot = m.situations.filter(s => !s.pret);
  // Les leçons les plus citées du module : une liste de quinze n'aiderait personne à choisir.
  const cite = {}; for (const s of m.situations) s.lecons.forEach((l, i) => { cite[l] = (cite[l] ?? 0) + (i ? 1 : 2); }); const lecons = Object.entries(cite).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([l]) => LECONS.find(x => x.id === l));
  const ligne = s => <><span className="corps"><span className="mots"><b>{typo(s.titre)}</b><small>{typo(s.but)}</small></span><span className={'valeur' + (pret && reussie(etat, s.id) ? ' bon' : '')}>{(pret && etatDe(essai(etat, s.id))) || (s.facons.includes(f) ? `${s.minutes} min` : FACONS[s.facons[0]][0])}</span></span></>;
  return <div className="page"><p className="fil-retour"><Link href="/conduire">Conduire</Link></p><Titre intro={typo(m.resume)}>{typo(m.titre)}</Titre>
    {pretes.length > 0 && <><Facon /><Liste titre="Situations" className="large2">{pretes.map(s => <li key={s.id}><Link className="rangee" href={lienVolant(s, f, lienModule(id))}>{ligne(s)}<Ico n="chevron" className="chev" /></Link></li>)}</Liste></>}
    <ARelire ids={pretes.map(s => s.id)} />
    {lecons.length > 0 && <Liste titre="Les leçons qui vont avec">{lecons.map(l => <Rangee key={l.id} href={'/cours/' + SLUG_LECON[l.id]} ico="cours" titre={typo(l.titre)} valeur={pret && etat.lecons[l.id] ? 'Validée' : null} ton="bon" />)}</Liste>}
    {bientot.length > 0 && <section className="groupe"><h2>Bientôt</h2><ul className="bientot">{bientot.map(s => <li key={s.id}>{typo(s.titre)}</li>)}</ul></section>}</div>;
}
