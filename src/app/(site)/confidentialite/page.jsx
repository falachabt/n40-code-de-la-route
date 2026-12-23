import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Confidentialité', description: 'Ce que N40 garde de toi : rien sans compte, et le strict minimum avec un compte.', chemin: '/confidentialite' });
export default function Page() {
  return <div className="texte"><h1>Confidentialité</h1><p className="doux">Mise à jour le 23 décembre 2026.</p>
    <h2>Sans compte</h2><p>Tu peux tout faire sans compte et sans limite. Ta progression reste dans ton navigateur, sur ton appareil : elle ne nous est pas envoyée. Si tu effaces les données du navigateur, elle disparaît.</p>
    <h2>Avec un compte</h2><p>Le compte est facultatif. Il sert à deux choses : retrouver ta progression sur tes appareils, et jouer des défis à deux. Voici tout ce qui est gardé :</p>
    <ul><li>un identifiant technique donné par Google, pour te reconnaître à ta prochaine visite ;</li><li>ton pseudo, prérempli avec ton prénom et modifiable : c’est la seule chose que voit ton adversaire ;</li><li>l’adresse de ta photo de profil Google, pour te la montrer en haut de l’écran : elle passe par notre serveur, et ton adversaire ne la voit pas ;</li><li>le nom de tes appareils connectés, comme « Chrome sur Windows », tant qu’ils le sont ;</li><li>ta progression : réponses, leçons, scores, badges et réglages ;</li><li>tes défis : questions, réponses et résultats, effacés après 90 jours.</li></ul>
    <p>Ni ton adresse e-mail, ni ton nom de famille ne sont gardés. Rien n’est vendu, et rien n’est partagé avec d’autres services.</p>
    <h2>Cookies</h2><p>Si tu te connectes, un cookie garde ta session ouverte. Si tu te connectes par code, un second cookie relie l’ordinateur à son code et disparaît en 10 minutes. Il n’y a ni publicité, ni mesure d’audience, ni pistage.</p>
    <h2>Où sont les données</h2><p>Le site est hébergé par Vercel. Les comptes, la progression et les défis sont hébergés par Cloudflare. Comme tout hébergeur, ils traitent l’adresse IP des visiteurs pour afficher le site et le protéger.</p>
    <h2>Tout supprimer</h2><p>Sans compte : page Profil et réglages, « Effacer toute ma progression ». Avec un compte : la suppression se fait depuis ton profil, et elle est immédiate. Tes données et tes sessions sont effacées ; un adversaire garde seulement le résultat de votre défi, sans ton pseudo.</p>
    <h2>Une question</h2><p>Écris-nous sur <a href="https://github.com/falachabt/n40-code-de-la-route/issues" rel="noopener">la page publique du projet</a>, sans y mettre d’information personnelle.</p></div>;
}
