CREATE TABLE IF NOT EXISTS public.lfhomehighlights (id integer PRIMARY KEY CHECK (id=1), value jsonb NOT NULL);
REVOKE ALL ON TABLE public.lfhomehighlights FROM PUBLIC, anon, authenticated;
