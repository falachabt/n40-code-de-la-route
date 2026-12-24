'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { noter } from '../lib/etat.js';
import { api, useCompte } from '../lib/compte.js';
import { defier, lienDefi, MODES, nomThemeDuel } from '../lib/duels.js';
import { relireRecus } from '../lib/recus.js';
import { annoncer, typo } from '../lib/textes.js';
import { lire, morceaux, taire } from '../lib/voix.js';
import { useEtat } from '../lib/usage.js';
import BoutonVoix from './BoutonVoix.jsx';
import Connexion from './Connexion.jsx';
import { Repondre } from './DefiRecu.jsx';
import Portrait from './Portrait.jsx';
import Visuel from './Visuel.jsx';
import PlusDeDetails from '../details/PlusDeDetails.jsx';
import Ico from './Ico.jsx';
import Insigne from './Insigne.jsx';

const FINIS = ['termine', 'refuse', 'annule', 'expire'];
export default function Duel({ id }) {
  const { etat, moi } = useCompte(), qui = moi?.id, [d, setD] = useState(null), [non, setNon] = useState('');
  const charger = useCallback(() => api.defi(id).then(x => { setD(x); setNon(''); return x; }, e => { setNon(e.message); }), [id]);
  useEffect(() => { if (qui) charger(); }, [qui, charger]); const st = d?.statut; useEffect(() => { if (st && st !== 'en_cours') relireRecus(true); }, [st]);         // la pastille suit
  if (etat !== 'attente' && !moi) return <Cadre><h1>Un défi t’attend</h1><p className="intro">Connecte-toi pour jouer. Ton ami ne verra que ton pseudo.</p><Connexion className="large" /></Cadre>;
  if (!d) return non ? <Cadre><h1>Défi introuvable</h1><p className="intro">{non}</p><button type="button" className="pan" onClick={charger}>Réessayer</button></Cadre> : <Cadre><p className="charge">On prépare le défi…</p></Cadre>;
  if (d.statut === 'termine') return <Bilan d={d} />;
  if (FINIS.includes(d.statut)) return <Cadre><h1>{{ refuse: 'Invitation refusée', annule: 'Défi annulé', expire: 'Trop tard' }[d.statut]}</h1><p className="intro">{{ refuse: 'Ton ami n’est pas disponible. Propose un autre défi.', annule: 'Il n’y a plus rien à jouer ici.', expire: 'Le délai est passé sans que personne ne joue.' }[d.statut]}</p><Link className="pan" href="/defis">Lancer un autre défi</Link></Cadre>;
  if (d.statut === 'attente' && d.role === 'invite') return <Cadre><div className="qui"><Portrait moi={d.adversaire} grand /><h1>{d.adversaire.pseudo} te défie</h1></div><p className="intro">{MODES[d.mode][0]} : {regle(d)}</p><Repondre d={d} apres={charger} /></Cadre>;
  if (d.mode === 'direct') return <Direct d={d} charger={charger} />;
  if (d.statut === 'attente') return <Partage d={d} charger={charger} />;
  if (d.moi.fini) return <Attente d={d} charger={charger} />;
  return <Differe d={d} poser={setD} />;
}

const Cadre = ({ children, quitter }) => <><Barre quitter={quitter} /><div className="invitation duel">{children}</div></>;
function Barre({ quitter, children }) { const r = useRouter(); return <div className="barre"><button type="button" onClick={quitter ?? (() => r.push('/defis'))} aria-label="Quitter"><Ico n="fermer" /></button>{children ?? <p className="num">Défi à deux</p>}</div>; }
const regle = d => `${d.nb} questions, ${nomThemeDuel(d.theme).toLowerCase()}, 20 secondes chacune.`;

/* Relit le défi de temps en temps, seulement quand la page est regardée. */
function useRelire(charger, ms) { useEffect(() => { const f = () => document.visibilityState === 'visible' && charger(), h = setInterval(f, ms); document.addEventListener('visibilitychange', f); return () => { clearInterval(h); document.removeEventListener('visibilitychange', f); }; }, [charger, ms]); }

