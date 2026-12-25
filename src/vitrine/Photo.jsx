import PHOTOS from './photos.js';
/* « forme » : 'vue' (16 × 10), ou 'grande' : plus définie, et recadrée en hauteur sur téléphone. */
export default function Photo({ nom, forme = 'vue', alt = '', vite, className }) {
  const P = PHOTOS[nom], g = forme === 'grande', L = P[g ? 'grand' : 'vue'];
  return <picture className={className}>
    {g && <source media="(max-width: 699px) and (orientation: portrait)" srcSet={P.haut.src} />}
    <img src={L.src} {...(g && P.vue ? { srcSet: `${P.vue.src} ${P.vue.width}w, ${L.src} ${L.width}w`, sizes: '(max-width: 699px) 100vw, 1200px' } : {})} width={L.width} height={L.height} alt={alt} loading={vite ? 'eager' : 'lazy'} fetchPriority={vite ? 'high' : undefined} decoding="async" draggable="false" />
  </picture>;
}
