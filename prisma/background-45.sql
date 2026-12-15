BEGIN;
ALTER TABLE public.lfbackgroundjob ADD COLUMN IF NOT EXISTS finishedat timestamptz;
ALTER TABLE public.lfbackgroundjob ADD COLUMN IF NOT EXISTS notifiedread boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS lfbackground_queue_order ON public.lfbackgroundjob(updatedat) WHERE status='queued';
COMMIT;
