'use client';
export default function Panne({ reset }) { return <main id="vue" className="perdu"><span className="eb">Déviation</span><h1>Quelque chose a calé</h1><p className="intro">Ta progression est gardée. Réessaie, ou recharge la page.</p><button className="pan" type="button" onClick={() => reset()}>Réessayer</button></main>; }
