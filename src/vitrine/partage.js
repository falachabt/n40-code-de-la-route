// Image de partage propre à la page.
export const partage = (m, nom, alt) => { const images = [{ url: `/vitrine/partage-${nom}.jpg`, width: 1200, height: 630, alt }]; return { ...m, openGraph: { ...m.openGraph, images }, twitter: { ...m.twitter, images } }; };
