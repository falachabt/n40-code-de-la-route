'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { FACONS, adresseLecon, faconDe, lienModule, lienVolant, suivante, trouver } from '../lib/conduite.js';
import VERSION from '../conduite/version.json';

/* Le jeu, plein écran. Son code, sa ville et ses véhicules ne sont chargés qu'ici. Ce que le jeu et le site se donnent est décrit dans n40-conduite/SITE.md. */
export default function Volant() {
  const boite = useRef(null), r = useRouter(), q = useSearchParams(), { pret } = useEtat(), [panne, setPanne] = useState(false), [essai, setEssai] = useState(0);
  const s = trouver(q.get('s') ?? ''), f = s ? faconDe(s, q.get('f')) : null, brut = q.get('r') ?? '', retour = /^\/(conduire|cours)(\/[a-z0-9-]+)?$/.test(brut) ? brut : s ? lienModule(s.module) : '/conduire', id = s?.pret ? s.id : null;
  useEffect(() => {
    if (!pret) return; let la = true, jeu = null;
    (async () => {
      const [{ jouer }, P] = await Promise.all([import('../conduite/jeu/jeu.js'), id ? import('../conduite/programme.json') : null]); if (!la) return;
      const situation = id ? (P.default ?? P).modules.flatMap(m => m.situations).find(x => x.id === id) : null, apres = id ? suivante(E.etat, f, id) : null, p = E.etat.conduite.p;
      jeu = jouer(boite.current, {
        base: VERSION.base, situation, facon: f ?? 'code', permis: p ? { prob: p.prob, pts: p.pts } : null,
        surFin: o => { if (la) E.noterConduite({ ...o, situation: id, facon: f ?? o.facon, fautes: Array.isArray(o.fautes) ? o.fautes.map(x => ({ ...x, lecon: adresseLecon(x.lecon) })) : [] }); },
        surLecon: a => r.push(adresseLecon(a) ? '/cours/' + adresseLecon(a) : '/cours'),
        ...(apres ? { surSuite: () => r.replace(lienVolant(apres, f, retour)) } : {}),
        surQuitter: () => r.push(retour)
      });
    })().catch(e => { console.error(e); if (la) setPanne(true); });
    return () => { la = false; try { jeu?.detruire(); } catch (e) { console.error(e); } boite.current?.replaceChildren(); };
  }, [pret, id, f, retour, essai, r]);
  return <div className="volant"><h1 className="sr">{s ? `${s.titre}, ${FACONS[f][0]}` : 'Conduite libre'}</h1>
    {panne ? <div className="volant-panne"><h2>Le jeu n’a pas pu s’ouvrir</h2><p>Vérifie ta connexion, puis réessaie. Il faut un navigateur à jour, avec la 3D.</p><button type="button" className="pan" onClick={() => { setPanne(false); setEssai(n => n + 1); }}>Réessayer</button><Link className="pan blanc" href={retour}>Retour</Link></div>
      : <><p className="charge">Le jeu arrive…</p><div className="volant-jeu" ref={boite} /></>}</div>;
}
