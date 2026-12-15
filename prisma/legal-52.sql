BEGIN;
CREATE TABLE IF NOT EXISTS public.lflegalacceptance (
 accountid text NOT NULL, version text NOT NULL, acceptedat timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(accountid,version), FOREIGN KEY(accountid) REFERENCES public.lfaccount(id) ON DELETE CASCADE
);
ALTER TABLE public.lflegalacceptance ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lflegalacceptance FROM PUBLIC, anon, authenticated;
COMMIT;
