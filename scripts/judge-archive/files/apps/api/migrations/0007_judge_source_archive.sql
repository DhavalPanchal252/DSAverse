-- Metadata stays in D1, including the unique user/request receipt and all verdict data.
ALTER TABLE judge_submissions ADD COLUMN archive_key TEXT;
ALTER TABLE judge_submissions ADD COLUMN archived_at INTEGER;
CREATE UNIQUE INDEX judge_archive_object ON judge_submissions(archive_key) WHERE archive_key IS NOT NULL;
CREATE INDEX judge_archive_hot_user ON judge_submissions(user_id) WHERE archive_key IS NULL;
CREATE INDEX judge_archive_candidates ON judge_submissions(updated_at,id,created_at)
 WHERE archive_key IS NULL AND status NOT IN ('queued','running') AND lease_id IS NULL AND lease_until IS NULL;
CREATE INDEX judge_archive_verify ON judge_submissions(id) WHERE archive_key IS NOT NULL;
CREATE TABLE judge_archive_totals (
 singleton INTEGER PRIMARY KEY CHECK(singleton=1),
 archived INTEGER NOT NULL CHECK(archived>=0)
);
INSERT INTO judge_archive_totals(singleton,archived) VALUES(1,0);
-- The application writes a verified object before changing the D1 pointer.
-- Triggers enforce consistent source location and atomically maintain the archived count.
CREATE TRIGGER judge_archive_insert_guard BEFORE INSERT ON judge_submissions
WHEN NEW.archive_key IS NOT NULL OR NEW.archived_at IS NOT NULL
BEGIN
 SELECT RAISE(ABORT,'New submission must be hot');
END;
CREATE TRIGGER judge_archive_update_guard BEFORE UPDATE OF archive_key,archived_at,source,status,lease_id,lease_until ON judge_submissions
WHEN (NEW.archive_key IS NULL AND NEW.archived_at IS NOT NULL)
 OR (NEW.archive_key IS NOT NULL AND (NEW.archived_at IS NULL OR NEW.source<>'' OR NEW.status IN ('queued','running') OR NEW.lease_id IS NOT NULL OR NEW.lease_until IS NOT NULL))
 OR (OLD.archive_key IS NOT NULL AND NEW.archive_key IS NOT NULL AND OLD.archive_key<>NEW.archive_key)
 OR (OLD.archive_key IS NOT NULL AND NEW.archive_key IS NULL AND length(NEW.source)=0)
BEGIN
 SELECT RAISE(ABORT,'Invalid source location transition');
END;
CREATE TRIGGER judge_archive_count_update AFTER UPDATE OF archive_key ON judge_submissions
WHEN (OLD.archive_key IS NULL)<>(NEW.archive_key IS NULL)
BEGIN
 UPDATE judge_archive_totals SET archived=archived+CASE WHEN NEW.archive_key IS NOT NULL THEN 1 ELSE -1 END WHERE singleton=1;
END;
CREATE TRIGGER judge_archive_count_delete AFTER DELETE ON judge_submissions
WHEN OLD.archive_key IS NOT NULL
BEGIN
 UPDATE judge_archive_totals SET archived=archived-1 WHERE singleton=1;
END;
