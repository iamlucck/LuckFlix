BEGIN;
ALTER TABLE public.lfaccount ADD COLUMN IF NOT EXISTS lastaccess timestamptz;
UPDATE public.lfsettings SET approval=false WHERE id=1;
CREATE TABLE IF NOT EXISTS public.lfreview (
 accountid text NOT NULL REFERENCES public.lfaccount(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('MOVIE','SERIES')),
 tmdbid integer NOT NULL CHECK(tmdbid>0),
 score integer NOT NULL CHECK(score BETWEEN 1 AND 10),
 comment text NOT NULL DEFAULT '' CHECK(length(comment)<=2000),
 spoiler boolean NOT NULL DEFAULT false,
 updatedat timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(accountid,kind,tmdbid)
);
CREATE INDEX IF NOT EXISTS lfreview_title_idx ON public.lfreview(kind,tmdbid);
ALTER TABLE public.lfreview ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfreview FROM PUBLIC,anon,authenticated;
COMMIT;
