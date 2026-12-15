BEGIN;
ALTER TABLE public.lfbackgroundjob ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'import';
ALTER TABLE public.lfbackgroundjob ADD COLUMN IF NOT EXISTS checkpointid text;
COMMIT;
