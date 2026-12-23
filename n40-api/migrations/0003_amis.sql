ALTER TABLE defis ADD COLUMN pour TEXT;                           -- défi envoyé à un ami, sans lien : lui seul peut accepter
CREATE INDEX defis_pour ON defis(pour, statut);
CREATE TABLE amities (                                            -- une ligne par sens ; amis quand les deux lignes disent « ami »
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ami_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  etat TEXT NOT NULL,                                             -- ami, retire, bloque
  maj INTEGER NOT NULL,
  PRIMARY KEY (user_id, ami_id)
);
CREATE INDEX amities_ami ON amities(ami_id);
INSERT OR IGNORE INTO amities (user_id, ami_id, etat, maj) SELECT hote_id, invite_id, 'ami', cree FROM defis WHERE statut = 'termine' AND hote_id IN (SELECT id FROM users) AND invite_id IN (SELECT id FROM users);
INSERT OR IGNORE INTO amities (user_id, ami_id, etat, maj) SELECT invite_id, hote_id, 'ami', cree FROM defis WHERE statut = 'termine' AND hote_id IN (SELECT id FROM users) AND invite_id IN (SELECT id FROM users);
