import Link from 'next/link';
/* Sous « Continuer avec Google » : l'information est donnée avant que Google nous transmette quoi que ce soit. Pas de case, pas d'acceptation. */
export default function InfoCompte() { return <p className="petit doux">Google nous transmet ton nom et ta photo. On garde ton prénom comme pseudo, ta photo et un identifiant, pour ton compte et tes défis. Moins de 15 ans ? Demande l’accord d’un parent. <Link href="/confidentialite">Tes données et tes droits</Link></p>; }
