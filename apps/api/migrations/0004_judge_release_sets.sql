-- Additive migration. Existing judge submissions and all learning/account data remain unchanged.
-- Old heartbeat rows lack release attestation and must refresh before accepting new submissions.
ALTER TABLE judge_runners ADD COLUMN release_set TEXT NOT NULL DEFAULT '';
CREATE INDEX judge_runner_release_seen ON judge_runners(release_set,last_seen);
CREATE TABLE judge_release_catalog (
 release_set TEXT PRIMARY KEY,
 registry_json TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
