-- Auditoria somente leitura. Executar no SQL Editor autorizado.
BEGIN TRANSACTION READ ONLY;
-- RLS e proprietário das tabelas de atendimento.
SELECT n.nspname AS schema, c.relname AS tabela, c.relrowsecurity AS rls,
       c.relforcerowsecurity AS force_rls, pg_get_userbyid(c.relowner) AS proprietario
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN ('lffeedback','lffeedback_reply','lffeedback_read');
-- Permissões efetivas, inclusive herdadas e PUBLIC, sem consultar chamados.
SELECT r.rolname AS papel, c.relname AS tabela, p.privilegio,
       has_table_privilege(r.oid,c.oid,p.privilegio) AS permitido
FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) p(privilegio)
WHERE r.rolname IN ('anon','authenticated','service_role') AND n.nspname='public'
AND c.relname IN ('lffeedback','lffeedback_reply','lffeedback_read')
ORDER BY 1,2,3;
SELECT schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
FROM pg_policies WHERE schemaname='public' AND tablename IN ('lffeedback','lffeedback_reply','lffeedback_read');
ROLLBACK;
