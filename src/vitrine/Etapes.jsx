'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Photo from './Photo.jsx';

/* La route de Strasbourg à Arcachon. Sur ordinateur la vue suit la voiture ; sur téléphone la route défile de côté. */
export default function Etapes({ etapes, arrivee, total }) {
  const [la, setLa] = useState(0), liste = useRef(null);
  useEffect(() => {
    const L = [...liste.current.children].slice(0, etapes.length), o = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) setLa(+e.target.dataset.i); }, { rootMargin: '-46% 0px -53% 0px' });
    if (matchMedia('(min-width: 1000px)').matches) L.forEach(l => o.observe(l)); return () => o.disconnect();
  }, [etapes.length]);
  return <div className="v-trajet" style={{ '--la': la }}>
    <div className="v-ecran" aria-hidden="true">{etapes.map((e, i) => <Photo key={e.ville} nom={e.scene} className={'v-photo' + (i === la ? ' la' : '')} />)}<span className="eb">{etapes[la].ville}</span><span className="v-km">{total - etapes[la].km} km</span></div>
    <ol className="v-etapes" ref={liste}>
      {etapes.map((e, i) => <li key={e.ville} data-i={i} className={i === la ? 'la' : ''} onPointerEnter={ev => { if (ev.pointerType === 'mouse') setLa(i); }}><Link href={e.lien}>
        <Photo nom={e.scene} className="v-mini" alt="" /><span className="eb">{e.ville}</span><span className="v-quoi"><b>{e.titre}</b><small>{e.n} leçons</small></span></Link></li>)}
      <li className="v-mer"><span className="eb mer">{arrivee}</span><span className="v-quoi"><b>L’arrivée</b><small>Il reste l’examen</small></span></li>
    </ol>
  </div>;
}
