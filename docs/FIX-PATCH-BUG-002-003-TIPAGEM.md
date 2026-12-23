# Complemento do Fix Patch Beta 1.6.0 — BUG-002 / BUG-003

Este pacote deve ser aplicado **apos** `LuckFlix_Beta_1.6.0_FixPatch_BUG-002_003_Candidato.zip`.
Corrige os erros TS2339 causados pela remocao indevida de `isAnime` de `mapTitle`.

- Restaura `isAnime` em `mapTitle` para os filtros de animes e busca inteligente.
- Adiciona `mapTitleForStorage` com os campos compativeis com Prisma Title.
- Usa `mapTitleForStorage` em importacao de titulo, historico e importacao em segundo plano.
- Nao modifica os estilos do BUG-003: a correcao visual anterior fica preservada.
- Nenhuma migracao SQL. Nenhuma alteracao em producao.

VALIDACOES PENDENTES: `npx tsc --noEmit`, `npm run build`, importacao e busca de animes, importacao de titulo e historico, teste do botao de fechar mobile/PWA.
