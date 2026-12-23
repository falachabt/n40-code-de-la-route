import Link from 'next/link';
export const metadata = { title: 'Page introuvable' };
export default function Perdu() { return <main id="vue" className="perdu"><span className="eb">Sans issue</span><h1>Cette route n’existe pas</h1><p className="intro">L’adresse est fausse ou la page a changé de place.</p><Link className="pan" href="/route">Retour à la route</Link></main>; }
