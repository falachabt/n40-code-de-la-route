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

/* L'écran d'arrivée montre la route. Au-dessus : la prochaine étape, puis au plus une ligne (série à finir ou question du jour). */
export default function Accueil() {
  const { pret, etat } = useEtat(), L = useLancer(), r = useRouter(), S = suivant(etat), fait = km(etat), debut = !fait, [entiere, setEntiere] = useState(false);
  const gardee = pret ? E.serieGardee() : null, aFinir = gardee && gardee.i < gardee.ids.length, vue = pret && !!questionFaite();
  const quoi = !S ? 'Tu es à la mer' : S.type === 'lecon' ? (debut ? 'Première leçon' : 'Prochaine leçon') : S.type === 'halte' ? 'Halte panneaux' : 'Prochain arrêt', titre = !S ? 'Les examens blancs' : S.type === 'peage' ? `Péage ${duNom(S.e.ville)}` : typo(S.titre);
  const continuer = () => !S ? r.push('/examens') : S.type === 'lecon' ? r.push(lienLecon(S.id)) : L.lancer(S.type, { id: S.id });
  return <><Feuille />
    <div className="accueil">
      <div className="cote selon-etat">
        <div className="direction"><div><p>{quoi}</p><b>{titre}</b></div><button className="pan" type="button" onClick={continuer}>{debut ? 'Commencer' : 'Continuer'} <Ico n="fleche" /></button></div>
        {aFinir ? <Link className="ligne jaune" href="/serie"><span><b>À finir :</b> {gardee.titre}, {gardee.i} sur {gardee.ids.length}</span><Ico n="chevron" /></Link> : !vue && <Link className="ligne" href="/question-du-jour"><span><b>Question du jour :</b> qui passe&nbsp;?</span><Ico n="chevron" /></Link>}
        <Sommaire montrer={() => setEntiere(true)} />
      </div>
      <section className="parcours selon-etat"><div className="cap"><h1>De Strasbourg à {ARRIVEE}</h1><span>{KM_TOTAL - fait} km</span></div><Route entiere={entiere} montrer={() => setEntiere(true)} /></section>
    </div></>;
}
