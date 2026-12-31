-- Add identity mapping without changing a single existing user primary key or
-- any dependent lesson, session, workspace, receipt, note or submission row.
CREATE TABLE IF NOT EXISTS auth_identities (
 provider TEXT NOT NULL CHECK(provider IN ('github','google')),
 subject TEXT NOT NULL CHECK(length(subject) BETWEEN 1 AND 255),
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(provider,subject),
 UNIQUE(user_id,provider)
);
INSERT OR IGNORE INTO auth_identities(provider,subject,user_id,created_at)
SELECT 'github',github_id,id,created_at FROM users
WHERE id='gh:'||github_id AND length(github_id) BETWEEN 1 AND 16 AND github_id NOT GLOB '*[^0-9]*' AND substr(github_id,1,1) BETWEEN '1' AND '9';
-- Keep older compatible GitHub-only flows backfilled after the migration too.
-- A GitHub identity already linked to a different workspace must never create
-- a second account on a legacy rollback; the uniqueness conflict aborts.
CREATE TRIGGER IF NOT EXISTS auth_identity_legacy_github
AFTER INSERT ON users
WHEN NEW.id='gh:'||NEW.github_id AND length(NEW.github_id) BETWEEN 1 AND 16 AND NEW.github_id NOT GLOB '*[^0-9]*' AND substr(NEW.github_id,1,1) BETWEEN '1' AND '9'
BEGIN
 INSERT INTO auth_identities(provider,subject,user_id,created_at) VALUES('github',NEW.github_id,NEW.id,NEW.created_at);
END;
CREATE INDEX IF NOT EXISTS auth_users_created ON users(created_at);
