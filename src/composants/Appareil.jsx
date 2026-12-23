'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api, useCompte } from '../lib/compte.js';
import Connexion from './Connexion.jsx';
const beau = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(?=.)/, '$1-');          // écrit comme sur l'ordinateur, pour comparer d'un coup d'œil
/* Côté téléphone : saisir ou scanner le code d'un ordinateur, vérifier, puis accepter. La confirmation est toujours demandée, même après un QR code. */
export default function Appareil() {
  const { etat, moi } = useCompte(), url = useSearchParams().get('code') ?? '', [code, setCode] = useState(''), [vu, setVu] = useState(null), [fini, setFini] = useState(null), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  const google = moi && moi.session !== 'code';
  const voir = useCallback(async c => { setOccupe(true); setNon(''); try { setVu({ code: beau(c), ...await api.voirAppareil(beau(c)) }); } catch (e) { setNon(e.message); } setOccupe(false); }, []);
  useEffect(() => { if (url) { setCode(url); if (google) voir(url); } }, [url, google, voir]);
  const repondre = async oui => { setOccupe(true); setNon(''); try { await api.confirmerAppareil(vu.code, oui); setFini(oui); } catch (e) { setNon(e.message); if (e.code === 'code_inconnu') setVu(null); } setOccupe(false); };
  const cadre = x => <div className="page compte-page appareil-page">{x}</div>;
  if (etat === 'attente') return cadre(<p className="charge">Un instant…</p>);
  if (fini != null) return cadre(<><h1>{fini ? 'Appareil connecté' : 'Connexion refusée'}</h1><p className="intro">{fini ? `${vu.nom} ouvre ton compte. Tu peux le déconnecter à tout moment depuis ton profil.` : 'Cet appareil n’a pas accès à ton compte.'}</p><Link className="pan" href="/compte">Voir mon profil</Link></>);
  if (!moi) return cadre(<><h1>Connecter un autre appareil</h1><p className="intro">Connecte-toi d’abord sur ce téléphone. Tu pourras ensuite accepter ton ordinateur.</p><Connexion className="large" parCode={false} /></>);
  if (!google) return cadre(<><h1>Connecter un autre appareil</h1><p className="intro">Cet appareil est lui-même connecté par code. Passe par celui où tu es connecté avec Google.</p><Link className="pan" href="/compte">Voir mon profil</Link></>);
  if (vu) return cadre(<><h1>Connecter cet appareil ?</h1><div className="carte-compte code-vu"><p className="code">{vu.code}</p><p><b>{vu.nom}</b></p></div>
    <p className="bandeau">Ne confirme que si ce code est affiché devant toi. Si quelqu’un te l’a envoyé, refuse : il aurait accès à ton compte.</p>
    <button type="button" className="pan large" disabled={occupe} onClick={() => repondre(true)}>Connecter cet appareil</button><button type="button" className="pan blanc large" disabled={occupe} onClick={() => repondre(false)}>Refuser</button><p className="petit" role="alert">{non}</p></>);
  return cadre(<><h1>Connecter un autre appareil</h1><ol className="etapes-code"><li>Sur l’ordinateur, ouvre N40 et touche « Se connecter ».</li><li>Choisis « Google est bloqué ici ? Utilise ton téléphone ».</li><li>Écris ici le code affiché.</li></ol>
    <form onSubmit={ev => { ev.preventDefault(); voir(code); }}><label htmlFor="a-code">Code affiché sur l’ordinateur</label><div className="recherche-ligne"><input type="text" id="a-code" className="code" value={code} onChange={ev => setCode(ev.target.value.toUpperCase())} placeholder="XXXX-XXXX" minLength={8} maxLength={12} required autoComplete="off" autoCapitalize="characters" spellCheck={false} /><button className="pan" disabled={occupe}>Continuer</button></div></form><p className="petit" role="alert">{non}</p></>);
}
