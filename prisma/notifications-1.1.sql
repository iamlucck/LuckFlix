BEGIN;
ALTER TABLE public.lfaccount ADD COLUMN IF NOT EXISTS share_views boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.lfnotification (
 id bigserial PRIMARY KEY, actor text NOT NULL REFERENCES public.lfaccount(id) ON DELETE CASCADE,
 event text NOT NULL CHECK(event IN ('review','comment','view')), title text NOT NULL, score integer, at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.lfnotification_cursor (
 accountid text PRIMARY KEY REFERENCES public.lfaccount(id) ON DELETE CASCADE, seen bigint NOT NULL DEFAULT 0
);
ALTER TABLE public.lfnotification ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfnotification_cursor ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lfnotification,public.lfnotification_cursor FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.lf_notify_view() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
DECLARE actor_id text := substring(TG_TABLE_SCHEMA from 4); title_name text;
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.lfaccount WHERE id=actor_id AND share_views AND active=1) THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME='WatchHistory' THEN
 EXECUTE format('SELECT name FROM %I."Title" WHERE id=$1',TG_TABLE_SCHEMA) INTO title_name USING NEW."titleId";
 ELSE
 EXECUTE format('SELECT t.name FROM %I."Episode" e JOIN %I."Season" s ON s.id=e."seasonId" JOIN %I."Title" t ON t.id=s."titleId" WHERE e.id=$1',TG_TABLE_SCHEMA,TG_TABLE_SCHEMA,TG_TABLE_SCHEMA) INTO title_name USING NEW."episodeId";
 END IF;
 IF title_name IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.lfnotification WHERE actor=actor_id AND event='view' AND title=title_name AND at>now()-interval '5 minutes') THEN
 INSERT INTO public.lfnotification(actor,event,title) VALUES(actor_id,'view',title_name); END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.lf_attach_notifications(s text) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
BEGIN
 IF s !~ '^lf_(owner|[a-f0-9]{32})$' THEN RAISE EXCEPTION 'Invalid schema'; END IF;
 EXECUTE format('DROP TRIGGER IF EXISTS lf_notify_view ON %I."WatchHistory"',s);
 EXECUTE format('CREATE TRIGGER lf_notify_view AFTER INSERT ON %I."WatchHistory" FOR EACH ROW EXECUTE FUNCTION public.lf_notify_view()',s);
 EXECUTE format('DROP TRIGGER IF EXISTS lf_notify_view ON %I."EpisodeWatch"',s);
 EXECUTE format('CREATE TRIGGER lf_notify_view AFTER INSERT ON %I."EpisodeWatch" FOR EACH ROW EXECUTE FUNCTION public.lf_notify_view()',s);
END $$;
REVOKE ALL ON FUNCTION public.lf_notify_view(),public.lf_attach_notifications(text) FROM PUBLIC,anon,authenticated;
DO $$ DECLARE s text; BEGIN FOR s IN SELECT nspname FROM pg_namespace WHERE nspname ~ '^lf_(owner|[a-f0-9]{32})$' LOOP PERFORM public.lf_attach_notifications(s); END LOOP; END $$;
COMMIT;
