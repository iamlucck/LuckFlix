BEGIN;
ALTER TABLE public.lfaccount ADD COLUMN IF NOT EXISTS earlyaccess boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.lfinvite (
 id text PRIMARY KEY, codehash text NOT NULL UNIQUE, createdby text NOT NULL,
 createdat timestamptz NOT NULL DEFAULT now(), expiresat timestamptz NOT NULL,
 revokedat timestamptz, usedat timestamptz, usedby text, earlyaccess boolean NOT NULL DEFAULT true
);
REVOKE ALL ON public.lfinvite FROM PUBLIC, anon, authenticated;
ALTER TABLE public.lfinvite ENABLE ROW LEVEL SECURITY;
COMMIT;