/* ---- L'invitation part, on attend l'accord de l'autre ---- */
/* Un ami invité sans lien : il verra le défi en ouvrant N40. On ne sait pas s'il est là, donc on propose de le faire en différé. */
function EnDiffere({ d }) { const r = useRouter(), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false); return d.mode === 'direct' && d.role === 'hote' && d.adversaire?.ami_id ? <><button type="button" className="pan blanc large" disabled={occupe} onClick={async () => { setOccupe(true); setNon(''); try { await api.annuler(d.id); await defier(r, { mode: 'differe', nb: d.nb, theme: d.theme, ami: d.adversaire.ami_id }); } catch (e) { setNon(e.message); setOccupe(false); } }}>Le faire chacun son tour</button><p role="alert" className="petit">{non}</p></> : null; }
function Inviter({ d }) { return d.sans_lien ? <InviterAmi d={d} /> : <InviterLien d={d} />; }
function InviterAmi({ d }) { const x = d.adversaire?.pseudo ?? 'Ton ami'; return <><div className="qui"><Portrait moi={d.adversaire ?? { pseudo: x }} grand /><h1>Défi envoyé à {x}</h1></div><p className="intro">{MODES[d.mode][0]} : {regle(d)} {x} le verra en ouvrant N40.</p><p className="attend" role="status"><i aria-hidden="true" />On attend sa réponse…</p><EnDiffere d={d} /></>; }
function InviterLien({ d }) {
  const [dit, setDit] = useState(''), [url, setUrl] = useState(''); useEffect(() => setUrl(d.code ? lienDefi(d.code) : ''), [d.code]);
  const texte = d.mode === 'direct' ? 'Je te défie en direct au code de la route. Accepte ici :' : 'Je te défie au code de la route, tu as 7 jours. Accepte ici :';
  const envoyer = async () => { try { if (navigator.share) return await navigator.share({ text: texte, url }); } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${texte} ${url}`); setDit('Lien copié. Colle-le dans ton message.'); } catch { setDit('Copie l’adresse ci-dessus.'); } };
  return <><h1>Envoie le lien à ton ami</h1><p className="intro">{MODES[d.mode][0]} : {regle(d)} Rien ne commence avant son accord.</p>
    <div className="partage"><input type="text" readOnly value={url} onFocus={e => e.target.select()} aria-label="Adresse du défi" /><button type="button" className="pan large" onClick={envoyer}><Ico n="envoyer" /> Envoyer le lien</button><p role="status" className="petit">{dit}</p></div>
    <p className="attend" role="status"><i aria-hidden="true" />On attend sa réponse…</p></>;
}
function Annuler({ d, charger }) { const [non, setNon] = useState(''); return <p><button type="button" className="lien" onClick={() => api.annuler(d.id).then(charger, e => { setNon(e.message); charger(); })}>Annuler l’invitation</button> <span role="alert">{non}</span></p>; }
function Partage({ d, charger }) { useRelire(charger, 5000); return <Cadre><Inviter d={d} /><Annuler d={d} charger={charger} /></Cadre>; }
function Attente({ d, charger }) {
  useRelire(charger, 15_000); const x = d.adversaire?.pseudo ?? 'Ton ami';
  return <Cadre><div className="note"><strong>{d.moi.score} / {d.nb}</strong><p>Ton score est enregistré.</p></div><h1>Au tour de {x}</h1><p className="intro">Le résultat s’affichera ici et dans tes défis dès que {x} aura joué. Son délai : 7 jours après l’accord.</p><Link className="pan" href="/defis">Retour aux défis</Link></Cadre>;
}

/* ---- Une question, la même vue pour les deux façons de jouer ---- */
// Le serveur laisse à chacun le temps de la lecture, voix allumée ou non, puis 20 secondes : les deux joueurs ont toujours le même temps.
function Jauge({ fin, limite }) {
  const j = useRef(null), t = useRef(null);
  useEffect(() => { const f = () => { const r = Math.max(0, fin - performance.now()), lit = r > limite; if (!j.current) return; j.current.parentNode.classList.toggle('ecoute', lit); j.current.firstChild.style.transform = `scaleX(${Math.min(1, r / limite)})`; j.current.classList.toggle('court', r < 5000); t.current.textContent = lit ? 'Lecture, le temps attend' : Math.ceil(r / 1000) + ' s'; }; f(); const h = setInterval(f, 100); return () => clearInterval(h); }, [fin, limite]);
  return <div className="compte"><div className="chrono" ref={j}><i /></div><span ref={t} aria-hidden="true" /></div>;
}
function Question({ q, corr, moi, noms, envoye, envoyer, bas, fin, limite = 20_000 }) {
  const [choix, setChoix] = useState([]), attendu = q.multi ?? 1, enonce = useRef(null), bloc = useRef(null), choisi = useRef([]), fait = envoye || !!corr; choisi.current = choix;
  useEffect(() => { scrollTo(0, 0); enonce.current.focus({ preventScroll: true }); }, []);
  // Une seule scène par question : l'ordre de passage la complète à la correction, la 3D ne repart pas de zéro.
  const [v] = useState(() => typeof (corr?.v ?? q.v) === 'object' ? { ...(corr?.v ?? q.v) } : corr?.v ?? q.v); if (corr && typeof v === 'object') v.ordre ??= corr.v.ordre;
  useEffect(() => { if (corr) bloc.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [corr]);
  const voix = useEtat().etat.reg.son;
  useEffect(() => { if (!voix || fait) return; lire(morceaux({ id: '', q: q.q, a: q.a, ok: Array(attendu).fill(0) }, q.a.map((_, k) => k))); return taire; }, [voix, fait]); // eslint-disable-line -- une lecture par question
  const cocher = k => { if (!fait) setChoix(c => c.includes(k) ? c.filter(y => y !== k) : attendu === 1 ? [k] : [...c, k]); };
  // Le temps est compté par le serveur : ce qui est coché part juste avant la fin.
  const partir = useRef(null); partir.current = () => { if (!fait) envoyer([...choisi.current].sort()); };
  useEffect(() => { if (corr || !fin) return; const t = setTimeout(() => partir.current(), Math.max(0, fin - performance.now() - 350)); return () => clearTimeout(t); }, [fin, corr]);
  useEffect(() => {
    const f = e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; const k = e.key.length === 1 ? Math.max('abcd'.indexOf(e.key.toLowerCase()), '1234'.indexOf(e.key)) : -1; if (k >= 0 && k < q.a.length) cocher(k); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && choisi.current.length) partir.current(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  return <><Jauge fin={fin} limite={limite} />
    <div className="question"><Visuel v={v} revele={!!corr} />
      <div><p className="enonce" id="d-q" ref={enonce} tabIndex={-1}>{typo(q.q)}{attendu > 1 && <small>{attendu} réponses attendues</small>}</p>
        <div className="reponses" role="group" aria-labelledby="d-q">{q.a.map((a, k) => { const bon = corr?.ok.includes(k), mis = corr ? moi?.choix?.includes(k) : choix.includes(k), lui = corr && noms?.choix?.includes(k); return <button key={k} type="button" aria-pressed={!!mis} disabled={fait} className={!corr ? '' : bon ? 'ok' : mis ? 'ko' : ''} onClick={() => cocher(k)}><b>{'ABCD'[k]}</b><span>{typo(a)}</span>{corr && (bon || mis || lui) && <em>{[bon ? 'Bonne' : mis ? 'Fausse' : '', lui ? noms.pseudo : ''].filter(Boolean).join(', ')}</em>}</button>; })}</div>
        {corr && <div className={'correction' + (moi?.juste ? '' : ' faux')} ref={bloc}><h2>{moi?.juste ? 'Bonne réponse' : moi?.choix?.length ? 'Ce n’est pas ça' : 'Pas de réponse'}</h2><p>{typo(corr.x)}</p><small>{corr.ref}</small></div>}
        <div className="action-fixe">{bas ?? <button className="pan large" type="button" disabled={!choix.length || fait} onClick={() => partir.current()}>{fait ? 'Envoyé' : 'Valider'}</button>}</div>
      </div></div></>;
}

/* ---- Chacun son tour ---- */
function Differe({ d, poser }) {
  const r = useRouter(), [s, setS] = useState(null), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false), [ret, setRet] = useState(null), [score, setScore] = useState(d.moi.score ?? 0), x = d.adversaire?.pseudo ?? 'ton ami';
  const suivante = async () => { setOccupe(true); setNon(''); try { const q = await api.question(d.id); if (q.fini) return poser(q.defi); setRet(null); setS({ ...q, fin: performance.now() + q.restant_ms }); } catch (e) { setNon(e.message); } finally { setOccupe(false); } };
  const envoyer = async choix => { if (occupe) return; setOccupe(true); setNon(''); try { const o = await api.repondre(d.id, s.n, choix); setScore(o.score); setRet({ ...o, garde: choix }); noter(o.correction.id, o.juste); annoncer((o.juste ? 'Bonne réponse. ' : o.hors_delai ? 'Temps écoulé. ' : 'Mauvaise réponse. ') + o.correction.x); } catch (e) { if (e.code === 'mauvaise_question' || e.code === 'deja_fini') { setOccupe(false); return suivante(); } setRet({ panne: choix }); setNon(e.message); } finally { setOccupe(false); } };
  if (!s) return <Cadre><h1>À toi de jouer</h1><p className="intro">Contre {x} : {regle(d)}</p><p>À chaque question, tu as le temps de la lire, puis 20 secondes. Le temps ne s’arrête pas si tu quittes la page. Prêt ?</p><button type="button" className="pan large" disabled={occupe} onClick={suivante}>{d.moi.repondu ? 'Reprendre' : 'Commencer'} <Ico n="fleche" /></button><p role="alert">{non}</p></Cadre>;
  const corr = ret?.correction;
  return <><Barre quitter={() => r.push('/defis')}><Avance n={s.n} total={s.total} fait={!!corr} /><span className="num">{s.n + 1} / {s.total}</span><BoutonVoix /></Barre><h1 className="sr">Défi contre {x}</h1>
    {s.manquees.length > 0 && !corr && <p className="bandeau" role="status">Temps écoulé sur {s.manquees.length > 1 ? `les questions ${s.manquees.map(m => m + 1).join(', ')}` : `la question ${s.manquees[0] + 1}`} : on passe à la suite.</p>}
    <Question key={s.n} q={s.question} corr={corr} moi={corr ? { choix: ret.choix, juste: ret.juste } : null} fin={corr ? 0 : s.fin} limite={s.limite_ms} envoye={occupe || !!ret} envoyer={envoyer}
      bas={corr ? <button type="button" className="pan large" autoFocus disabled={occupe} onClick={suivante}>{ret.fini ? 'Voir le résultat' : 'Question suivante'} <Ico n="fleche" /></button> : ret?.panne ? <button type="button" className="pan large" onClick={() => envoyer(ret.panne)}>Renvoyer ma réponse</button> : null} />
    <p role="alert" className="petit centre">{non}</p>{corr && <p className="petit centre">Ton score : {score} sur {s.n + 1}. {x} ne le verra qu’à la fin.</p>}</>;
}
const Avance = ({ n, total, fait }) => <div className="avance" role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={total} aria-valuenow={n}><i style={{ width: `${100 * (n + (fait ? 1 : 0)) / total}%` }} /></div>;

/* ---- En direct : le serveur envoie l'état complet, on l'affiche ---- */
function Direct({ d, charger }) {
  const r = useRouter(), partie = useRef(null), [s, setS] = useState(null), [relie, setRelie] = useState(true), [non, setNon] = useState(''), [ailleurs, setAilleurs] = useState(0), [essai, setEssai] = useState(0), [sort, setSort] = useState(false), compte = useRef(-1);
  useEffect(() => {
    let la = true; const finir = async (n = 0) => { const x = await charger(); if (la && n < 6 && (!x || !FINIS.includes(x.statut))) setTimeout(() => la && finir(n + 1), 700); };
    const p = partie.current = api.direct(d.id, { etat: o => { setS({ ...o, fin: performance.now() + (o.restant_ms ?? 0), retour: o.retour_avant_ms != null ? performance.now() + o.retour_avant_ms : 0 }); setNon(''); if (o.phase === 'fin') finir(); }, liaison: setRelie, erreur: (c, m) => setNon(m), fin: x => x === 'ailleurs' ? setAilleurs(1) : x === 'impossible' ? charger() : finir() });
    return () => { la = false; p.fermer(); };
  }, [d.id, charger, essai]);
  useEffect(() => { if (s?.phase !== 'correction' || compte.current === s.n) return; compte.current = s.n; noter(s.correction.id, !!s.moi.juste); annoncer((s.moi.juste ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + s.correction.x); }, [s]);
  if (ailleurs) return <Cadre><h1>Le défi est ouvert ailleurs</h1><p className="intro">Tu joues déjà sur un autre écran ou un autre onglet.</p><button type="button" className="pan" onClick={() => { setAilleurs(0); setEssai(n => n + 1); }}>Jouer ici</button></Cadre>;
  if (!s) return <Cadre><p className="charge">{relie ? 'On ouvre la salle…' : 'Connexion difficile, on réessaie…'}</p><p role="alert">{non}</p></Cadre>;
  const x = s.autre?.pseudo ?? 'Ton ami', panne = !relie ? <p className="bandeau" role="status">Connexion perdue. On te remet en jeu…</p> : s.retour ? <p className="bandeau" role="status">{x} a perdu la connexion. <Rebours fin={s.retour} /></p> : null;
  if (s.phase === 'invitation') return <Cadre>{panne}<Inviter d={d} /><Annuler d={d} charger={charger} /></Cadre>;
  if (s.phase === 'salle') return <Cadre>{panne}<h1>{x} a accepté</h1><p className="intro">{regle(d)} Le départ se fait quand vous êtes prêts tous les deux.</p>
    <ul className="salle">{[[s.moi, true], [s.autre, false]].map(([j, m]) => <li key={m} className={j?.pret ? 'pret' : ''}><b>{m ? 'Toi' : x}</b><span>{j?.pret ? 'Prêt' : j?.present ? 'Dans la salle' : 'Pas encore là'}</span></li>)}</ul>
    <button type="button" className="pan large" disabled={s.moi.pret || !relie} onClick={() => partie.current.pret()}>{s.moi.pret ? `On attend ${x}…` : 'Je suis prêt'}</button>{!s.autre?.present && <EnDiffere d={d} />}<p role="alert">{non}</p></Cadre>;
  if (s.phase === 'decompte') return <Cadre quitter={() => setSort(true)}><p className="depart-compte" role="status"><Rebours fin={s.fin} nu /></p><p className="centre intro">Première question…</p></Cadre>;
  if (s.phase === 'fin') return <Cadre><p className="charge">On compte les points…</p></Cadre>;
  const corr = s.phase === 'correction' ? s.correction : null;
  return <><Barre quitter={() => setSort(true)}><Avance n={s.n} total={s.total} fait={!!corr} /><span className="num">{s.n + 1} / {s.total}</span><BoutonVoix /></Barre><h1 className="sr">Défi en direct contre {x}</h1>
    <ul className="scores"><li><span>Toi</span><b>{s.moi.score}</b></li><li className={s.autre?.repondu && !corr ? 'repondu' : ''}><b>{s.autre?.score ?? 0}</b><span>{x}</span></li></ul>
    <p className="petit centre suivi" role="status">{corr ? `${x} : ${s.autre?.juste ? 'bonne réponse' : s.autre?.choix?.length ? 'mauvaise réponse' : 'pas de réponse'}` : s.autre?.repondu ? `${x} a répondu` : `${x} réfléchit…`}</p>{panne}
    <Question key={s.n} q={s.question} corr={corr} moi={s.moi} noms={s.autre} fin={s.fin} limite={corr ? 8000 : 20_000} envoye={s.moi.repondu} envoyer={c => partie.current.repondre(s.n, c)} bas={corr ? <button type="button" className="pan large" autoFocus disabled={s.moi.suite} onClick={() => partie.current.suite(s.n)}>{s.moi.suite ? `On attend ${x}…` : s.n + 1 >= s.total ? 'Voir le résultat' : 'Suivante'}</button> : null} />
    <p role="alert" className="petit centre">{non}</p>
    {sort && <Quitter x={x} rester={() => setSort(false)} partir={() => { partie.current.quitter(); setTimeout(() => r.push('/defis'), 250); }} />}</>;
}
function Rebours({ fin, nu }) { const [n, setN] = useState(0); useEffect(() => { const f = () => setN(Math.max(0, Math.ceil((fin - performance.now()) / 1000))); f(); const h = setInterval(f, 200); return () => clearInterval(h); }, [fin]); return nu ? n || 1 : <>Il lui reste {n} s pour revenir.</>; }
function Quitter({ x, rester, partir }) { const b = useRef(null); useEffect(() => { b.current.showModal(); }, []); return <dialog ref={b} onClose={rester} aria-labelledby="q-t"><h2 id="q-t">Abandonner le défi ?</h2><p>{x} gagnera la partie.</p><div className="fiche-pied"><button type="button" className="pan rouge" onClick={partir}>Abandonner</button><button type="button" className="pan blanc" onClick={() => b.current.close()}>Continuer</button></div></dialog>; }

/* ---- Résultat ---- */
function Bilan({ d }) {
  const r = useRouter(), x = d.adversaire?.pseudo ?? 'Ton ami', [L, setL] = useState(null), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  useEffect(() => { let la = true; api.detail(d.id).then(q => la && setL(q), () => la && setL([])); return () => { la = false; }; }, [d.id]);
  const titre = { gagne: 'Tu as gagné', perdu: `${x} a gagné`, egalite: 'Égalité', sans_vainqueur: 'Pas de vainqueur' }[d.issue];
  const dit = d.motif === 'abandon' ? d.issue === 'gagne' ? `${x} a abandonné.` : 'La partie s’est arrêtée avant la fin.' : d.motif === 'delai' ? d.issue === 'gagne' ? `${x} n’a pas joué à temps.` : 'Le délai est passé.' : d.issue === 'gagne' ? 'Belle conduite.' : d.issue === 'perdu' ? 'Regarde tes erreurs, puis demande la revanche.' : 'Il faut une revanche.';
  const revanche = async () => { setOccupe(true); try { await defier(r, { mode: d.mode, nb: d.nb, theme: d.theme, ...(d.adversaire?.ami_id ? { ami: d.adversaire.ami_id } : {}) }); } catch (e) { setNon(e.message); setOccupe(false); } };
  return <><Barre /><div className="page"><div className="titre avec-insigne"><Insigne n="duel" /><h1>{titre}</h1></div><div className="resultat">
    <div><div className={'note' + (d.issue === 'perdu' ? ' rate' : '')}><ul className="scores"><li><span>Toi</span><b>{d.moi.score ?? 0}</b></li><li><b>{d.autre.score ?? 0}</b><span>{x}</span></li></ul><p>{dit}</p></div>
      <div className="actions"><button type="button" className="pan large" disabled={occupe} onClick={revanche}>Demander la revanche <Ico n="fleche" /></button><Link className="pan blanc large" href="/defis">Retour aux défis</Link></div><p role="alert" className="petit">{non}</p></div>
    <div><h2>Question par question</h2>{!L ? <p className="charge">On sort les réponses…</p> : !L.length ? <p className="intro">Le détail des réponses est gardé 90 jours, il n’est plus disponible.</p> : <div className="plis">{L.map((o, i) => <Pli key={i} o={o} x={x} />)}</div>}</div></div></div></>;
}
const Point = ({ j }) => <i className={'pt ' + (!j?.choix?.length ? 'vide' : j.juste ? 'v' : 'f')} />;
function Pli({ o: { question: q, correction: c, moi, autre }, x }) {
  const [ouvert, setOuvert] = useState(false), mot = j => !j?.choix?.length ? 'pas de réponse' : j.juste ? 'bonne réponse' : 'mauvaise réponse';
  return <details onToggle={ev => setOuvert(ev.currentTarget.open)}><summary><span>{typo(q.q)}</span><span className="pts" role="img" aria-label={`Toi : ${mot(moi)}. ${x} : ${mot(autre)}.`}><Point j={moi} /><Point j={autre} /></span><Ico n="chevron" /></summary>{ouvert && <div><Visuel v={c.v} decrire complet revele={typeof c.v === 'object'} /><ul>{q.a.map((a, k) => { const t = moi?.choix?.includes(k), l = autre?.choix?.includes(k), ok = c.ok.includes(k); return ok || t || l ? <li key={k} className={ok ? 'v' : 'f'}>{typo(a)} <small>({[ok ? 'bonne réponse' : '', t ? 'toi' : '', l ? x : ''].filter(Boolean).join(', ')})</small></li> : null; })}</ul><p>{typo(c.x)}</p><PlusDeDetails q={{ ...q, ...c, gen: /^K\d/.test(c.id) }} /></div>}</details>;
}
