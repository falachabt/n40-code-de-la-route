import PHOTOS from './photos.js';
/* « forme » : 'vue', 'large', ou 'pare-brise' (en hauteur sur téléphone, moins large sur tablette, en largeur ailleurs). */
export default function Photo({ nom, forme = 'vue', alt = '', vite, className }) {
  const P = PHOTOS[nom], b = forme === 'pare-brise', L = P[b ? 'large' : forme];
  return <picture className={className}>
    {b && <source media="(max-width: 699px)" srcSet={P.haut.src} />}{b && <source media="(max-width: 999px)" srcSet={P.moyen.src} />}
    <img src={L.src} width={L.width} height={L.height} alt={alt} loading={vite ? 'eager' : 'lazy'} fetchPriority={vite ? 'high' : undefined} decoding="async" draggable="false" />
  </picture>;
}
