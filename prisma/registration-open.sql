BEGIN;
UPDATE public.lfsettings SET approval = false WHERE id = 1;
COMMIT;
