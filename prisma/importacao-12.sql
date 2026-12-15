BEGIN;
CREATE TABLE IF NOT EXISTS public.lfimportjob (accountid text NOT NULL REFERENCES public.lfaccount(id) ON DELETE CASCADE, id text NOT NULL, metadata jsonb NOT NULL, updatedat timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(accountid,id));
CREATE TABLE IF NOT EXISTS public.lfimportchunk (accountid text NOT NULL, jobid text NOT NULL, part integer NOT NULL, entries jsonb NOT NULL, PRIMARY KEY(accountid,jobid,part), FOREIGN KEY(accountid,jobid) REFERENCES public.lfimportjob(accountid,id) ON DELETE CASCADE);
ALTER TABLE public.lfimportjob ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfimportchunk ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfimportjob,public.lfimportchunk FROM PUBLIC,anon,authenticated;
INSERT INTO public.lfimportjob(accountid,id,metadata) SELECT accountid,'legacy', (payload-'entries') || jsonb_build_object('parts',1,'count',jsonb_array_length(payload->'entries')) FROM public.lfimportcheckpoint WHERE jsonb_typeof(payload->'entries')='array' ON CONFLICT DO NOTHING;
INSERT INTO public.lfimportchunk(accountid,jobid,part,entries) SELECT c.accountid,'legacy',0,c.payload->'entries' FROM public.lfimportcheckpoint c JOIN public.lfimportjob j ON j.accountid=c.accountid AND j.id='legacy' WHERE jsonb_typeof(c.payload->'entries')='array' ON CONFLICT DO NOTHING;
COMMIT;
