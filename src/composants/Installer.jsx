'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COMPTES, useCompte } from '../lib/compte.js';
import { aProposer, appareil, auRetour, enApplication, garderHorsLigne, installer, noterFait, refuser, suivreInstallation, useInstaller } from '../lib/installer.js';
import { libre, panneauMontre, remis, useRecus } from '../lib/recus.js';
import { aLAncienne } from '../lib/demenagement.js';
import { useEtat } from '../lib/usage.js';
import Ico from './Ico.jsx';
import { Liste, Rangee } from './Liste.jsx';
import Tiroir from './Tiroir.jsx';

/* Les gestes, avec les mots exacts des menus. [icône, texte] */
const PARTAGER = { iphone: v => v >= 26 ? ['points', <>Touche <b>•••</b> à droite de l’adresse, puis <b>Partager</b>. Si tu vois déjà l’icône Partager, touche-la.</>] : ['envoyer', <>Touche <b>Partager</b>, en bas de l’écran.</>], ipad: () => ['envoyer', <>Touche <b>Partager</b>, en haut à droite.</>] };
const FIN = [['plus', <>Fais défiler et choisis <b>Sur l’écran d’accueil</b>.</>], ['coche', <>Touche <b>Ajouter</b>, en haut à droite.</>]];
function gestes({ sys, ios, nav, v }) {
  if (ios) return [nav === 'safari' ? PARTAGER[sys](v) : nav === 'chrome' ? ['envoyer', <>Touche <b>Partager</b>, à droite de l’adresse.</>] : ['points', <>Ouvre le menu du navigateur, puis <b>Partager</b>.</>], ...FIN];
  if (nav === 'samsung') return [['menu', <>Touche le menu <b>☰</b>, en bas à droite.</>], ['plus', <>Choisis <b>Ajouter la page à</b>, puis <b>Écran d’accueil</b>.</>], ['coche', <>Confirme avec <b>Ajouter</b>.</>]];
  return [['points', <>Ouvre le menu <b>⋮</b> du navigateur.</>], ['plus', <>Choisis <b>Installer</b> ou <b>Ajouter à l’écran d’accueil</b>.</>], ['coche', 'Confirme.']];
}
const Tete = ({ children }) => <div className="qui"><img src="/icone-192.png" width="56" height="56" alt="" className="icone-app" /><p>{children}</p></div>;

function Copier() {
  const [dit, setDit] = useState('');
  return <><button type="button" className="pan large" data-focus onClick={async () => { const adresse = location.origin + '/route'; try { await navigator.clipboard.writeText(adresse); setDit('Adresse copiée.'); } catch { setDit(adresse); } }}>Copier l’adresse</button><p className="petit" role="status">{dit}</p></>;
}

export function PanneauInstaller({ fermer: fini, plusTard }) {
  const [app] = useState(() => appareil()), { etat } = useEtat(), { moi } = useCompte(), { demande } = useInstaller(), [occupe, setOccupe] = useState(false), [fait, setFait] = useState(false), [direct] = useState(!!demande), [rate, setRate] = useState(false);
  const seul = app.ios && !moi && etat.sess.length > 0;                 // sur iPhone, l'application a sa propre mémoire : la progression d'invité n'y passe pas
  const lancer = async fermer => { setOccupe(true); const oui = await installer(); setOccupe(false); if (oui) { noterFait(); return setFait(true); } if (plusTard) fermer(); else setRate(true); };
  return <Tiroir titre={fait ? 'C’est installé' : 'N40 sur ton téléphone'} className="etroite" fermer={() => fini(fait)}>{fermer => <div className="installer">
    {fait ? <><Tete>L’icône N40 arrive sur ton écran d’accueil. Tu peux continuer ici, ta progression suit.</Tete><button type="button" className="pan large" data-focus onClick={fermer}>Continuer</button></>
      : app.dans ? <><Tete>Ouvre d’abord N40 dans {app.ios ? 'Safari' : 'Chrome'}. Ici, tu es dans le navigateur d’une autre application, qui ne sait pas installer.</Tete><Copier /></>
        : direct && !rate ? <><Tete>Une icône sur ton écran d’accueil, et N40 s’ouvre comme une application. Pas besoin du Play Store.</Tete><button type="button" className="pan large" data-focus disabled={occupe} onClick={() => lancer(fermer)}>Installer</button><button type="button" className="lien" disabled={occupe} onClick={fermer}>Plus tard</button></>
          : <><Tete>Une icône sur ton écran d’accueil, et N40 s’ouvre comme une application. {app.ios ? 'Trois gestes, sans l’App Store.' : 'Trois gestes, sans le Play Store.'}</Tete>
            {seul && COMPTES && <p className="note-installer"><Link href="/compte" onClick={fermer}>Connecte-toi d’abord</Link> : l’application s’ouvre sans ta progression d’invité.</p>}
            <ol className="gestes">{gestes(app).map(([i, t], k) => <li key={k}><Ico n={i} /><span>{t}</span></li>)}</ol>
            <button type="button" className="pan large" data-focus onClick={() => { noterFait(); fini(true); }}>C’est fait</button><button type="button" className="lien" onClick={fermer}>Plus tard</button></>}</div>}</Tiroir>;
}

/* Sur les pages du site seulement, jamais pendant une série, un examen ou un défi. Le panneau attend un moment calme, et passe après un défi reçu et la question du jour. */
const CALMES = ['/route', '/series', '/examens', '/progres', '/resultat'];
export default function Installer() {
  const ici = usePathname(), { pret, etat } = useEtat(), { etat: compte, moi } = useCompte(), R = useRecus(), I = useInstaller(), [ouvert, setOuvert] = useState(false);
  const attend = COMPTES && (compte === 'attente' || (moi && !R.lu)), defi = R.recus.some(d => !remis(d.id));
  useEffect(() => { suivreInstallation(); const t = setTimeout(garderHorsLigne, 4000); document.addEventListener('visibilitychange', auRetour); return () => { clearTimeout(t); document.removeEventListener('visibilitychange', auRetour); }; }, []);
  useEffect(() => {
    if (!pret || ouvert || attend || defi || !CALMES.includes(ici) || !aProposer(etat)) return;
    const t = setTimeout(() => { if (!libre() || !aProposer(etat)) return; panneauMontre(); setOuvert(true); }, ici === '/resultat' ? 4000 : 2500); return () => clearTimeout(t);
  }, [pret, etat, attend, defi, ici, I, ouvert]);
  return ouvert ? <PanneauInstaller plusTard fermer={fait => { if (!fait) refuser(); setOuvert(false); }} /> : null;
}

/* Dans le profil : toujours là, tant que l'application n'est pas installée. */
/* Dans le profil, toujours là hors de l'application : une icône retirée doit pouvoir être remise, même si le navigateur ne le dit pas. */
export function LigneInstaller() {
  const I = useInstaller(), [app, setApp] = useState(null), [ouvert, setOuvert] = useState(false); useEffect(() => setApp(appareil()), []);
  if (!ouvert && (!app || aLAncienne() || !I.pret || enApplication() || (app.sys === 'ordi' && !I.demande))) return null;
  return <Liste titre="Application"><Rangee ico="telephone" titre="Installer N40" note={app.sys === 'ordi' ? 'Une fenêtre à part, sans barre d’adresse' : 'Une icône sur ton écran d’accueil'} onClick={() => setOuvert(true)} />{ouvert && <li className="hors"><PanneauInstaller fermer={() => setOuvert(false)} /></li>}</Liste>;
}
