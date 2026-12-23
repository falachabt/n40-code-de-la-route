'use client';
import { useEffect, useState } from 'react';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { peutParler } from '../lib/voix.js';
export default function ReglageVoix() {
  const { pret, etat } = useEtat(), [la, setLa] = useState(true); useEffect(() => setLa(peutParler()), []);
  return la ? <div className="reglage-voix"><label className="inter" htmlFor="g-son"><span>Lire les questions à voix haute<small>À l’examen, les 20 secondes partent après la lecture.</small></span><input type="checkbox" id="g-son" checked={pret && etat.reg.son} onChange={ev => E.regler({ son: ev.target.checked })} /></label></div> : null;
}
