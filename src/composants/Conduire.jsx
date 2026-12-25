'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { pl, typo } from '../lib/textes.js';
import { BOITES, FACONS, GROUPES, MODULES_BIENTOT, MODULES_PRETS, PRETES, essai, etatDe, jouables, lienModule, lienVolant, module, parcours, promesse, reglage, reussie, suivante, trouver, vue } from '../lib/conduite.js';
import { choisirBoite } from '../lib/badgesConduite.js';
import { SLUG_LECON } from '../lib/adresses.js';
import { LECONS } from '../moteur/data/cours.js';
import Ico from './Ico.jsx';
import { Liste, Rangee } from './Liste.jsx';

/* Une image du jeu. Toutes en 16:9 ; la grande ne sert que sur le premier écran. */
const Vue = ({ id, grande, ...reste }) => <img src={vue(id, grande)} alt={id === 'libre' ? 'Conduite libre, vue du volant' : `Exercice de conduite : ${(trouver(id)?.titre ?? module(id)?.titre ?? id).toLowerCase()}`} {...(grande ? { srcSet: `${vue(id)} 480w, ${vue(id, 1)} 1280w`, sizes: '(max-width: 1240px) 100vw, 1208px', fetchPriority: 'high' } : { loading: 'lazy' })} width={grande ? 1280 : 480} height={grande ? 720 : 270} decoding="async" {...reste} />;
/* La question posée une seule fois, à la première visite : dans le grand panneau de la page, ou juste avant de rouler. */
export function QuelleBoite({ titre: H = 'h2' }) {
  return <><H>Tu apprends sur quelle boîte ?</H><p>Tous les exercices suivent ton choix.</p>{Object.entries({ manuelle: 'Boîte manuelle', auto: 'Boîte automatique' }).map(([k, n]) => <button key={k} type="button" className="pan" onClick={() => choisirBoite(k)}>{n}</button>)}<p className="petit">Tu peux changer quand tu veux sur la page Conduire.</p></>;
}
const Puces = ({ titre, choix, valeur, note, onChange }) => <fieldset className="facon"><legend>{titre}</legend><div className="rang">{Object.entries(choix).map(([k, [n]]) => <button key={k} type="button" className="puce" aria-pressed={valeur === k} onClick={() => onChange(k)}>{n}</button>)}</div><p className="petit doux">{note}</p></fieldset>;
/* Les deux réglages du volant. En automatique, il n'y a pas de gestes à travailler à part : la seconde question disparaît. */
export function Facon() {
  const { etat } = useEtat(), { b, f, choisie } = reglage(etat.reg);
  return choisie ? <div className="facons">
    <Puces titre="Ta boîte de vitesses" choix={BOITES} valeur={b} note={BOITES[b][1]} onChange={choisirBoite} />
    {b === 'manuelle' && <Puces titre="Ce que tu travailles" choix={FACONS} valeur={f} note={FACONS[f][1]} onChange={facon => E.regler({ facon })} />}</div> : null;
}
/* Les leçons que les fautes du dernier essai renvoient à relire. */
export function ARelire({ ids }) {
  const { pret, etat } = useEtat(); if (!pret) return null;
  const x = ids.map(id => [id, essai(etat, id)]).filter(([, x]) => x?.l?.length).sort((a, b) => b[1].t - a[1].t)[0], L = x ? x[1].l.map(a => LECONS.find(l => SLUG_LECON[l.id] === a)).filter(Boolean) : [];
  return L.length ? <Liste titre="À revoir après ton dernier essai" className="large2">{L.map(l => <Rangee key={l.id} href={'/cours/' + SLUG_LECON[l.id]} ico="cours" titre={typo(l.titre)} note={`Faute commise dans « ${trouver(x[0])?.titre ?? 'ta conduite'} »`} />)}</Liste> : null;
}
/* La voiture de la route d'accueil, couchée : elle attend devant le prochain exercice. */
const Voiture = () => <svg viewBox="0 0 46 26" className="auto-ex" aria-hidden="true"><rect x="2" y="2" width="42" height="22" rx="8" fill="#0b4ea2" stroke="#fff" strokeWidth="2" /><path d="M31 6q4 7 0 14l-8-1q-2-6 0-12zM14 7l5 1q-2 5 0 10l-5 1q-2-6 0-12z" fill="#d9e6f7" /></svg>;
/* Le chapitre en cours : ses exercices le long d'une route, dans l'ordre. On arrive sur le prochain. */
function Piste({ L, ici, reg, retour }) {
  const { pret, etat } = useEtat(), z = useRef(null), pousser = s => z.current.scrollBy({ left: s * z.current.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  // Sur ordinateur, l'exercice d'avant reste visible : on voit d'où on vient.
  useEffect(() => { const li = z.current.querySelector('[data-ici]'), la = li && (z.current.clientWidth > 900 && li.previousElementSibling || li); z.current.scrollLeft = la ? la.offsetLeft - z.current.firstElementChild.offsetLeft : 0; }, [pret, ici, reg.boite, reg.facon]);
  return <div className="fil-cadre"><ol className="fil-ex" ref={z}>{L.map((s, i) => { const x = pret ? essai(etat, s.id) : null, ok = !!x?.r, la = s.id === ici; return <li key={s.id} data-ici={la || undefined}><Link href={lienVolant(s, retour)} aria-current={la ? 'step' : undefined}><Vue id={s.vue ?? s.id} /><span className={'jalon-ex' + (ok ? ' ok' : '')}>{la ? <Voiture /> : <i>{ok ? <Ico n="coche" /> : i + 1}</i>}</span><b>{typo(s.titre)}</b><small className={ok ? 'bon' : ''}>{la && !x ? 'À toi de jouer' : etatDe(x) ?? `${s.minutes} min`}</small></Link></li>; })}</ol>
    <div className="pousse-ex"><button type="button" aria-label="Exercices précédents" onClick={() => pousser(-1)}><Ico n="retour" /></button><button type="button" aria-label="Exercices suivants" onClick={() => pousser(1)}><Ico n="fleche" /></button></div></div>;
}
const Avance = ({ n, sur }) => <span className="fait-sur"><i><i style={{ width: `${n / sur * 100}%` }} /></i><em>{n} / {sur}</em></span>;
export default function Conduire() {
  const { pret, etat } = useEtat(), reg = etat.reg, { b, choisie } = reglage(reg), demande = pret && !choisie, s = suivante(etat), p = pret ? etat.conduite.p : null, commence = pret && Object.keys(etat.conduite.s ?? {}).length > 0;
  const m = s ? module(s.module) : MODULES_PRETS[0], choisi = m ? parcours(m.id, reg) : [], L = s && !choisi.some(x => x.id === s.id) ? jouables(reg, m.id) : choisi, rang = L.findIndex(x => x.id === s?.id), faits = id => jouables(reg, id).filter(x => reussie(etat, x.id)).length;
  return <div className="page conduire"><div className="titre"><h1>Prends le volant</h1></div><p className="accroche">Un exercice court, une vraie situation, et chaque faute t’explique la règle.</p>
    <section className="une selon-etat" aria-label="Prochain exercice"><Vue id={s ? s.vue ?? s.id : 'libre'} grande key={s?.id ?? 'libre'} />
      {demande ? <div className="direction boites"><QuelleBoite /></div> : s ? <div className="direction"><p>{m.titre}, exercice {rang + 1} sur {L.length}</p><h2>{typo(s.titre)}</h2><p>{typo(s.but)}</p><Link className="pan" href={lienVolant(s, '/conduire')}>{essai(etat, s.id) ? 'Réessayer' : commence ? 'Continuer' : 'Démarrer'} <Ico n="fleche" /></Link>{p && <p className="petit">{p.pts ? `Permis : ${pl(p.pts, 'point')}` : `Permis perdu : tu repars avec ${p.prob ? 6 : 12} points`}</p>}</div>
        : <div className="direction"><p>Tout est réussi</p><h2>Conduite libre</h2><p>Choisis le lieu, le temps et l’heure.</p><Link className="pan" href={lienVolant(null, '/conduire')}>Rouler <Ico n="fleche" /></Link></div>}</section>
    {m && !demande && <section className="groupe etapes selon-etat"><div className="etapes-tete"><h2>{typo(m.titre)}</h2><Link className="lien" href={lienModule(m.id)}>Tout le chapitre</Link></div><Facon /><Piste L={L} ici={s?.id} reg={reg} retour="/conduire" /></section>}
    <ARelire ids={PRETES.map(x => x.id)} />
    {GROUPES.map((g, i) => <section className="groupe" key={g.titre}><h2>{g.titre}</h2><ul className="lieux-ex selon-etat">
      {g.modules.map(m => <li key={m.id}><Link href={lienModule(m.id)}><Vue id={m.id} /><b>{typo(m.titre)}</b><span>{typo(promesse(m, reg).replace(/^À la fin, t/, 'T'))}</span><Avance n={faits(m.id)} sur={jouables(reg, m.id).length} /></Link></li>)}
      {i === GROUPES.length - 1 && <li><Link href={lienVolant(null, '/conduire')}><Vue id="libre" /><b>Conduite libre</b><span>Ville, campagne ou autoroute. De jour, de nuit, sous la pluie ou la neige.</span></Link></li>}</ul></section>)}
    <section className="groupe"><h2>Avec ce que tu as sous la main</h2><dl className="mains-ex"><div><dt>Une manette</dt><dd>Connecte-la en Bluetooth. Gaz et frein sous les gâchettes, et elle vibre quand l’embrayage accroche.</dd></div><div><dt>Tes doigts</dt><dd>Tourne ton téléphone : le volant, les pédales et le levier sont à l’écran.</dd></div><div><dt>Un clavier</dt><dd>Les flèches pour conduire, A et E pour les clignotants.{b === 'manuelle' && ' Maj pour l’embrayage, 1 à 5 pour les vitesses.'}</dd></div></dl></section>
    {MODULES_BIENTOT.length > 0 && <section className="groupe travaux"><h2><img src="/panneaux/AK5.svg" width="40" height="36" alt="" />Route en travaux</h2><p className="doux">Ces chapitres arrivent. Chacun ouvre quand on peut vraiment le conduire.</p><ul>{MODULES_BIENTOT.map(m => <li key={m.id}><Link href={lienModule(m.id)}><Vue id={m.id} /><b>{typo(m.titre)}</b></Link></li>)}</ul></section>}</div>;
}
export function ModuleConduite({ id }) {
  const { pret, etat } = useEtat(), m = module(id), reg = etat.reg, { b, f } = reglage(reg), demande = pret && !reglage(reg).choisie, pretes = m.situations.filter(s => s.pret), bientot = m.situations.filter(s => !s.pret), L = pretes.length ? parcours(id, reg) : [], possibles = jouables(reg, id), autres = b === 'auto' ? [] : possibles.filter(s => !L.includes(s)), enAuto = b === 'auto' ? [] : pretes.filter(s => !possibles.includes(s)), prochaine = L.find(s => !reussie(etat, s.id));
  // Les leçons les plus citées du module : une liste de quinze n'aiderait personne à choisir.
  const cite = {}; for (const s of m.situations) s.lecons.forEach((l, i) => { cite[l] = (cite[l] ?? 0) + (i ? 1 : 2); }); const lecons = Object.entries(cite).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([l]) => LECONS.find(x => x.id === l));
  const carte = (s, i) => { const x = pret ? essai(etat, s.id) : null, ok = !!x?.r; return <li key={s.id}><Link href={lienVolant(s, lienModule(id))}><span className="vignette-ex"><Vue id={s.vue ?? s.id} />{i !== undefined && <i className={ok ? 'ok' : ''}>{ok ? <Ico n="coche" /> : i + 1}</i>}</span><span className="mots"><b>{typo(s.titre)}</b><span>{typo(s.but)}</span><small className={ok ? 'bon' : ''}>{etatDe(x) ?? `${s.minutes} min`}</small></span></Link></li>; };
  return <div className="page conduire"><p className="fil-retour"><Link href="/conduire">Conduire</Link></p>
    <section className="une basse"><Vue id={id} grande /><div className={'direction' + (demande && pretes.length ? ' boites' : '')}><h1>{typo(m.titre)}</h1>{demande && pretes.length ? <QuelleBoite /> : <><p>{typo(promesse(m, reg))}</p>{prochaine ? <Link className="pan selon-etat" href={lienVolant(prochaine, lienModule(id))}>{L.some(s => essai(etat, s.id)) ? 'Continuer' : 'Démarrer'} <Ico n="fleche" /></Link> : !pretes.length && <p className="petit">En travaux : ce chapitre ouvre bientôt.</p>}</>}</div></section>
    {pretes.length > 0 && <><Facon /><section className="groupe"><h2>Les exercices, dans l’ordre</h2><ol className="exercices">{L.map(carte)}</ol></section></>}
    {[[autres, f === 'geste' ? 'Avec les règles du code' : 'Seulement les gestes'], [enAuto, 'Pour essayer l’automatique']].map(([A, titre]) => A.length > 0 && <section className="groupe" key={titre}><h2>{titre}</h2><ul className="exercices">{A.map(s => carte(s))}</ul></section>)}
    <ARelire ids={pretes.map(s => s.id)} />
    {bientot.length > 0 && <section className="groupe"><h2>{pretes.length ? 'Bientôt' : 'Ce que tu y feras'}</h2><ul className="bientot">{bientot.map(s => <li key={s.id}>{typo(s.titre)}</li>)}</ul></section>}
    {lecons.length > 0 && <Liste titre="Les leçons qui vont avec" className="large2">{lecons.map(l => <Rangee key={l.id} href={'/cours/' + SLUG_LECON[l.id]} ico="cours" titre={typo(l.titre)} valeur={pret && etat.lecons[l.id] ? 'Validée' : null} ton="bon" />)}</Liste>}</div>;
}
