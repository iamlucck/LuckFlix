BEGIN;

CREATE TABLE IF NOT EXISTS public.lfpushdevice (
 endpoint text PRIMARY KEY, accountid text NOT NULL REFERENCES public.lfaccount(id) ON DELETE CASCADE,
 sessiontoken text NOT NULL, social boolean NOT NULL DEFAULT true, followers boolean NOT NULL DEFAULT true,
 updatedat timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lfpushdevice ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfpushdevice FROM PUBLIC,anon,authenticated;
CREATE INDEX IF NOT EXISTS lfpushdevice_account_idx ON public.lfpushdevice(accountid);


ALTER TABLE public.lfpushdevice ADD COLUMN IF NOT EXISTS p256dh text, ADD COLUMN IF NOT EXISTS auth text;


CREATE TABLE IF NOT EXISTS public.lfpushlog(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor text NOT NULL, recipient text NOT NULL, title text NOT NULL, accepted integer NOT NULL, failed integer NOT NULL, createdat timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.lfpushrule(event text PRIMARY KEY, enabled boolean NOT NULL DEFAULT true);
ALTER TABLE public.lfpushlog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfpushrule ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfpushlog,public.lfpushrule FROM PUBLIC,anon,authenticated;
COMMIT;
