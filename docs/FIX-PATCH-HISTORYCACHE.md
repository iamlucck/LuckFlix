# Correção incremental de tipagem — HistoryCache

O tipo `HistoryCache` passa a ser exportado por `lib/background-history.ts`, mantendo a assinatura de `importOne` e o cache de promessas de requisições ao TMDB.

Aplicar depois do pacote `Tipagem_Corrigida`. Nenhuma alteração SQL ou de banco.

Verificação: `npx tsc --noEmit` e `npm run build`. Não validado por build completo neste ambiente.
