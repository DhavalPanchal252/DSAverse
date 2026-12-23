-- Additive. No existing submission, account, workspace, or learning row is changed.
CREATE TABLE judge_capacity_totals (
 singleton INTEGER PRIMARY KEY CHECK(singleton=1),
 retained INTEGER NOT NULL CHECK(retained>=0)
);
INSERT INTO judge_capacity_totals(singleton,retained) SELECT 1,count(*) FROM judge_submissions;
CREATE TRIGGER judge_capacity_insert AFTER INSERT ON judge_submissions
BEGIN
 UPDATE judge_capacity_totals SET retained=retained+1 WHERE singleton=1;
END;
CREATE TRIGGER judge_capacity_delete AFTER DELETE ON judge_submissions
BEGIN
 UPDATE judge_capacity_totals SET retained=retained-1 WHERE singleton=1;
END;
CREATE INDEX judge_active_user ON judge_submissions(user_id,status,lease_until) WHERE status IN ('queued','running');
CREATE INDEX judge_running_lease ON judge_submissions(lease_until,created_at) WHERE status='running';
CREATE INDEX judge_held_runner ON judge_submissions(runner_id,lease_until) WHERE lease_id IS NOT NULL;
CREATE INDEX judge_held_user ON judge_submissions(user_id,lease_until) WHERE lease_id IS NOT NULL;
CREATE INDEX judge_held_expiry ON judge_submissions(lease_until) WHERE lease_id IS NOT NULL;
CREATE UNIQUE INDEX judge_live_lease ON judge_submissions(lease_id) WHERE lease_id IS NOT NULL;
CREATE INDEX judge_problem_history ON judge_submissions(user_id,problem_id,created_at DESC,id DESC);
