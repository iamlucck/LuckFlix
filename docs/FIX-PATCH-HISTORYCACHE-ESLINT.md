# LuckFlix Beta 1.6.0 — Ajuste de tipagem HistoryCache

Correção incremental sobre o último Fix Patch: tipo do cache inferido da função `tmdb`, sem uso explícito de `any`.

Arquivo modificado: `lib/background-history.ts`. Nenhuma alteração de banco de dados.

Validação local necessária: `npx tsc --noEmit`, `npm run lint` e `npm run build`.
