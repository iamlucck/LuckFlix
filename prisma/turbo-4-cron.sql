-- Opcional: somente para o job existente luckflix-background-import.
-- Preserva o comando original e não exibe o segredo.
BEGIN;
CREATE TABLE IF NOT EXISTS public.lf_turbo4_cron_backup (jobid bigint PRIMARY KEY, command text NOT NULL);
ALTER TABLE public.lf_turbo4_cron_backup ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lf_turbo4_cron_backup FROM PUBLIC, anon, authenticated;
DO $migration$
DECLARE j record; wrapped text;
BEGIN
 SELECT jobid, command INTO STRICT j FROM cron.job WHERE jobname='luckflix-background-import';
 IF EXISTS (SELECT 1 FROM public.lf_turbo4_cron_backup WHERE jobid=j.jobid) THEN
   RAISE EXCEPTION 'Turbo 4 ja configurado; nenhuma alteracao realizada';
 END IF;
 IF j.command !~* '^\s*select\s+net\.http_post\s*\(' THEN
   RAISE EXCEPTION 'Formato do cron nao reconhecido; revisar manualmente';
 END IF;
 INSERT INTO public.lf_turbo4_cron_backup VALUES(j.jobid,j.command);
 wrapped := format('DO $worker$ BEGIN IF EXISTS (SELECT 1 FROM public.lfbackgroundjob WHERE status = ''queued'') THEN EXECUTE %L; END IF; END $worker$;',j.command);
 PERFORM cron.alter_job(j.jobid, command := wrapped);
END $migration$;
COMMIT;
