// Produit par scripts/client-api.mjs à partir de n40-api/client/n40.ts. Ne pas modifier ici.
// Client du serveur N40, sans dépendance. À copier dans le site. Voir CONTRAT.md.

export class ErreurN40 extends Error { code        ; http        ; constructor(code        , message        , http        ) { super(message); this.code = code; this.http = http; } }

export function clientN40({ base = '', fetch: f = (...a) => fetch(...a), WebSocket: ouvrir = u => new WebSocket(u) }          = {}) {
  async function appel   (methode        , chemin        , corps          , plus              = {})             {
    let r          ;
    try { r = await f(base + '/api/' + chemin, { method: methode, credentials: 'same-origin', cache: 'no-store', ...(methode === 'GET' ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps ?? {}) }), ...plus }); }
    catch { throw new ErreurN40('hors_ligne', 'Pas de connexion. Réessaie dans un instant.', 0); }
    const o = await r.json().catch(() => null)                                                               ;
    if (!r.ok || !o) throw new ErreurN40(o?.erreur?.code ?? 'indisponible', o?.erreur?.message ?? 'Le service est momentanément indisponible.', r.status); return o;
  }
  const e = encodeURIComponent;
  return {
    lienConnexion: (retour = '/') => `${base}/api/auth/google?retour=${e(retour)}`,
    moi: async () => { const r = await appel                                  ('GET', 'moi'); return r.moi ?? null; },
    renommer: async (pseudo        ) => (await appel              ('PATCH', 'moi', { pseudo })).moi,
    /** Ses amis voient-ils sa photo ? Elle, la voit toujours. */
    montrerPhoto: async (photo_visible         ) => (await appel              ('PATCH', 'moi', { photo_visible })).moi,
    /** Toutes ses données, en JSON : à enregistrer en fichier. Session Google seulement. */
    exporter: () => appel                         ('GET', 'moi/export'),
    deconnecter: (partout = false) => appel              ('POST', 'deconnexion', { partout }),
    supprimerCompte: () => appel              ('DELETE', 'moi', { confirmer: 'SUPPRIMER' }),
    appareils: async () => (await appel                           ('GET', 'appareils')).appareils,
    retirerAppareil: (id        ) => appel              ('DELETE', `appareils/${e(id)}`),
    /** Sur l'ordinateur sans Google : le code à afficher, puis `attendreAppareil` toutes les `intervalle_ms`. */
    demanderCode: () => appel              ('POST', 'appareil'),
    attendreAppareil: async () => (await appel                                                  ('POST', 'appareil/attente')).etat,
    /** Sur le téléphone : à qui est ce code, puis la confirmation. Toujours montrer l'avertissement avant de confirmer. */
    voirAppareil: async (code        ) => (await appel                                             ('POST', 'appareil/voir', { code })).appareil,
    confirmerAppareil: (code        , accepter         ) => appel              ('POST', 'appareil/confirmer', { code, accepter }),
    lireProgression:    () => appel                                     ('GET', 'progression'),
    /** `quitte` : quand la page se ferme. Le navigateur limite alors l'envoi à 64 Ko, au-delà il part normalement. */
    envoyerProgression:    (etat   , quitte = false) => appel                              ('POST', 'progression', { etat }, quitte && JSON.stringify(etat).length < 60_000 ? { keepalive: true } : {}),
    creerDefi: (d                                                                ) => appel                                                        ('POST', 'defis', d),
    defis: async () => (await appel                   ('GET', 'defis')).defis,
    /** La pastille : `nombre`. À l'ouverture et au retour au premier plan, pas plus d'une fois toutes les 30 s. */
    recus: () => appel                                                    ('GET', 'defis/recus'),
    accepterDefi: async (id        ) => (await appel                ('POST', `defis/${e(id)}/accepter`)).defi,
    refuserDefi: (id        ) => appel              ('POST', `defis/${e(id)}/refuser`),
    historique: ({ avant, ami }                                   = {}) => appel                                         ('GET', 'historique' + (avant || ami ? '?' + new URLSearchParams({ ...(avant ? { avant: String(avant) } : {}), ...(ami ? { ami } : {}) }) : '')),
    amis: () => appel                                                            ('GET', 'amis'),
    changerAmi: (id        , action                                     ) => appel              ('POST', `amis/${e(id)}`, { action }),
    defi: async (id        ) => (await appel                ('GET', `defis/${e(id)}`)).defi,
    detail: async (id        ) => (await appel                                                                                                                                                                     ('GET', `defis/${e(id)}/detail`)).questions,
    annuler: async (id        ) => (await appel                ('POST', `defis/${e(id)}/annuler`)).defi,
    invitation: async (code        ) => (await appel                            ('GET', `invitations/${e(code)}`)).invitation,
    accepter: async (code        ) => (await appel                ('POST', `invitations/${e(code)}/accepter`)).defi,
    refuser: (code        ) => appel              ('POST', `invitations/${e(code)}/refuser`),
    question: (id        ) => appel        ('POST', `defis/${e(id)}/question`),
    repondre: (id        , n        , choix          ) => appel         ('POST', `defis/${e(id)}/reponse`, { n, choix }),

    /** Le direct, avec reconnexion. Si le réseau bloque le WebSocket, passe seul par l'adresse du site. `fin` est appelé une seule fois : il n'y a plus rien à attendre. */
    direct(id        , { etat, liaison, erreur, fin }                                                                                                                                                                                             ) {
      let ws                   = null, ping                                            , retente                                           , essais = 0, arrete = false, dernier = 0, vu = false, rates = 0, relais = false, file           = [], enCours = false;
      const stop = (r                                                ) => { if (arrete) return; arrete = true; clearInterval(ping); clearTimeout(retente); if (r) fin?.(r); };
      const plusTard = () => { if (arrete) return; liaison?.(false); clearTimeout(retente); retente = setTimeout(relier, Math.min(8000, 500 * 2 ** essais++) + Math.random() * 300); };
      const definitif = (x         ) => { const c = (x             ).code; if (c === 'deja_fini') stop('finie'); else if (['introuvable', 'non_connecte', 'mauvais_mode'].includes(c)) { erreur?.(c, (x         ).message); stop('impossible'); } else return false; return true; };
      /* Sans WebSocket : on demande l'état environ une fois par seconde, et tout de suite après chaque geste. */
      async function passer() {
        if (arrete || enCours) return; enCours = true; clearTimeout(retente); const m = file[0]; let attente = 1100;
        try {
          const o = await appel                                                                  ('POST', `defis/${e(id)}/direct`, m ? { message: m } : {});
          if (m) file.shift(); if (essais) liaison?.(true); essais = 0; if (!arrete) { if (o.erreur) erreur?.(o.erreur.code, o.erreur.message); etat(o.etat); if (o.etat.phase === 'fin') stop(o.etat.statut === 'termine' || o.etat.motif ? 'finie' : 'close'); }
        } catch (x) { if (!definitif(x)) { if (!essais) liaison?.(false); attente = Math.min(8000, 1100 * 2 ** essais++); } }
        enCours = false; if (!arrete) retente = setTimeout(passer, file.length && !essais ? 0 : attente);
      }
      const basculer = () => { if (arrete || relais) return; relais = true; clearInterval(ping); clearTimeout(retente); const s = ws; ws = null; try { s?.close(); } catch { /* jamais ouvert */ } liaison?.(true); passer(); };
      async function relier() {
        if (arrete || relais) return; let url        ;
        try { url = (await appel                 ('POST', `defis/${e(id)}/ticket`)).url; }
        catch (x) { return definitif(x) ? undefined : plusTard(); }
        if (arrete) return; let s           ; try { s = ws = ouvrir(url); } catch { return basculer(); } dernier = Date.now(); let ferme = false;
        const delai = vu ? undefined : setTimeout(() => { if (!vu && !ferme) { ferme = true; basculer(); } }, 5000);           // rien reçu : ce réseau ne laisse pas passer
        const perdu = (code = 0) => { if (ferme) return; ferme = true; clearInterval(ping); clearTimeout(delai); if (code === 4000) return stop('ailleurs'); if (code === 4001) return stop('finie'); if (code === 4002) return stop('close'); if (!vu && ++rates >= 2) return basculer(); plusTard(); };
        s.onopen = () => { if (ferme) return s.close(); liaison?.(true); s.send('ping'); clearInterval(ping); ping = setInterval(() => { if (Date.now() - dernier > 25_000) { try { s.close(); } catch { /* déjà fermé */ } return perdu(); } if (s.readyState === 1) s.send('ping'); }, 10_000); };
        s.onmessage = m => { if (relais) return; dernier = Date.now(); if (typeof m.data !== 'string' || m.data === 'pong') return; const o = JSON.parse(m.data); if (o.t === 'etat') { essais = 0; vu = true; clearTimeout(delai); if (!arrete) etat(o); } else if (o.t === 'erreur') erreur?.(o.code, o.message); else if (o.t === 'ferme') { perdu(o.code); try { s.close(); } catch { /* déjà fermé */ } } };
        s.onclose = c => perdu(c.code);
      }
      const dire = (o        ) => { if (relais) { if (!arrete) { file.push(o); passer(); } } else if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
      relier();
      return { pret: () => dire({ t: 'pret' }), repondre: (n        , choix          ) => dire({ t: 'repondre', n, choix }), suite: (n        ) => dire({ t: 'suite', n }), quitter: () => dire({ t: 'quitter' }), fermer: () => { stop(); ws?.close(1000); if (relais && file.some(m => (m                 ).t === 'quitter')) appel('POST', `defis/${e(id)}/direct`, { message: { t: 'quitter' } }, { keepalive: true }).catch(() => {}); } };
    },
  };
}

