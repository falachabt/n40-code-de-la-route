ALTER TABLE users ADD COLUMN photo TEXT;                          -- adresse chez Google, relayée par le serveur
ALTER TABLE sessions ADD COLUMN type TEXT NOT NULL DEFAULT 'google';  -- google, code
ALTER TABLE sessions ADD COLUMN nom TEXT;                         -- « Chrome sur Windows »
ALTER TABLE sessions ADD COLUMN vu INTEGER;
CREATE TABLE liaisons (                                           -- un ordinateur qui attend d'être connecté depuis le téléphone
  secret TEXT PRIMARY KEY,                                        -- empreinte du secret gardé dans le cookie de l'ordinateur
  code TEXT NOT NULL UNIQUE,                                      -- code court affiché
  nom TEXT NOT NULL,
  etat TEXT NOT NULL,                                             -- attente, accepte, refuse
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  cree INTEGER NOT NULL,
  expire INTEGER NOT NULL
);
CREATE INDEX liaisons_expire ON liaisons(expire);
CREATE INDEX liaisons_user ON liaisons(user_id);
