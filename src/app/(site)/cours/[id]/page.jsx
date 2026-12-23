import { notFound } from 'next/navigation';
import { LECONS } from '../../../../moteur/data/cours.js';
import Lecon from '../../../../composants/Lecon.jsx';
export const dynamicParams = false;
export const generateStaticParams = () => LECONS.map(l => ({ id: l.id }));
export async function generateMetadata({ params }) { const { id } = await params, l = LECONS.find(l => l.id === id); return l ? { title: l.titre, description: l.retenir.join(' '), alternates: { canonical: `/cours/${id}` } } : {}; }
export default async function Page({ params }) { const { id } = await params; if (!LECONS.some(l => l.id === id)) notFound(); return <Lecon id={id} />; }
