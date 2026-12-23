'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, entrer } from '../lib/compte.js';
import { qr } from '../lib/qr.js';
/* Se connecter là où Google est bloqué : cet écran montre un code, un téléphone déjà connecté l'accepte. */
export default function CodeOrdi() {
  const [C, setC] = useState(null), [etat, setEtat] = useState('charge'), [non, setNon] = useState(''), tour = useRef(0), Q = useMemo(() => C && qr(C.lien), [C]);
  const demander = async () => { const t = ++tour.current; setEtat('charge'); setNon(''); try { const c = await api.demanderCode(); if (t === tour.current) { setC(c); setEtat('attente'); } } catch (e) { if (t === tour.current) { setNon(e.message); setEtat('rate'); } } };
  useEffect(() => { demander(); return () => { tour.current++; }; }, []);
  useEffect(() => {
    if (etat !== 'attente') return; let la = true, t;
    const voir = async () => {
      let r = 'attente'; if (document.visibilityState === 'visible') try { r = await api.attendreAppareil(); } catch (e) { if (['requete_invalide', 'code_inconnu'].includes(e.code)) r = 'expire'; }
      if (!la) return; if (r === 'attente') { t = setTimeout(voir, C.intervalle_ms ?? 3000); return; } if (r === 'ok') { setEtat('ok'); await entrer(); } else setEtat(r);
    };
    t = setTimeout(voir, C.intervalle_ms ?? 3000); return () => { la = false; clearTimeout(t); };
  }, [etat, C]);
  if (etat === 'charge') return <div className="code-ordi"><p className="charge">On prépare ton code…</p></div>;
  if (etat === 'ok') return <div className="code-ordi"><p role="status"><b>C’est accepté.</b> On ouvre ton compte…</p></div>;
  if (etat !== 'attente') return <div className="code-ordi"><p role="alert">{etat === 'refuse' ? 'La connexion a été refusée sur le téléphone.' : etat === 'expire' ? 'Ce code n’est plus valable.' : non}</p><button type="button" className="pan" onClick={demander}>Afficher un nouveau code</button></div>;
  return <div className="code-ordi"><div className="code-qr">{Q && <svg viewBox={`-4 -4 ${Q.n + 8} ${Q.n + 8}`} role="img" aria-label="Code QR à scanner avec ton téléphone" shapeRendering="crispEdges"><path fill="#fff" d={`M-4-4h${Q.n + 8}v${Q.n + 8}h-${Q.n + 8}z`} /><path d={Q.d} /></svg>}
      <div><p className="petit doux">Ton code</p><p className="code">{C.code}</p><p className="petit doux">Valable 10 minutes, une seule fois.</p></div></div>
    <ol><li>Sur ton téléphone, scanne ce QR code. Ou ouvre N40, touche ton profil, puis « Connecter un autre appareil ».</li><li>Vérifie que le même code s’affiche, puis accepte.</li></ol>
    <p className="attend" role="status"><i />On attend ton téléphone…</p></div>;
}
