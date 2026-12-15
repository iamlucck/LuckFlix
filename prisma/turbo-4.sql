-- Execute no SQL Editor como administrador, após backup.
BEGIN;
CREATE INDEX IF NOT EXISTS lfbackground_queued_updated_idx
ON public.lfbackgroundjob (updatedat, accountid, id) WHERE status = 'queued';
CREATE INDEX IF NOT EXISTS lfbackground_pending_attempt_idx
ON public.lfbackgrounditem (accountid, jobid, attempts, idx) WHERE status = 'pending';
COMMIT;
