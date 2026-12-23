# LuckFlix — Fix Patch sobre a base fornecida da Beta 1.6.0

## BUG-002 — Falha ao importar título

A função `mapTitle` em `lib/tmdb.ts` produzia `isAnime` ao construir o objeto destinado ao Prisma. O modelo `Title` em `prisma/schema.prisma` da base fornecida não declara essa coluna. O campo foi retirado **somente do payload de persistência**, mantendo o mecanismo separado de classificação de animes (`lib/anime.ts` e a API `/api/tmdb/animes`). Não há alterações de banco ou dependências.

## BUG-003 — Botão fechar no perfil da comunidade

Aumentada para 44 × 44 px a área interativa de `.lf-sp-close` em `app/social-profile-popup.css`, com maior legibilidade, alinhamento e contraste, mantendo o fechamento do dialog existente.

## Arquivos incluídos

- `lib/tmdb.ts`
- `app/social-profile-popup.css`

## Validações necessárias antes da publicação

1. Em ambiente isolado, executar `npm ci`, `npm run build`, `npm run lint`.
2. Importar filme novo (incluindo A Era do Gelo e A Era do Gelo 2) e série/anime novo; verificar ausência de erro e que a classificação de animes continua correta.
3. Registrar visualização, reabrir título e conferir histórico; testar título existente para prevenir duplicações.
4. Abrir e fechar perfil da comunidade por toque, mouse e teclado; validar desktop, mobile e PWA.
5. Confirmar correspondência entre o schema Prisma local e as estruturas reais das contas no PostgreSQL, sem realizar alterações em produção por este patch.

**Limitação:** nenhuma integração real com TMDB ou PostgreSQL e nenhum build foram executados neste ambiente; a correção foi baseada em análise estática do código-fonte enviado. A publicação depende da validação do desenvolvedor.
