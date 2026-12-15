CREATE TABLE IF NOT EXISTS public.lfnotification_state (
 accountid text NOT NULL,
 kind text NOT NULL CHECK (kind IN ('community','imports')),
 noticeid text NOT NULL,
 readat timestamptz NOT NULL DEFAULT now(),
 dismissed boolean NOT NULL DEFAULT false,
 PRIMARY KEY(accountid,kind,noticeid)
);
ALTER TABLE public.lfnotification_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfnotification_state FROM anon, authenticated;
