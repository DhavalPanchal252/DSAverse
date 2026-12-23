-- Additive index for operator-only archive review; no data changes or deletion.
CREATE INDEX IF NOT EXISTS judge_retention_review
 ON judge_submissions(updated_at,created_at)
 WHERE status NOT IN ('queued','running') AND lease_id IS NULL AND lease_until IS NULL;
CREATE INDEX IF NOT EXISTS judge_lease_anomaly_review
 ON judge_submissions(id)
 WHERE status IN ('queued','running','cancelled') AND ((status='running' AND (lease_id IS NULL OR lease_until IS NULL OR runner_id IS NULL)) OR (status='queued' AND (lease_id IS NOT NULL OR lease_until IS NOT NULL OR runner_id IS NOT NULL)) OR (status='cancelled' AND ((lease_id IS NULL AND lease_until IS NOT NULL) OR (lease_id IS NOT NULL AND (lease_until IS NULL OR runner_id IS NULL)))));
