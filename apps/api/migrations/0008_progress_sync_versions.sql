-- Additive private, per-account progress validators. Do not modify notes/receipts.
-- A random opaque token avoids an ordinal repeating after a restored DB diverges.
CREATE TABLE IF NOT EXISTS progress_sync_versions (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 version TEXT NOT NULL CHECK(length(version)=32)
);
INSERT OR IGNORE INTO progress_sync_versions(user_id,version)
SELECT user_id,lower(hex(randomblob(16))) FROM roadmap_progress GROUP BY user_id;

CREATE TRIGGER IF NOT EXISTS progress_sync_insert AFTER INSERT ON roadmap_progress
BEGIN
 INSERT INTO progress_sync_versions(user_id,version) VALUES(NEW.user_id,lower(hex(randomblob(16))))
 ON CONFLICT(user_id) DO UPDATE SET version=excluded.version;
END;

CREATE TRIGGER IF NOT EXISTS progress_sync_update AFTER UPDATE OF user_id,row_key,done,bookmark,note ON roadmap_progress
WHEN OLD.user_id<>NEW.user_id OR OLD.row_key<>NEW.row_key OR OLD.done<>NEW.done OR OLD.bookmark<>NEW.bookmark OR OLD.note<>NEW.note
BEGIN
 UPDATE progress_sync_versions SET version=lower(hex(randomblob(16))) WHERE user_id=OLD.user_id AND OLD.user_id<>NEW.user_id;
 INSERT INTO progress_sync_versions(user_id,version) VALUES(NEW.user_id,lower(hex(randomblob(16))))
 ON CONFLICT(user_id) DO UPDATE SET version=excluded.version;
END;

CREATE TRIGGER IF NOT EXISTS progress_sync_delete AFTER DELETE ON roadmap_progress
BEGIN
 UPDATE progress_sync_versions SET version=lower(hex(randomblob(16))) WHERE user_id=OLD.user_id;
END;
