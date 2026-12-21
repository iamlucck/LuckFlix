# LuckFlix — Beta 1.5.2 | Fix Patch (candidato)

## BUG-001.3 — Operação "Limpar todas" retorna HTTP 500

### Evidência
Em 20/12/2026, a operação `POST /api/notifications` retornou HTTP 500 na produção (deployment `dpl_55qLjRrEtWG9A5Em73HFXzeofDEw`). O log fornecido contém metadados de execução, mas não a mensagem do erro do banco.

### Correção proposta
Em `app/api/notifications/route.ts`, na ação `dismiss-all`, foi inserido `WHERE true` entre o `FROM (...) v` e o `ON CONFLICT`. Isso elimina a ambiguidade gramatical do `INSERT ... SELECT ... ON CONFLICT` no PostgreSQL, sem alterar o conjunto de notificações processadas ou o modelo de autorização. Nenhuma migração é necessária para essa modificação sintática.

### Escopo preservado
As alterações da Beta 1.5.1 nos componentes `app/notifications.tsx` e `app/notifications.css` permanecem intactas. Este pacote substitui somente a rota de API e inclui esta nota técnica.

### Validação pendente
- Executar `npm ci`, `npm run build` e `npm run lint` na raiz do projeto.
- Em ambiente de teste com esquema equivalente, disparar `dismiss-all` para conta com notificações nas categorias community/social/imports/invites e validar resposta HTTP 200, isolamento por conta e desaparecimento após recarregar.
- Repetir no desktop, mobile e PWA.
- Caso ainda retorne 500, coletar nos Runtime Logs da Vercel os detalhes da exceção de `[notifications] POST` (Prisma code, SQLSTATE e mensagem, sem dados pessoais).

**Status:** candidato para teste; não publicado, não validado em PostgreSQL real e não declarado como resolvido.
