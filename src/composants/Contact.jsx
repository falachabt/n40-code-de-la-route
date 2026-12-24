import { EDITEUR, PROJET } from '../lib/legal.js';
/* Qui édite N40 et comment lui écrire. Sans informations validées par l'éditeur, seulement le contact public déjà en place. */
export default function Contact() {
  if (!EDITEUR) return <p>Écris-nous sur <a href={PROJET} rel="noopener">la page publique du projet</a>. Tout le monde peut la lire : n’y mets aucune information personnelle.</p>;
  const { nom, adresse, contact, telephone, siren } = EDITEUR;
  return <p>{nom}{adresse && <><br />{adresse}</>}{siren && <><br />SIREN {siren}</>}{telephone && <><br />{telephone}</>}{contact && <><br />{contact.includes('@') ? <a href={'mailto:' + contact}>{contact}</a> : <a href={contact}>Nous écrire</a>}</>}</p>;
}
