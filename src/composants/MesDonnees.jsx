'use client';
import { useState } from 'react';
import * as E from '../lib/etat.js';
import { FAIT } from '../lib/legal.js';
/* Profil, juste au-dessus de « Supprimer mon compte ». Un fichier JSON : lisible par une personne et par un autre service.
   En invité, le fichier est fait sur l'appareil. Avec un compte, il vient du serveur (GET /api/moi/export). */
export default function MesDonnees({ moi }) {
  const [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  if (moi && (!FAIT.export || moi.session !== 'google')) return null;
  const prendre = async () => {
    setOccupe(true); setNon('');
    try {
      let texte; if (moi) { const r = await fetch('/api/moi/export', { cache: 'no-store' }); if (!r.ok) throw 0; texte = JSON.stringify(await r.json(), null, 2); } else texte = JSON.stringify({ service: 'N40', progression: E.etat }, null, 2);
      const a = document.createElement('a'), u = URL.createObjectURL(new Blob([texte], { type: 'application/json' })); a.href = u; a.download = `n40-mes-donnees-${E.jourDe()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    } catch { setNon('Le fichier n’a pas pu être préparé. Réessaie dans un instant.'); } setOccupe(false);
  };
  return <section><h2>Mes données</h2><p className="doux">{moi ? 'Tout ce que N40 garde sur toi, dans un fichier.' : 'Ta progression, dans un fichier.'}</p><button type="button" className="pan blanc" disabled={occupe} onClick={prendre}>Télécharger mes données</button><p className="petit" role="alert">{non}</p></section>;
}
