CREATE TABLE public.lfaccount (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE public.lfsession (token TEXT PRIMARY KEY, accountid TEXT NOT NULL REFERENCES public.lfaccount(id) ON DELETE CASCADE, expires BIGINT NOT NULL);
CREATE TABLE public.lfloginrate (id TEXT PRIMARY KEY, bucket BIGINT NOT NULL, n INTEGER NOT NULL);
ALTER TABLE public.lfaccount ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfsession ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfloginrate ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfaccount,public.lfsession,public.lfloginrate FROM anon,authenticated;
