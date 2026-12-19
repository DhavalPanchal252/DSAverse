-- Additive migration. No changes to account, progress or workspace tables.
CREATE TABLE judge_runners (
 runner_id TEXT PRIMARY KEY,
 last_seen INTEGER NOT NULL
);
CREATE TABLE judge_submissions (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 request_id TEXT NOT NULL,
 problem_id TEXT NOT NULL,
 suite_version TEXT NOT NULL,
 suite_digest TEXT NOT NULL,
 language TEXT NOT NULL CHECK(language='cpp20'),
 source TEXT NOT NULL,
 source_hash TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('queued','running','accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error','cancelled')),
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0,
 runner_id TEXT,
 lease_id TEXT,
 lease_until INTEGER,
 finished_lease TEXT,
 passed_cases INTEGER,
 total_cases INTEGER NOT NULL CHECK(total_cases>0),
 time_ms INTEGER,
 UNIQUE(user_id,request_id)
);
CREATE INDEX judge_queue ON judge_submissions(status, created_at, id);
CREATE INDEX judge_user_history ON judge_submissions(user_id, created_at DESC, id DESC);
CREATE INDEX judge_runner_seen ON judge_runners(last_seen);
CREATE INDEX judge_created ON judge_submissions(created_at);
