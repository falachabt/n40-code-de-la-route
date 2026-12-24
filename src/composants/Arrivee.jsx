'use client';
import { useEffect, useState } from 'react';
import { direAvis } from '../lib/compte.js';
import { lireArrivee, reprendre } from '../lib/demenagement.js';
import Tiroir from './Tiroir.jsx';

/* Chargé seulement si l'adresse apporte une progression. Venue de l'ancienne adresse, elle s'ajoute ; d'ailleurs, on demande. */
export default function Arrivee() {
  const [demander, setDemander] = useState(false), dire = () => { if (reprendre()) direAvis('Ta progression est là.'); };
  useEffect(() => { lireArrivee().then(a => { if (a?.direct) dire(); else if (a) setDemander(true); }); }, []);
  return demander ? <Tiroir titre="Reprendre cette progression ?" className="etroite" fermer={() => setDemander(false)}>{fermer => <div className="installer"><p>Ce lien contient une progression N40. Elle s’ajoute à la tienne, rien n’est effacé.</p>
    <button type="button" className="pan large" data-focus onClick={() => { dire(); fermer(); }}>Reprendre</button><button type="button" className="lien" onClick={fermer}>Non merci</button></div>}</Tiroir> : null;
}
