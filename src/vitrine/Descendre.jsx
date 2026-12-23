'use client';
import { useEffect, useState } from 'react';
import Ico from '../composants/Ico.jsx';
/* Dit que la page continue. S'efface dès que le visiteur descend. */
export default function Descendre({ vers, children }) {
  const [bas, setBas] = useState(false);
  useEffect(() => { const f = () => setBas(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <a className={'v-descendre' + (bas ? ' vu' : '')} href={vers} tabIndex={bas ? -1 : undefined}>{children}<Ico n="fleche" /></a>;
}
