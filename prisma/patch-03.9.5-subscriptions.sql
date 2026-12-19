BEGIN;
ALTER TABLE public.lfaccount ADD COLUMN IF NOT EXISTS subscriptions text[] NOT NULL DEFAULT ARRAY[]::text[];
COMMIT;
