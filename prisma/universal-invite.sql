BEGIN;
CREATE TABLE IF NOT EXISTS public.lfuniversalinvite(id text PRIMARY KEY, codehash text UNIQUE NOT NULL, enabled boolean NOT NULL DEFAULT true, createdat timestamptz NOT NULL DEFAULT now(), visits bigint NOT NULL DEFAULT 0);
ALTER TABLE public.lfaccount ADD COLUMN IF NOT EXISTS universalinvite text;
CREATE INDEX IF NOT EXISTS lfaccount_universalinvite_idx ON public.lfaccount(universalinvite);
ALTER TABLE public.lfuniversalinvite ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfuniversalinvite FROM PUBLIC, anon, authenticated;
ALTER TABLE public.lfuniversalinvite ADD COLUMN IF NOT EXISTS publiccode text;
SELECT pg_advisory_xact_lock(5102);
INSERT INTO public.lfuniversalinvite(id,codehash,publiccode)
SELECT 'luckflix-beta1-default','f097b57330990ff2d084724ae8d1bd15ca2faafe3fc2f7bdc5daf61263e9a66f','LUCKFLIX-BETA1'
WHERE NOT EXISTS (SELECT 1 FROM public.lfuniversalinvite)
AND NOT EXISTS (SELECT 1 FROM public.lfinvite WHERE codehash='f097b57330990ff2d084724ae8d1bd15ca2faafe3fc2f7bdc5daf61263e9a66f')
ON CONFLICT DO NOTHING;
COMMIT;
