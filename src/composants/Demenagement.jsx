'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { COMPTES } from '../lib/compte.js';
import { adresseSuivante, ailleurs, NOUVELLE, nouvelleOuverte } from '../lib/demenagement.js';
import { appareil, enApplication } from '../lib/installer.js';
import { panneauMontre } from '../lib/recus.js';
import { useEtat } from '../lib/usage.js';
import Tiroir from './Tiroir.jsx';

/* À l'ancienne adresse et sur www : N40 est à n40code.fr, on emmène la progression. Une fois par visite : ensuite, AllerLaBas prend la place des boutons de connexion. */
const CLE = 'n40-demenagement';
const dejaVu = () => { try { return !!sessionStorage.getItem(CLE); } catch { return false; } }, noterVu = () => { try { sessionStorage.setItem(CLE, '1'); } catch { /* sans stockage */ } };
export default function Demenagement() {
  const ici = usePathname(), { pret } = useEtat(), [suite, setSuite] = useState(null), [ouvert, setOuvert] = useState(false), [app, setApp] = useState(false);
  useEffect(() => {
    if (!pret || !ailleurs() || dejaVu()) return; let la = true;
    nouvelleOuverte().then(async oui => { if (!oui || !la) return; const s = await adresseSuivante(); while (la && document.querySelector('dialog[open]')) await new Promise(f => setTimeout(f, 1000)); if (!la) return; noterVu(); panneauMontre(); setApp(enApplication()); setSuite(s); setOuvert(true); });
    return () => { la = false; };
  }, [pret, ici]);
  if (!ouvert) return null; const ios = appareil().ios;
  return <Tiroir titre="N40 est sur n40code.fr" className="etroite" fermer={() => setOuvert(false)}>{fermer => <div className="installer">
    <div className="qui"><img src="/icone-192.png" width="56" height="56" alt="" className="icone-app" /><p>C’est la nouvelle adresse. {suite.suit ? 'Ta progression te suit.' : suite.reste ? 'Ta progression reste ici : ce navigateur ne sait pas l’emmener.' : ''}{COMPTES && ' La connexion et les défis ne marchent que là‑bas.'}</p></div>
    {app && <p className="note-installer">{ios && COMPTES ? 'Connecte-toi là-bas pour garder ta progression, puis installe N40 à nouveau et supprime cette icône.' : 'Là-bas, installe N40 à nouveau, puis supprime cette icône.'}</p>}
    <a className="pan large" data-focus href={suite.url}>Aller sur n40code.fr</a><button type="button" className="lien" onClick={fermer}>Plus tard</button></div>}</Tiroir>;
}

/* À la place des boutons de connexion, tant qu'on n'est pas à la bonne adresse. */
export function AllerLaBas({ className = '' }) {
  const { pret } = useEtat(), [suite, setSuite] = useState(null), [muette, setMuette] = useState(false);
  useEffect(() => { if (!pret) return; let la = true; adresseSuivante().then(s => la && setSuite(s)); nouvelleOuverte().then(oui => la && setMuette(!oui)); return () => { la = false; }; }, [pret]);
  return <div className="connexion"><p>La connexion et les défis à deux se passent sur <b>n40code.fr</b>.{suite?.suit && ' Ta progression te suit.'}</p><a className={'pan ' + className} href={suite?.url ?? NOUVELLE + '/compte'}>Continuer sur n40code.fr</a>
    {muette && <p className="petit" role="status">n40code.fr ne répond pas sur ce réseau. Essaie depuis un autre réseau, ou depuis ton téléphone.</p>}</div>;
}
