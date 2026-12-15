BEGIN;
DO $migration$
DECLARE j record;
BEGIN
 SELECT b.jobid,b.command INTO STRICT j FROM public.lf_turbo4_cron_backup b JOIN cron.job c ON c.jobid=b.jobid WHERE c.jobname='luckflix-background-import';
 PERFORM cron.alter_job(j.jobid, command := j.command);
 DELETE FROM public.lf_turbo4_cron_backup WHERE jobid=j.jobid;
END $migration$;
COMMIT;
