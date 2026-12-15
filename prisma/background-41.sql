BEGIN;
ALTER TABLE public.lfbackgrounditem ADD COLUMN IF NOT EXISTS checkpointpart integer;
ALTER TABLE public.lfbackgrounditem ADD COLUMN IF NOT EXISTS checkpointindex integer;
COMMIT;
