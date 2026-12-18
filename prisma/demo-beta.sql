BEGIN;
CREATE TABLE IF NOT EXISTS public.lfdemoconfig (id integer PRIMARY KEY CHECK(id=1), enabled boolean NOT NULL DEFAULT true);
INSERT INTO public.lfdemoconfig(id) VALUES(1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS public.lfdemosession (id text PRIMARY KEY, started timestamptz NOT NULL DEFAULT now(), lastseen timestamptz NOT NULL DEFAULT now(), converted boolean NOT NULL DEFAULT false, sections text[] NOT NULL DEFAULT '{}');
ALTER TABLE public.lfdemoconfig ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfdemosession ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfdemoconfig,public.lfdemosession FROM PUBLIC,anon,authenticated;
COMMIT;
