'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { api, useCompte } from '../lib/compte.js';
import { MODES, nomThemeDuel } from '../lib/duels.js';
import { libre, panneauMontre, relireRecus, remettre, remis, surOuverture, useRecus, viderRecus } from '../lib/recus.js';
import Portrait from './Portrait.jsx';
import Tiroir from './Tiroir.jsx';

/* Accepter ou refuser un défi reçu : les mêmes boutons dans le panneau, la page Défis et la salle. */
export function Repondre({ d, apres, plusTard }) {
  const r = useRouter(), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  const faire = async f => { setOccupe(true); setNon(''); try { await f(); } catch (e) { setNon(e.message); relireRecus(true); } setOccupe(false); };
  return <div className="repondre"><button type="button" className="pan" data-focus disabled={occupe} onClick={() => faire(async () => { await api.accepterDefi(d.id); relireRecus(true); apres?.(); r.push('/duel/' + d.id); })}>Accepter</button>
    {plusTard && <button type="button" className="pan blanc" disabled={occupe} onClick={plusTard}>Plus tard</button>}
    <button type="button" className="lien" disabled={occupe} onClick={() => faire(async () => { await api.refuserDefi(d.id); await relireRecus(true); apres?.(); })}>Refuser</button><p role="alert" className="petit">{non}</p></div>;
}
export const enBref = d => `${d.nb} questions, ${nomThemeDuel(d.theme).toLowerCase()}`;

/* Présent sur les pages du site, jamais pendant une série, un examen ou un duel. Relit les défis reçus, et montre le panneau « X te défie ». */
export default function DefiRecu() {
  const { moi } = useCompte(), R = useRecus(), ici = usePathname(), [d, setD] = useState(null), qui = moi?.id;
  useEffect(() => { if (!qui) return viderRecus(); relireRecus(); const f = () => relireRecus(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [qui]);
  useEffect(() => { if (!qui || ici !== '/defis') return; relireRecus(); const h = setInterval(() => relireRecus(), 30_000); return () => clearInterval(h); }, [qui, ici]);
  useEffect(() => surOuverture(x => { panneauMontre(); setD(x); }), []);
  useEffect(() => { if (d || !R.recus.length || ici === '/defis' || ici.startsWith('/defi/') || ici === '/appareil') return; const x = R.recus.find(x => !remis(x.id)); if (!x || !libre()) return; const t = setTimeout(() => { if (!libre()) return; panneauMontre(); setD(x); }, 500); return () => clearTimeout(t); }, [R, ici, d]);
  if (!d) return null; const x = d.adversaire?.pseudo ?? 'Un ami', autres = R.recus.length - 1;
  return <Tiroir titre={`${x} te défie`} className="etroite" fermer={() => { remettre(d.id); setD(null); }}>{fermer => <div className="recu"><div className="qui"><Portrait moi={d.adversaire ?? { pseudo: x }} grand /><div><p><b>{MODES[d.mode][0]}</b></p><p>{MODES[d.mode][1]}.</p><p className="petit doux">{enBref(d)}, 20 secondes chacune.</p></div></div>
    <Repondre d={d} apres={() => setD(null)} plusTard={fermer} />{autres > 0 && <p className="petit doux">{autres > 1 ? `${autres} autres défis t’attendent` : 'Un autre défi t’attend'} dans l’onglet Défis.</p>}</div>}</Tiroir>;
}
