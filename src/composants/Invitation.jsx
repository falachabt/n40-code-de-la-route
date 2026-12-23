import Link from 'next/link';
import { lireCode } from '../lib/code.js';
import Lancer from './Lancer.jsx';
import Ico from './Ico.jsx';
/* Un ami envoie un lien : les mêmes 10 questions, sans compte. */
export default function Invitation({ code }) {
  const c = lireCode(code);
  if (!c) return <div className="invitation"><h1>Ce lien de défi n’est pas bon</h1><p className="intro">Il est peut-être coupé. Demande à ton ami de le renvoyer, ou crée ton propre défi.</p><Link className="pan" href="/defis">Voir les défis</Link></div>;
  return <div className="invitation"><div className="direction"><p>Défi entre amis</p><h1>Ton ami a fait {c.score} sur 10</h1><p>Tu auras exactement les mêmes questions. Fais mieux, puis renvoie-lui ton score.</p><Lancer type="ami" args={c}>Relever le défi <Ico n="fleche" /></Lancer></div><p className="petit doux">Pas de compte à créer. Compte trois minutes.</p></div>;
}
