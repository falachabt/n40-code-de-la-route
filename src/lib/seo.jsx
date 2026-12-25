// Métadonnées et données structurées. Une page = un titre, une description et une adresse canonique à elle.
// L'adresse du site, écrite ici : les trois adresses du projet (n40code.fr, www et l'ancienne) désignent toutes n40code.fr aux moteurs de recherche.
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL ? 'https://n40code.fr' : 'http://localhost:3000');
const court = (s, n = 158) => { s = s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:.]$/, '') + '…'; };
const IMAGE = { url: '/vitrine/partage-accueil.jpg', width: 1200, height: 630, alt: 'N40, le code de la route' };
export function meta({ titre, absolu, description, chemin, index = true }) {
  const d = description && court(description);
  return { title: absolu ? { absolute: absolu } : titre, description: d, alternates: chemin ? { canonical: chemin } : undefined, robots: index ? undefined : { index: false, follow: true }, openGraph: { type: 'website', locale: 'fr_FR', siteName: 'N40, code de la route', title: absolu ?? titre, description: d, url: chemin, images: [IMAGE] }, twitter: { card: 'summary_large_image', title: absolu ?? titre, description: d } };
}
export const ORG = { '@type': 'Organization', '@id': SITE + '/#editeur', name: 'N40, code de la route', url: SITE, logo: SITE + '/icone-512.png' };
export const fil = L => { const A = L[0]?.[1] === '/' ? L.map(([n, c], i) => i ? [n, c] : ['N40, code de la route', c]) : [['N40, code de la route', '/'], ...L]; return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: A.map(([name, chemin], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + chemin })) }; };
export function Donnees({ d }) { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />; }
