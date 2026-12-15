BEGIN;
DELETE FROM public.lfsession WHERE expires < (extract(epoch FROM now())*1000)::bigint - 604800000;
DELETE FROM public.lfloginrate WHERE id LIKE 'security54:%' AND bucket < floor(extract(epoch FROM now())/300)-2016;
COMMIT;
