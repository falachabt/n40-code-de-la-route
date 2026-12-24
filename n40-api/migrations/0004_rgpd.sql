ALTER TABLE users ADD COLUMN photo_visible INTEGER NOT NULL DEFAULT 1;   -- 0 : les amis ne voient plus la photo
ALTER TABLE users ADD COLUMN vu INTEGER;                          -- dernière visite, au jour près : un compte sans visite depuis 24 mois est effacé
UPDATE users SET vu = CAST(strftime('%s', 'now') AS INTEGER) * 1000;      -- comptes existants : on compte à partir d'aujourd'hui
CREATE INDEX users_vu ON users(vu);
