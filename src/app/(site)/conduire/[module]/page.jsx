import { notFound } from 'next/navigation';
import { ModuleConduite } from '../../../../composants/Conduire.jsx';
import { MODULES, lienModule, module as trouver } from '../../../../lib/conduite.js';
import { Donnees, fil, meta } from '../../../../lib/seo.jsx';
export const dynamicParams = false;
export const generateStaticParams = () => MODULES.map(m => ({ module: m.id }));
export async function generateMetadata({ params }) { const m = trouver((await params).module); return m ? meta({ titre: `${m.titre} : s’entraîner à conduire`, description: `${m.resume} ${m.situations.map(s => s.titre).join(', ')}. Simulateur de conduite gratuit.`, chemin: lienModule(m.id) }) : {}; }
export default async function Page({ params }) { const m = trouver((await params).module); if (!m) notFound(); return <><Donnees d={fil([['Conduire', '/conduire'], [m.titre, lienModule(m.id)]])} /><ModuleConduite id={m.id} /></>; }
