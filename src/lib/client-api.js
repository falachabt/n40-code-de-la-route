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
    deconnecter: (partout = false) => appel              ('POST', 'deconnexion', { partout }),
    supprimerCompte: () => appel              ('DELETE', 'moi', { confirmer: 'SUPPRIMER' }),
    lireProgression:    () => appel                                     ('GET', 'progression'),
    /** `quitte` : quand la page se ferme. Le navigateur limite alors l'envoi à 64 Ko, au-delà il part normalement. */
    envoyerProgression:    (etat   , quitte = false) => appel                              ('POST', 'progression', { etat }, quitte && JSON.stringify(etat).length < 60_000 ? { keepalive: true } : {}),
    creerDefi: (d                                                  ) => appel                              ('POST', 'defis', d),
    defis: async () => (await appel                   ('GET', 'defis')).defis,
    defi: async (id        ) => (await appel                ('GET', `defis/${e(id)}`)).defi,
    detail: async (id        ) => (await appel                                                                                                                                                                     ('GET', `defis/${e(id)}/detail`)).questions,
    annuler: async (id        ) => (await appel                ('POST', `defis/${e(id)}/annuler`)).defi,
    invitation: async (code        ) => (await appel                            ('GET', `invitations/${e(code)}`)).invitation,
    accepter: async (code        ) => (await appel                ('POST', `invitations/${e(code)}/accepter`)).defi,
    refuser: (code        ) => appel              ('POST', `invitations/${e(code)}/refuser`),
    question: (id        ) => appel        ('POST', `defis/${e(id)}/question`),
    repondre: (id        , n        , choix          ) => appel         ('POST', `defis/${e(id)}/reponse`, { n, choix }),

    /** Le direct, avec reconnexion. `fin` est appelé une seule fois : il n'y a plus rien à attendre. */
    direct(id        , { etat, liaison, erreur, fin }                                                                                                                                                                                             ) {
      let ws                   = null, ping                                            , retente                                           , essais = 0, arrete = false, dernier = 0;
      const stop = (r                                                ) => { if (arrete) return; arrete = true; clearInterval(ping); clearTimeout(retente); if (r) fin?.(r); };
      const plusTard = () => { if (arrete) return; liaison?.(false); clearTimeout(retente); retente = setTimeout(relier, Math.min(8000, 500 * 2 ** essais++) + Math.random() * 300); };
      async function relier() {
        if (arrete) return; let url        ;
        try { url = (await appel                 ('POST', `defis/${e(id)}/ticket`)).url; }
        catch (x) { const c = (x             ).code; if (c === 'deja_fini') return stop('finie'); if (['introuvable', 'non_connecte', 'mauvais_mode'].includes(c)) { erreur?.(c, (x         ).message); return stop('impossible'); } return plusTard(); }
        if (arrete) return; const s = ws = ouvrir(url); dernier = Date.now(); let ferme = false;
        const perdu = (code = 0) => { if (ferme) return; ferme = true; clearInterval(ping); if (code === 4000) return stop('ailleurs'); if (code === 4001) return stop('finie'); if (code === 4002) return stop('close'); plusTard(); };
        s.onopen = () => { liaison?.(true); s.send('ping'); clearInterval(ping); ping = setInterval(() => { if (Date.now() - dernier > 25_000) { try { s.close(); } catch { /* déjà fermé */ } return perdu(); } if (s.readyState === 1) s.send('ping'); }, 10_000); };
        s.onmessage = m => { dernier = Date.now(); if (typeof m.data !== 'string' || m.data === 'pong') return; const o = JSON.parse(m.data); if (o.t === 'etat') { essais = 0; if (!arrete) etat(o); } else if (o.t === 'erreur') erreur?.(o.code, o.message); else if (o.t === 'ferme') { perdu(o.code); try { s.close(); } catch { /* déjà fermé */ } } };
        s.onclose = c => perdu(c.code);
      }
      const dire = (o        ) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
      relier();
      return { pret: () => dire({ t: 'pret' }), repondre: (n        , choix          ) => dire({ t: 'repondre', n, choix }), suite: (n        ) => dire({ t: 'suite', n }), quitter: () => dire({ t: 'quitter' }), fermer: () => { stop(); ws?.close(1000); } };
    },
  };
}

