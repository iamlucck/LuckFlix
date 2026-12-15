CREATE TABLE IF NOT EXISTS public.lfpubliccontact(id text PRIMARY KEY, name text NOT NULL, whatsapp text NOT NULL, email text NOT NULL DEFAULT '', reason text NOT NULL CHECK(reason IN ('invite','access','other')), message text NOT NULL, status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','working','closed')), createdat timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.lfpubliccontact ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfpubliccontact FROM PUBLIC,anon,authenticated;
