BEGIN;
ALTER TABLE public.lfaccount ADD COLUMN IF NOT EXISTS betatester boolean NOT NULL DEFAULT false;
UPDATE public.lfaccount a SET betatester=true WHERE a.id <> 'owner' AND EXISTS (SELECT 1 FROM public.lfinvite i WHERE i.usedby=a.id AND i.usedat IS NOT NULL);
COMMIT;
