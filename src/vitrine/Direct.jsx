'use client';
import { useEffect, useRef, useState } from 'react';
import { auPremierGeste, charger3d } from './moteur3d.js';

/* La scène vivante, posée sur sa photo : même cadrage, donc le passage de l'une à l'autre ne se voit pas. Sans WebGL ou sans réseau, la photo reste. */
export default function Direct({ spec, revele, tout }) {
  const boite = useRef(null), pilote = useRef(null), [eveil, setEveil] = useState(false), [prete, setPrete] = useState(false);
  useEffect(() => tout ? setEveil(true) : auPremierGeste(() => setEveil(true)), [tout]);
  useEffect(() => {
    if (!eveil) return; let la = true, p; setPrete(false);
    charger3d().then(m => { if (!la || !m.webgl()) return; 
      // En hauteur, la vue du ciel recule pour garder tout le carrefour dans l'image.
      const b = boite.current, s = spec.ordre && b.clientWidth < b.clientHeight * 1.2 ? { ...spec, dr: [12, 40, 45, .5, 2.5] } : spec; p = pilote.current = m.monter(b, s); p.pret.then(() => la && setPrete(true)); }).catch(() => { });
    return () => { la = false; p?.detruire(); pilote.current = null; boite.current?.classList.remove('prete'); };
  }, [spec, eveil]);
  useEffect(() => { if (revele && prete && spec.ordre) pilote.current.rejouer(); }, [revele, prete, spec]);
  return <div className="v-direct" ref={boite} aria-hidden="true" />;
}
