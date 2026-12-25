'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { TERMES } from '../lib/termes.js';
import { image, large } from '../lib/symboles.js';
import { adressePanneau } from './Panneau.jsx';

const Detail = dynamic(() => import('./TermeDetail.jsx'), { ssr: false });
const CLE = 'n40-image-vue', ecoute = new Set();
const vue = () => { try { return !!localStorage.getItem(CLE); } catch { return true; } };

/* La petite image d'un code : voyant sur fond sombre, panneau ou objet tel quel. */
export const Symbole = ({ i }) => i[0] === 'p'
  ? <span className="symbole" style={{ '--l': large(i) }}><img src={adressePanneau(i.slice(2))} alt="" loading="lazy" decoding="async" draggable="false" /></span>
  : <span className={'symbole' + (i[0] === 'v' ? ' nuit' : '')} dangerouslySetInnerHTML={{ __html: image(i) }} />;

/* Un mot et sa petite image. On appuie sur l'un ou l'autre pour la voir en grand, avec son nom et à quoi ça sert. */
export default function Terme({ code, avant, mot, apres, simple }) {
  const [ouvert, setOuvert] = useState(false), t = TERMES[code], dessins = t.images.map(i => <Symbole key={i} i={i} />);
  if (simple) return <>{avant}<span className="colle">{mot}{dessins}{apres}</span></>;
  const ouvrir = ev => { ev.preventDefault(); ev.stopPropagation(); setOuvert(true); if (!vue()) { try { localStorage.setItem(CLE, '1'); } catch { /* sans stockage, la phrase d'aide reste */ } ecoute.forEach(f => f()); } };
  return <><span className="terme" role="button" tabIndex={0} aria-haspopup="dialog" title={'Voir : ' + t.nom} onClick={ouvrir} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') ouvrir(ev); }}>{avant}<span className="colle">{mot}{dessins}{apres}</span></span>
    {ouvert && createPortal(<div onKeyDown={ev => ev.stopPropagation()} onClick={ev => ev.stopPropagation()}><Detail code={code} fermer={() => setOuvert(false)} /></div>, document.body)}</>;
}

/* Dit une seule fois, tant que personne n'a encore appuyé sur une petite image. */
export function AideImages() {
  const [montre, setMontre] = useState(false);
  useEffect(() => { const f = () => setMontre(!vue()); f(); ecoute.add(f); return () => ecoute.delete(f); }, []);
  return montre ? <small className="aide-images">Appuie sur une petite image pour la voir en grand.</small> : null;
}
