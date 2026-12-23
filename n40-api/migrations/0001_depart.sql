-- SQL volontairement simple (TEXT, INTEGER, index) : se transpose tel quel en Postgres (INTEGER -> BIGINT).
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  pseudo TEXT NOT NULL,
  cree INTEGER NOT NULL
);
CREATE TABLE sessions (
  jeton TEXT PRIMARY KEY,               -- empreinte SHA-256 : le jeton lui-même n'est que dans le navigateur
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cree INTEGER NOT NULL,
  expire INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id, cree);
CREATE INDEX sessions_expire ON sessions(expire);
CREATE TABLE progressions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  etat TEXT NOT NULL,
  maj INTEGER NOT NULL
);
CREATE TABLE defis (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  mode TEXT NOT NULL CHECK (mode IN ('direct', 'differe')),
  nb INTEGER NOT NULL,
  theme TEXT NOT NULL,
  statut TEXT NOT NULL,                 -- attente, accepte, en_cours, termine, refuse, annule, expire
  hote_id TEXT,                         -- vide quand le compte est supprimé
  invite_id TEXT,
  cree INTEGER NOT NULL,
  expire INTEGER NOT NULL,
  fini_le INTEGER,
  a_repondu INTEGER NOT NULL DEFAULT 0, a_score INTEGER NOT NULL DEFAULT 0, a_fini INTEGER NOT NULL DEFAULT 0,  -- a : hôte
  b_repondu INTEGER NOT NULL DEFAULT 0, b_score INTEGER NOT NULL DEFAULT 0, b_fini INTEGER NOT NULL DEFAULT 0,  -- b : invité
  gagnant TEXT,                         -- a, b, nul, aucun
  motif TEXT,                           -- score, abandon, delai
  questions TEXT NOT NULL,              -- copie figée, bonnes réponses comprises : ne sort jamais telle quelle
  a_choix TEXT, b_choix TEXT
);
CREATE INDEX defis_hote ON defis(hote_id, cree);
CREATE INDEX defis_invite ON defis(invite_id, cree);
CREATE INDEX defis_statut ON defis(statut, expire);
