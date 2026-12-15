BEGIN;
ALTER TABLE public.lfnotification_state DROP CONSTRAINT IF EXISTS lfnotification_state_kind_check;
ALTER TABLE public.lfnotification_state ADD CONSTRAINT lfnotification_state_kind_check CHECK (kind IN ('community','imports','invites'));
COMMIT;
