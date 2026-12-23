'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ETAPES, KM_TOTAL, ARRIVEE } from '../moteur/data/cours.js';
import { suivant, km } from '../moteur/js/parcours.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { aRevoir } from '../lib/series.js';
import { pl, duNom } from '../lib/textes.js';
import { useLancer } from './Lancer.jsx';
import Ico from './Ico.jsx';
import Panneau from './Panneau.jsx';
import { lienLecon } from '../lib/adresses.js';
import Route from './Route.jsx';
import { questionFaite } from './QuestionDuJour.jsx';
import Feuille from './Feuille.jsx';

export default function Accueil() {
  const { pret, etat } = useEtat(), B = useBanque(), L = useLancer(), r = useRouter(), S = suivant(etat), fait = km(etat), debut = !fait;
  const gardee = pret ? E.serieGardee() : null, jour = pret ? etat.jour[E.jourDe()] : null, n = pret && B ? aRevoir(B).length : 0, auj = pret ? E.faitLe(E.jourDe()) : 0, suite = pret ? E.serieJours() : 0, fait3d = pret ? questionFaite() : null;
  const quoi = !S ? 'Il reste les examens blancs.' : S.type === 'lecon' ? (debut ? 'Première leçon' : 'Prochaine leçon') : S.type === 'halte' ? 'Halte panneaux' : 'Prochain arrêt';
  const continuer = () => !S ? r.push('/examens') : S.type === 'lecon' ? r.push(lienLecon(S.id)) : L.lancer(S.type, { id: S.id });
  return <><Feuille />
    {gardee && gardee.i < gardee.ids.length && <div className="reprise"><p>{gardee.titre} : question {gardee.i + 1}{gardee.ids.length <= 90 && ` sur ${gardee.ids.length}`}</p><Link className="pan blanc" href="/serie">Reprendre <Ico n="fleche" /></Link></div>}
    <div className="une">
      <div className="selon-etat depart"><h1>{debut ? 'Ton permis commence ici' : S ? 'Reprends la route' : 'Tu as fini la N40'}</h1>
        <div className="direction"><p>{quoi}</p><dl><div><dt>{!S ? 'Tu es à la mer' : S.type === 'peage' ? `Péage ${duNom(S.e.ville)}` : S.titre}</dt></div>{S && <div className="secondaire"><dt>{S.e.ville}</dt><dd>étape {ETAPES.indexOf(S.e) + 1}</dd></div>}<div><dt>{ARRIVEE}</dt><dd>{KM_TOTAL - fait} km</dd></div></dl>
          <button className="pan" type="button" onClick={continuer}>{debut ? 'Commencer' : S ? 'Continuer' : 'Passer un examen'} <Ico n="fleche" /></button></div></div>
    <div className="raccourcis selon-etat">
      <Link className="tuile du-jour-tuile" href="/question-du-jour"><img src="/question-du-jour.webp" alt="" width="720" height="450" /><b>Question du jour</b><span>{fait3d ? (fait3d.ok ? 'Réussie. La prochaine demain' : 'Ratée. Revois la correction') : 'Un carrefour en 3D : qui passe ?'}</span></Link>
      <button className="tuile" type="button" onClick={() => jour ? r.push('/defis') : L.lancer('jour')}><Panneau code="AB2" deco presse /><b>Défi du jour</b><span>{jour ? `Fait : ${jour.score} sur ${jour.n}` : '10 questions, les mêmes pour tous'}</span></button>
      <button className="tuile" type="button" onClick={() => n ? L.lancer('revoir') : r.push('/series')}><Panneau code="B2c" deco presse /><b>Mes erreurs</b><span>{n ? `${pl(n, 'question')} à revoir` : 'Rien à revoir pour l’instant'}</span></button>
      <Link className="tuile" href="/examens"><Panneau code="AB4" deco presse /><b>Examen blanc</b><span>40 questions, 20 s chacune</span></Link>
      <Link className="tuile" href="/progres"><Panneau code="C207" deco presse /><b>{pl(auj, 'réponse')} aujourd’hui</b><span>Objectif : {etat.reg.but}{suite > 1 ? `. ${suite} jours de suite` : ''}</span></Link>
    </div></div>
    <section className="parcours"><h2>De Strasbourg à {ARRIVEE}</h2><p className="intro">Chaque borne est une leçon. Tu peux les ouvrir dans l’ordre que tu veux.</p><Route /></section>
  </>;
}
