CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  github_id TEXT NOT NULL UNIQUE,
  login TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS roadmap_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  row_key TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1)),
  bookmark INTEGER NOT NULL DEFAULT 0 CHECK(bookmark IN (0,1)),
  note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=4000),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,row_key)
);
CREATE TABLE IF NOT EXISTS progress_receipts (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mutation_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,mutation_id)
);
