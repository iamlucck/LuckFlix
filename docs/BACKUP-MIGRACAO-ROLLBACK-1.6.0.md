# Backup, migração e rollback — uso interno

1. Preservar cópia integral do código atual, arquivos locais de configuração em armazenamento seguro e referência do commit/deploy anterior. Não enviar .env, dumps ou credenciais ao GitHub/chat. Confirmar ambiente e banco de testes separado de produção.
2. Com cliente PostgreSQL compatível, executar em terminal seguro, usando conexão configurada por variável de ambiente (sem expor valor): `pg_dump --format=custom --file=luckflix-pre-1.6.0.dump` e `pg_restore --list luckflix-pre-1.6.0.dump`. Configurar PGHOST, PGPORT, PGDATABASE, PGUSER e autenticação segura conforme provedor; usar conexão direta quando exigido. Verificar códigos de saída, tamanho, integridade e restaurar em banco isolado para comprovar recuperabilidade. Backup pode conter dados pessoais: acesso restrito, criptografia e retenção adequada.
3. No banco de teste, confirmar identidade com `SELECT current_database(), current_user;`. Conferir tabelas, colunas, restrições e contagens abaixo; interromper se estrutura inesperada. Executar somente `prisma/patch-1.6-reactions.sql` com `psql -v ON_ERROR_STOP=1 -f prisma/patch-1.6-reactions.sql` ou editor SQL autorizado. Não executar diagnóstico como migração. O script usa transação, adiciona reaction com default like e restringe quatro valores. Pode bloquear tabelas durante ALTER; planejar janela. Não executar prisma db push como substituto.

```sql
SELECT table_name, column_name, data_type, column_default, is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('lfpostlike','lfcommentlike') AND column_name='reaction';
SELECT 'lfpostlike' AS tabela, count(*) FROM public.lfpostlike UNION ALL SELECT 'lfcommentlike', count(*) FROM public.lfcommentlike;
SELECT conrelid::regclass, conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid IN ('public.lfpostlike'::regclass,'public.lfcommentlike'::regclass);
```
Após migração, repetir consultas e verificar distribuição:
```sql
SELECT reaction,count(*) FROM public.lfpostlike GROUP BY reaction;
SELECT reaction,count(*) FROM public.lfcommentlike GROUP BY reaction;
```
Contagens devem permanecer iguais se não houver escritas concorrentes; curtidas anteriores devem permanecer like se coluna era nova. Verificar rejeição de valores inválidos em teste controlado e isolamento entre contas. Registrar resultados sem dados privados.

## Rollback
Interromper publicação e escritas se falha crítica. Restaurar snapshot integral do código anterior, incluindo remoção de arquivos novos; não apenas sobrepor ZIP parcial. Reinstalar dependências pelo lockfile anterior e reconstruir. REV20 é referência de recuperação da otimização, mas exige restaurar também arquivos originais que não constam nela. Para rollback de versão, usar snapshot integral da 1.5.1. Verificar compatibilidade do código antigo com colunas adicionais; não apagar reações automaticamente. Se restauração do banco for necessária, preservar backup do estado atual, avaliar perda de escritas posteriores, restaurar primeiro em banco isolado e obter autorização antes de substituir produção. Testar login, histórico, notificações, chamados e PWA; considerar atualização do cache/SW. Produção somente com autorização e backup novo.
