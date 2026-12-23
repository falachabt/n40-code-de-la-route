'use client';
import { useEffect, useState } from 'react';
import Ico from './Ico.jsx';
/* La photo du compte, relayée par notre adresse. Sans elle : les initiales. Sans compte : une silhouette. */
export const initiales = p => { const m = p.trim().split(/[\s._-]+/).filter(Boolean); return ((m[0]?.[0] ?? '') + (m[1]?.[0] ?? '')).toUpperCase(); };
export default function Portrait({ moi, grand }) {
  const [rate, setRate] = useState(false); useEffect(() => setRate(false), [moi?.photo]);
  return <i className={'portrait' + (grand ? ' grand' : '') + (moi ? ' moi' : '')} aria-hidden="true">{!moi ? <Ico n="personne" /> : moi.photo && !rate ? <img src={moi.photo} alt="" width="96" height="96" ref={i => { if (i?.complete && !i.naturalWidth) setRate(true); }} onError={() => setRate(true)} /> : initiales(moi.pseudo)}</i>;
}
