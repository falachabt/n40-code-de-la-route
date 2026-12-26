'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { adresseLecon, faconDe, faconLibre, lienModule, lienVolant, reglage, suivante, trouver } from '../lib/conduite.js';
import { choisirBoite, garderBadges } from '../lib/badgesConduite.js';
import { QuelleBoite } from './Conduire.jsx';
import VERSION from '../conduite/version.json';

/* Le jeu, plein écran. Son code, sa ville et ses véhicules ne sont chargés qu'ici. Ce que le jeu et le site se donnent est décrit dans n40-conduite/SITE.md. */
export default function Volant() {
  const boite = useRef(null), r = useRouter(), q = useSearchParams(), { pret, etat } = useEtat(), [panne, setPanne] = useState(false), [essai, setEssai] = useState(0), [sortie, setSortie] = useState(true);
  const s = trouver(q.get('s') ?? ''), brut = q.get('r') ?? '', retour = /^\/(route|conduire|cours)(\/[a-z0-9-]+)?$/.test(brut) ? brut : s ? lienModule(s.module) : '/conduire', id = s?.pret ? s.id : null;
  // Fixée à l'ouverture : une progression qui arrive d'un autre appareil ne relance pas la partie en cours.
  const fixe = useRef(null), choisie = pret && reglage(etat.reg).choisie; if (choisie && fixe.current?.id !== id) fixe.current = { id, f: id ? faconDe(s, etat.reg) : faconLibre(etat.reg), boite: reglage(etat.reg).b }; const F = fixe.current;
  useEffect(() => {
    if (!pret || !F) return; let la = true, jeu = null, veille; setSortie(true);
    (async () => {
      const [{ jouer }, P] = await Promise.all([import('../conduite/jeu/jeu.js'), id ? import('../conduite/programme.json') : null]); if (!la) return;
      const brute = id ? (P.default ?? P).modules.flatMap(m => m.situations).find(x => x.id === id) : null, situation = brute && !brute.facons.includes(F.f) ? { ...brute, facons: [...brute.facons, F.f] } : brute, apres = id ? suivante(E.etat, id) : null, p = E.etat.conduite.p;
      jeu = jouer(boite.current, {
        base: VERSION.base, situation, facon: F.f, boite: F.boite, surBoite: choisirBoite, permis: p ? { prob: p.prob, pts: p.pts || (p.prob ? 6 : 12) } : null,          // permis perdu : on le repasse, et on repart avec ses points de départ
        surFin: o => { if (!la) return; E.noterConduite({ ...o, situation: id, facon: o.facon ?? F.f, fautes: Array.isArray(o.fautes) ? o.fautes.map(x => ({ ...x, lecon: adresseLecon(x.lecon) })) : [] }); garderBadges(); },
        surLecon: a => r.push(adresseLecon(a) ? '/cours/' + adresseLecon(a) : '/cours'),
        ...(apres ? { surSuite: () => r.replace(lienVolant(suivante(E.etat, id) ?? apres, retour)) } : {}),
        surQuitter: () => r.push(retour)
      });
      // Le jeu a ses propres sorties pendant la partie. Ailleurs (chargement, 3D absente, bilan, téléphone à tourner), le site garde la sienne : personne ne reste bloqué.
      veille = setInterval(() => { const o = boite.current?.querySelector('.tourne'); if (la) setSortie(!jeu.pret || (!!id && jeu.etat === 'bilan') || (!!o && getComputedStyle(o).display !== 'none')); }, 250);
    })().catch(e => { console.error(e); if (la) setPanne(true); });
    return () => { la = false; clearInterval(veille); try { jeu?.detruire(); } catch (e) { console.error(e); } boite.current?.replaceChildren(); };
  }, [pret, id, F, retour, essai, r]);
  // En quittant le volant, on rend l'écran comme on l'a trouvé ; pas entre deux situations.
  useEffect(() => () => { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); screen.orientation?.unlock?.(); } catch { } }, []);
  return <div className="volant"><h1 className="sr">{s ? s.titre : 'Conduite libre'}</h1>
    {pret && !F ? <div className="volant-boite"><div className="direction boites"><QuelleBoite /></div><Link className="volant-sortie" href={retour}>Quitter</Link></div> : panne ? <div className="volant-panne"><h2>Le jeu n’a pas pu s’ouvrir</h2><p>Vérifie ta connexion, puis réessaie. Il faut un navigateur à jour, avec la 3D.</p><button type="button" className="pan" onClick={() => { setPanne(false); setEssai(n => n + 1); }}>Réessayer</button><Link className="pan blanc" href={retour}>Retour</Link></div>
      : <><p className="charge">Le jeu arrive…</p><div className="volant-jeu" ref={boite} />{sortie && <Link className="volant-sortie" href={retour}>Quitter</Link>}</>}</div>;
}
