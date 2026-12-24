'use client';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { pl } from '../lib/textes.js';
import { COMPTES } from '../lib/compte.js';
import { questionFaite } from './QuestionDuJour.jsx';
import DefisDeux, { DefisRecus } from './DefisDeux.jsx';
import SansCompte from './SansCompte.jsx';
import Lancer from './Lancer.jsx';
import { Liste, Rangee } from './Liste.jsx';
import Titre from './Titre.jsx';
export default function Defis() {
  const { pret, etat } = useEtat(), R = etat.rec, j = pret ? etat.jour[E.jourDe()] : null, qj = pret ? questionFaite() : null, suite = pret ? E.serieJours() : 0;
  return <div className="page"><Titre>Défis</Titre>
    {COMPTES && <DefisRecus />}
    <div className="groupes"><div className="haut">
      <section className="groupe">
        <div className="direction vedette"><div><h2>Défi du jour</h2><p>10 questions, les mêmes pour tout le monde.</p><p className="selon-etat">{j ? `Ton score : ${j.score} / ${j.n}` : suite ? `${pl(suite, 'jour')} de suite` : 'Un seul essai'}</p></div><Lancer type="jour" disabled={!!j}>{j ? 'Fait' : 'Jouer'}</Lancer></div></section></div>
      {COMPTES ? <DefisDeux /> : <Liste titre="À deux"><SansCompte /></Liste>}
      <Liste titre="En solo">
        <Rangee href="/question-du-jour" ico="question" titre="Question du jour" note="Un carrefour en 3D, qui passe ?" valeur={qj ? qj.ok ? 'Réussie' : 'À revoir' : null} ton={qj?.ok ? 'bon' : ''} />
        <Rangee type="faute" ico="defis" titre="Sans faute" note="Jusqu’à la première erreur" valeur={R.faute ? `Record ${R.faute}` : null} />
        <Rangee type="chrono" ico="examens" titre="Contre la montre" note="Des panneaux, en 60 secondes" valeur={R.chrono ? `Record ${R.chrono}` : null} />
        <Rangee type="croix" ico="croisement" titre="Carrefours 3D" note="10 fois, qui passe ?" valeur={R.croix ? `Record ${R.croix}` : null} />
      </Liste>
    </div></div>;
}
