-- Additive migration. Existing account, session and roadmap tables are unchanged.
CREATE TABLE IF NOT EXISTS workspace_clock (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS workspace_items (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item_key TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision>0),
 value TEXT NOT NULL CHECK(length(CAST(value AS BLOB))<=950000),
 event_day TEXT,
 review_problem TEXT,
 PRIMARY KEY(user_id,item_key)
);
CREATE INDEX IF NOT EXISTS workspace_change_feed ON workspace_items(user_id,revision);
CREATE INDEX IF NOT EXISTS workspace_review_schedule ON workspace_items(user_id,review_problem,event_day);
CREATE INDEX IF NOT EXISTS workspace_event_day ON workspace_items(user_id,event_day);
-- Bound per-account mutable storage, even when a client sends arbitrary valid IDs.
CREATE TRIGGER IF NOT EXISTS workspace_document_quota_insert
BEFORE INSERT ON workspace_items
WHEN NEW.event_day IS NULL AND NOT EXISTS(SELECT 1 FROM workspace_items WHERE user_id=NEW.user_id AND item_key=NEW.item_key)
BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM workspace_items WHERE user_id=NEW.user_id AND event_day IS NULL)>=2400
  OR (SELECT coalesce(sum(length(CAST(value AS BLOB))),0) FROM workspace_items WHERE user_id=NEW.user_id AND event_day IS NULL)+length(CAST(NEW.value AS BLOB))>32000000
 THEN RAISE(ABORT,'workspace document quota') END;
END;
CREATE TRIGGER IF NOT EXISTS workspace_document_quota_update
BEFORE UPDATE OF value ON workspace_items WHEN NEW.event_day IS NULL
BEGIN
 SELECT CASE WHEN (SELECT coalesce(sum(length(CAST(value AS BLOB))),0) FROM workspace_items WHERE user_id=NEW.user_id AND event_day IS NULL AND item_key<>NEW.item_key)+length(CAST(NEW.value AS BLOB))>32000000
 THEN RAISE(ABORT,'workspace document quota') END;
END;
CREATE TRIGGER IF NOT EXISTS workspace_event_quota
BEFORE INSERT ON workspace_items
WHEN NEW.event_day IS NOT NULL AND NOT EXISTS(SELECT 1 FROM workspace_items WHERE user_id=NEW.user_id AND item_key=NEW.item_key)
BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM workspace_items WHERE user_id=NEW.user_id AND event_day IS NOT NULL)>=20000
 THEN RAISE(ABORT,'workspace event quota') END;
END;
-- A concurrent edit of the same personal note uses the current checklist's
-- server-arrival policy. Keep displaced note content recoverable.
CREATE TABLE IF NOT EXISTS roadmap_note_versions (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 row_key TEXT NOT NULL,
 note TEXT NOT NULL CHECK(length(note)<=4000),
 replaced_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS note_versions_user ON roadmap_note_versions(user_id,id);
CREATE INDEX IF NOT EXISTS note_versions_row ON roadmap_note_versions(user_id,row_key,id);
CREATE TRIGGER IF NOT EXISTS retain_roadmap_note
AFTER UPDATE OF note ON roadmap_progress
WHEN OLD.note<>NEW.note AND length(OLD.note)>0
BEGIN
 INSERT INTO roadmap_note_versions(user_id,row_key,note,replaced_at) VALUES(OLD.user_id,OLD.row_key,OLD.note,NEW.updated_at);
 DELETE FROM roadmap_note_versions WHERE user_id=OLD.user_id AND row_key=OLD.row_key AND id IN
  (SELECT id FROM roadmap_note_versions WHERE user_id=OLD.user_id AND row_key=OLD.row_key ORDER BY id DESC LIMIT -1 OFFSET 10);
 DELETE FROM roadmap_note_versions WHERE user_id=OLD.user_id AND id IN
  (SELECT id FROM roadmap_note_versions WHERE user_id=OLD.user_id ORDER BY id DESC LIMIT -1 OFFSET 500);
END;
