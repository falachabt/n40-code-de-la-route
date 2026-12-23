'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ARRIVEE, KM_TOTAL } from '../moteur/data/cours.js';
import { suivant, km } from '../moteur/js/parcours.js';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { duNom, typo } from '../lib/textes.js';
import { lienLecon } from '../lib/adresses.js';
import { useLancer } from './Lancer.jsx';
import Ico from './Ico.jsx';
import Route, { Sommaire } from './Route.jsx';
import { questionFaite } from './QuestionDuJour.jsx';
import Feuille from './Feuille.jsx';

/* L'écran d'arrivée : le grand panneau de la prochaine étape, une ligne (série à finir, question du jour), puis la route. */
export default function Accueil() {
  const { pret, etat } = useEtat(), L = useLancer(), r = useRouter(), S = suivant(etat), fait = km(etat), debut = !fait, [entiere, setEntiere] = useState(false);
  const gardee = pret ? E.serieGardee() : null, aFinir = gardee && gardee.i < gardee.ids.length, qj = pret ? questionFaite() : null;
  const quoi = !S ? 'Tu es à la mer' : S.type === 'lecon' ? (debut ? 'Première leçon' : 'Prochaine leçon') : S.type === 'halte' ? 'Halte panneaux' : 'Prochain arrêt', titre = !S ? 'Les examens blancs' : S.type === 'peage' ? `Péage ${duNom(S.e.ville)}` : typo(S.titre);
  const continuer = () => !S ? r.push('/examens') : S.type === 'lecon' ? r.push(lienLecon(S.id)) : L.lancer(S.type, { id: S.id });
  return <><Feuille />
    <div className="accueil">
      <div className="cote selon-etat">
        <div className="direction"><p>{quoi}</p><dl><div><dt>{titre}</dt></div><div><dt>{ARRIVEE}</dt><dd>{KM_TOTAL - fait} km</dd></div></dl><button className="pan" type="button" onClick={continuer}>{debut ? 'Commencer' : 'Continuer'} <Ico n="fleche" /></button></div>
        <div className="lignes">{aFinir && <Link className="ligne jaune" href="/serie"><span><b>À finir</b><small>{gardee.titre}, {gardee.mode === 'mort' ? `${gardee.i}\u00a0de\u00a0suite` : `${gardee.i}\u00a0sur\u00a0${gardee.ids.length}`}</small></span></Link>}
          <Link className="ligne" href="/question-du-jour"><span><b>Question du jour</b><small className={qj ? (qj.ok ? 'reussie' : 'ratee') : ''}>{!qj ? 'Qui passe ?' : qj.ok ? <><Ico n="coche" />Réussie</> : 'Ratée, à revoir'}</small></span></Link></div>
        <Sommaire montrer={() => setEntiere(true)} />
      </div>
      <section className="parcours selon-etat"><h1 className="sr">Ma route, de Strasbourg à {ARRIVEE}</h1><Route entiere={entiere} montrer={() => setEntiere(true)} /></section>
    </div></>;
}
