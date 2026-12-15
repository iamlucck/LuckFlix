BEGIN;
CREATE TABLE IF NOT EXISTS public.lfimportcheckpoint(accountid text PRIMARY KEY REFERENCES public.lfaccount(id) ON DELETE CASCADE, payload jsonb NOT NULL, updatedat timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.lfimportcheckpoint ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfimportcheckpoint FROM PUBLIC, anon, authenticated;
COMMIT;
