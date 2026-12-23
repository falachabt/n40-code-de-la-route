import './globals.css';
import Demarrage from '../composants/Demarrage.jsx';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
const description = 'Le code de la route pour le permis B : leçons, séries corrigées, examens blancs de 40 questions, défis, situations en 3D et tous les panneaux. Gratuit, sans compte.';
export const metadata = {
  metadataBase: new URL(SITE), applicationName: 'N40', description,
  title: { default: 'N40, code de la route', template: '%s · N40' },
  openGraph: { type: 'website', locale: 'fr_FR', siteName: 'N40', title: 'N40, code de la route', description, images: [{ url: '/partage.png', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' }, formatDetection: { telephone: false }
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff', colorScheme: 'light' };

// Un élève déjà venu ne voit pas, une fraction de seconde, l'écran d'un débutant.
const connu = "try{if(localStorage.getItem('n40-etat'))document.documentElement.classList.add('connu')}catch(e){}";
export default function Racine({ children }) {
  return <html lang="fr" suppressHydrationWarning>
    <head><link rel="preload" href="/polices/overpass-5.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /><script dangerouslySetInnerHTML={{ __html: connu }} /></head>
    <body><Demarrage />{children}<div id="annonce" role="status" aria-live="polite" /></body>
  </html>;
}
