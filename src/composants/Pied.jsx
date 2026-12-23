import Link from 'next/link';
export default function Pied() { return <footer className="bas"><span>N40, code de la route, permis B.</span><Link href="/distance-arret">Distance d’arrêt</Link><Link href="/infos">Sources et limites</Link><Link href="/confidentialite">Confidentialité</Link></footer>; }
