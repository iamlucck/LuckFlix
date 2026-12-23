# Incremento 08 — estabilização parcial

Base: ZIP AUDITORIA. Aplicar sobre a cópia auditada, sem substituir configurações locais.

EST-001: tipo Notice explícito. EST-002: correções pontuais de leitura de refs durante render da central de notificações, tipagem de busca de atividades e validação de payload de notificações, const na busca TMDB. EST-003: dependência do efeito de polling da central. Demais ocorrências abertas. Nenhuma regra ESLint desativada.

Validação: transpilação isolada dos quatro arquivos TS/TSX e node --check public/sw.js aprovados; npm ci offline falhou ENOTCACHED. Não equivale a typecheck, lint ou build. EST-004 e EST-005 pendentes.

Executar npm ci, npx prisma generate, npx tsc --noEmit, npm run lint e npm run build. Testar central de notificações (contador, marcar, limpar, falha e retry, polling, links), atividades sociais, busca TMDB, cadastro, convites, reações, Stories PNG 1080x1920 e desktop/mobile/PWA. Não publicar antes da validação. Nenhuma migração adicional.

## Inventário original do lint (não é resultado de nova execução)

```text
app/account-feedback.tsx:9:59 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/account-gate.tsx:53:153 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/account-gate.tsx:57:210 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/account-gate.tsx:63:16 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/account-gate.tsx:70:475 | warning | @next/next/no-img-element
app/admin-demo.tsx:4:348 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/admin-intelligence.tsx:8:22 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/admin-notifications.tsx:16:22 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/admin-universal-invite.tsx:11:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/admin-universal-invite.tsx:11:60 | warning | react-hooks/exhaustive-deps
app/admin-universal-invite.tsx:16:75 | error | Error: Cannot call impure function during render
app/api/community/activity/route.ts:33:40 | error | @typescript-eslint/no-explicit-any
app/api/community/activity/route.ts:45:44 | error | @typescript-eslint/no-explicit-any
app/api/community/activity/route.ts:45:143 | error | @typescript-eslint/no-explicit-any
app/api/import-jobs/route.ts:7:108 | error | @typescript-eslint/no-explicit-any
app/api/import-jobs/route.ts:7:230 | error | @typescript-eslint/no-explicit-any
app/api/import-jobs/route.ts:11:35 | error | @typescript-eslint/no-explicit-any
app/api/internal/background-import/route.ts:8:1577 | error | @typescript-eslint/no-explicit-any
app/api/notifications/route.ts:23:210 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/patch-art/route.ts:4:26 | warning | @typescript-eslint/no-unused-vars
app/api/tmdb/search/route.ts:13:9 | error | prefer-const
app/api/tmdb/smart-search/route.ts:5:18 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:6:19 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:16:38 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:16:82 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:17:49 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:17:72 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:17:133 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:19:99 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:19:273 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:19:634 | error | @typescript-eslint/no-explicit-any
app/api/tmdb/smart-search/route.ts:19:705 | error | @typescript-eslint/no-explicit-any
app/availability.tsx:2:24 | warning | @typescript-eslint/no-unused-vars
app/availability.tsx:10:318 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/availability.tsx:10:1408 | warning | @next/next/no-img-element
app/availability.tsx:10:1601 | warning | @next/next/no-img-element
app/background-import.tsx:6:514 | error | Error: Cannot access refs during render
app/cinema-location.tsx:9:284 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/cinema-location.tsx:22:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/cinema.tsx:10:74 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/cinema.tsx:17:120 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/cinema.tsx:18:63 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/cinema.tsx:31:1915 | warning | @next/next/no-img-element
app/community-feed-title.tsx:14:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/community-feed-title.tsx:17:120 | warning | @next/next/no-img-element
app/community-feed-title.tsx:17:872 | warning | @next/next/no-img-element
app/community-hub.tsx:18:1825 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/community-hub.tsx:18:5130 | warning | @next/next/no-img-element
app/community-hub.tsx:18:5804 | warning | @next/next/no-img-element
app/community-hub.tsx:18:6093 | warning | @next/next/no-img-element
app/community-hub.tsx:18:13122 | warning | @next/next/no-img-element
app/community-rankings.tsx:5:369 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/community-rankings.tsx:5:2343 | warning | @next/next/no-img-element
app/community.tsx:9:638 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/community.tsx:9:670 | warning | react-hooks/exhaustive-deps
app/demo/page.tsx:7:1388 | warning | @next/next/no-img-element
app/demo/page.tsx:7:1445 | error | @next/next/no-html-link-for-pages
app/demo/page.tsx:7:1707 | warning | @next/next/no-location-assign-relative-destination
app/demonstracao/page.tsx:5:186 | error | @next/next/no-html-link-for-pages
app/demonstracao/page.tsx:5:313 | error | @next/next/no-html-link-for-pages
app/feedback.tsx:7:913 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/feedback.tsx:7:1056 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/feedback.tsx:7:1891 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/feedback.tsx:7:2136 | warning | react-hooks/exhaustive-deps
app/history-panel.tsx:38:155 | warning | @typescript-eslint/no-unused-vars
app/history-panel.tsx:38:879 | error | Error: Cannot access variable before it is declared
app/history-panel.tsx:39:89 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/history-panel.tsx:39:355 | warning | react-hooks/exhaustive-deps
app/history-panel.tsx:40:304 | warning | react-hooks/exhaustive-deps
app/history-panel.tsx:72:8 | warning | @typescript-eslint/no-unused-vars
app/history-panel.tsx:90:50 | error | @typescript-eslint/no-explicit-any
app/history-panel.tsx:119:8405 | error | Error: Cannot call impure function during render
app/history-panel.tsx:119:12319 | warning | @next/next/no-img-element
app/history-panel.tsx:119:18043 | warning | @next/next/no-img-element
app/history-panel.tsx:119:19711 | warning | @next/next/no-img-element
app/home.tsx:43:16 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:55:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:56:146 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:64:21 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:73:72 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:77:21 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:84:21 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:93:33 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:95:9 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:95:50 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:95:101 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:104:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:107:39 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:152:17 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:156:17 | warning | @typescript-eslint/no-unused-vars
app/home.tsx:166:48 | error | Error: Cannot access refs during render
app/home.tsx:185:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:186:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/home.tsx:204:133 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/import-guide.tsx:11:611 | warning | @next/next/no-img-element
app/insights-experience.tsx:12:681 | warning | react-hooks/exhaustive-deps
app/insights-experience.tsx:20:145 | warning | @next/next/no-img-element
app/luckflix-news.tsx:9:117 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/notifications.tsx:17:143 | warning | react-hooks/exhaustive-deps
app/notifications.tsx:29:1219 | error | Error: Cannot access refs during render
app/notifications.tsx:29:1413 | error | Error: Cannot access refs during render
app/notifications.tsx:29:1601 | error | Error: Cannot access refs during render
app/notifications.tsx:29:2328 | error | Error: Cannot access refs during render
app/notifications.tsx:29:3561 | error | Error: Cannot access refs during render
app/patch-notes.tsx:73:373 | warning | @next/next/no-img-element
app/patch-notes.tsx:74:95 | warning | @next/next/no-img-element
app/platform-options.tsx:6:31 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/privacidade/page.tsx:3:74 | error | @next/next/no-html-link-for-pages
app/profile-popup.tsx:19:576 | warning | @next/next/no-img-element
app/profile-popup.tsx:19:1099 | warning | @next/next/no-img-element
app/public-contact.tsx:8:350 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/pwa-install.tsx:13:5 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/series-panel.tsx:19:4327 | warning | @next/next/no-img-element
app/smart-search.tsx:22:93 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/smart-search.tsx:23:81 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/smart-search.tsx:24:36 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/smart-search.tsx:26:229 | warning | @next/next/no-img-element
app/social-interactions.tsx:17:846 | warning | react-hooks/exhaustive-deps
app/social-interactions.tsx:18:661 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/social-post-target.tsx:13:17 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/social-post-target.tsx:13:104 | warning | react-hooks/exhaustive-deps
app/social-post-target.tsx:15:36 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/social-post-target.tsx:15:65 | warning | react-hooks/exhaustive-deps
app/story-share.tsx:12:48 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/story-share.tsx:12:1524 | warning | react-hooks/exhaustive-deps
app/streaming-settings.tsx:8:31 | error | Error: Calling setState synchronously within an effect can trigger cascading renders
app/streaming-settings.tsx:10:451 | warning | @next/next/no-img-element
app/termos/page.tsx:3:72 | error | @next/next/no-html-link-for-pages
lib/auth.ts:17:44 | error | @typescript-eslint/no-explicit-any
lib/auth.ts:17:102 | error | @typescript-eslint/no-explicit-any
lib/background-history.ts:6:70 | error | @typescript-eslint/no-explicit-any
lib/background-identify.ts:3:91 | error | @typescript-eslint/no-explicit-any
lib/background-identify.ts:6:151 | error | @typescript-eslint/no-explicit-any
lib/background-identify.ts:6:211 | error | @typescript-eslint/no-explicit-any
lib/background-identify.ts:7:57 | error | @typescript-eslint/no-explicit-any
scripts/generate-vapid.cjs:1:29 | error | @typescript-eslint/no-require-imports
```

## Revisão complementar
- Tipagem dos resultados de busca inteligente TMDB e validação de alterações de importação.
- Dependência da nota no efeito de geração de Stories usa valor escalar.
- Transpilação isolada dos sete arquivos de código e sintaxe do SW aprovadas. ESLint, tipos completos, build e regressão pendentes por dependências indisponíveis.
- Excluir backups e arquivos .dump, .bak, .backup dos ZIPs de auditoria.

## Revisão 03
- Wrapper protect com tupla genérica de argumentos e retorno Response, preservando verificações de sessão e origem.
- Remoção de import, cálculo e parâmetro não utilizados em availability, history-panel e patch-art.
- Script de auditoria exclui backups e extensões de backup, preservando arquivos originais.
- Não altera regras ESLint. Tipos completos, lint, build e regressão continuam pendentes. Documentação local da versão Next indisponível; mudanças de navegação adiadas.
- Aplicar este pacote cumulativo sobre a versão auditada e gerar novos relatórios para medir os erros remanescentes.

## Revisão 04 — parcial
- Separa caches de identificação e importação e tipa resultados TMDB; mantém chaves, duração e comportamento do worker.
- Atualiza callbacks da importação após commit React, não durante renderização.
- Mantém script VAPID CommonJS, usando importação dinâmica nativa. Não executar para validar sintaxe (gera credenciais).
- Sem alterações de regras ESLint, dependências, banco ou interface.
- A ocorrência de cookies na API de atividade permanece pendente: documentação local Next ausente. Não modificar autenticação ou cache sem validar.
- Hooks restantes e navegação pendentes. Executar lint, tsc e build no ambiente instalado e testar importação em segundo plano.


## REV05
- Corrigida a passagem de media_type opcional para includes, usando comparação explícita.
- Resultados de disponibilidade, plataformas e metadados associados à chave da consulta; removidos resets síncronos dos efeitos.
- Portal de feedback usa useSyncExternalStore para distinguir hidratação e cliente.
- ESLint e build completos pendentes; não houve migração SQL nem alteração de regras.
- Navegação Next.js e demais efeitos pendentes de revisão e testes.


## REV06 parcial
- Home: sincronização da referência de classificação de animes em efeito, antes do efeito de consulta.
- Atividade: autenticação fora do catch de consultas, para não capturar a interrupção de pré-renderização. Falhas inesperadas de autenticação passam ao tratamento padrão do framework. Validar build e respostas 401/500/503.
- Transpilação isolada aprovada; lint, tipos e build completos pendentes. Demais erros não resolvidos.

## REV07 parcial
- Streaming: reset de carregamento movido para o evento de tentativa.
- Convite universal: referência temporal capturada no carregamento do relatório, evitando Date.now durante renderização. O período é relativo à última atualização do relatório.
- Transpilação isolada aprovada; lint, typecheck e build completos pendentes. Demais erros não corrigidos.

## REV08 — parcial
PWA: snapshots externos para modo standalone e iOS. Consultas iniciais de demo, indicadores e contatos administrativos com proteção de desmontagem. Cache de importação tipado pelo retorno do carregador. Sem mudanças de API, SQL ou dependências. Validar lint, tipos, build e comportamento. Demais erros de hooks e navegação continuam pendentes; documentação local Next indisponível.

## REV09
Ranking: resultado associado aos filtros e tentativa; convite universal: consulta inicial assíncrona e origem via useSyncExternalStore; notícias: leitura de dispensas via useSyncExternalStore, com fallback local. Relatório REV08 contém trechos anteriores ao pacote REV08 (PWA, por exemplo); conferir extração e gerar novos relatórios. Transpilação isolada dos três arquivos sem diagnósticos; lint, tipos completos e build pendentes. Sem migração adicional.

## REV10 parcial
- Histórico: predicado puro done movido para escopo de módulo, sem alteração dos estados aceitos.
- Cinema: estado de carregamento inicial preservado; nova tentativa ativa carregamento no evento do botão.
- Menções: resultados vinculados ao texto e à publicação, evitando sugestões de outra consulta; cancelamento preservado.
- Transpilação isolada dos três arquivos sem diagnósticos; lint, TypeScript semântico, build e testes funcionais pendentes. Demais erros não corrigidos nesta revisão.

## REV11 parcial
- Histórico: estimativa de tempo calculada a partir do último lote processado, sem relógio durante renderização.
- Cinema: leitura de cidade com snapshot externo e fallback SSR.
- Administração de notificações: carregamento inicial definido no estado e atualização manual nos eventos.
- Transpilação isolada aprovada; lint, tipos completos, build e regressão pendentes. Navegação Next.js adiada por ausência da documentação local exigida pelo AGENTS.md.

## REV12 parcial
- Carregamento inicial de notificações administrativas e avaliações com proteção contra desmontagem.
- Avaliações reinicializadas por identidade do título; publicação alvo usa snapshot da URL e estado isolado por identificador.
- Validação integral pendente; navegação Next.js e demais efeitos não alterados nesta revisão.

## REV13 parcial
Cinema: snapshots de armazenamento e início de carregamento por interação. Stories: prontidão vinculada aos parâmetros da arte. Publicação alvo: busca inicial assíncrona com cancelamento lógico. Home: snapshot do slot do cabeçalho e remoção de helper não utilizado. Histórico: remoção de variáveis não utilizadas preservando serialização. Validar navegação, troca de ano, exportação PNG e abertura de notificações. Lint, TypeScript integral e build pendentes no ambiente do desenvolvedor.

## REV14 parcial
Home: detalhes de filme associados ao ID da consulta e breakpoint mobile via useSyncExternalStore. Validar reabertura de títulos, carregamento e redimensionamento. Sem validação integral local. Navegação Next pendente por ausência da documentação instalada.

## REV15 — consolidação
Documentação local Next.js consultada (Link e useRouter). Links internos em quatro páginas, navegação de conversão da demo, carga inicial do feed e autenticação com proteção contra respostas após desmontagem, remoção de funções de busca/catálogo sem referências. Validação integral pendente; demais Effects e imagens mantidos para evitar regressões. Testar navegação, convite da demo, autenticação, feed e busca inteligente. Sem migração ou dependências novas.

## REV16 parcial
Busca inteligente: resultados, filmografia e disponibilidade associados à chave da consulta, cancelamento preservado. Coleção: reset de filtros e limites associado à mudança de seção. Validar retorno a consultas anteriores, cache, filtros, paginação e navegação. Lint, tipagem completa e build pendentes.

## REV17 parcial
Preferências de acompanhamento, plataforma e lista de cinema passam a snapshots de armazenamento com eventos de atualização. Feed inicial e atividades usam respostas assíncronas com proteção de desmontagem. Validar troca de conta, lista, acompanhamento, atualização do feed e dados locais inválidos. Tipagem completa, lint e build pendentes.

## REV18 — consolidação incremental
- Home: ajuste condicional de estado para carregamento de Continuar assistindo; snapshot dos motivos de interrupção; semente dos destaques no retorno à página inicial e na primeira resposta de populares.
- Atendimento: polling com proteção de desmontagem e respostas associadas ao identificador do chamado e modo administrativo. Testar troca rápida de chamados, notas privadas e troca de conta. Não altera API nem permissões.
- Histórico: consulta inicial direta da fila, protegendo atualização da lista após desmontagem; recuperação de itens mantém lógica anterior.
- Convites: leitura após resposta inicial de autenticação; preserva demais parâmetros da URL. Testar acesso por convite e falha de autenticação inicial.
- Mantidos os efeitos de deep links social e administrativo e de chamado, e advertências de imagens, para evitar mudanças não validadas. Não há garantia de redução exata do lint. Sem alterações SQL ou dependências. Transpilação isolada dos quatro TSX aprovada; lint, tipagem integral, build e regressão pendentes. Possível concorrência entre polling e atualização manual do atendimento; testar.

### REV19 — candidata à validação
- Direcionamento administrativo após resposta autenticada, com verificação de papel e aceite legal; abertura de chamado após resposta da lista autorizada; navegação inicial social/atendimento por snapshot da URL e seleção explícita.
- Dependências dos efeitos: leitura do chamado integrada ao carregamento; eventos de efeito para checkpoint, gêneros e notificações; navegação de contato usa setter estável.
- Imagens existentes mantidas: 24 avisos de otimização não são erros de compilação; migração exige avaliação de dimensões, origens, cache, custos e regressão visual. Nenhuma supressão nova.
- Validar abertura por URL e notificações, troca de conta, chamados indisponíveis, retorno à home, recuperação de importações e polling. A resposta de autenticação periódica pode reabrir atendimento se a URL ainda contiver alvo não resolvido. O snapshot inicial não é um roteador de mudanças posteriores da URL.
- Transpilação isolada dos seis TSX sem diagnósticos; lint, tipos integrais, build e homologação pendentes. SQL não aplicado.

### REV20 — correções restritas
- Checkpoint manual chama a função convencional `checkpoint`; o evento de efeito permanece exclusivo do salvamento automático.
- Retorno à home avança a semente deterministicamente (passo 104729, módulo 1000000); a semente aleatória inicial continua sendo definida na resposta assíncrona de populares. Validar diversidade e navegação.
- Heartbeat usa evento de efeito para consultar a versão atual de `refresh`, sem reiniciar o intervalo a cada renderização. Chamadas manuais permanecem convencionais. Validar sessão expirada e atendimento administrativo.
- 24 avisos `@next/next/no-img-element` da REV19 mantidos como dívida técnica autorizada: avaliar dimensões, cache, origens e custos em ciclo próprio. Sem supressão de regras.
- Transpilação isolada dos três TSX sem diagnósticos. Lint, tipagem integral, build e testes funcionais pendentes. Sem alterações SQL, dependências ou publicação.


## Encerramento — 22/12/2026
Registro histórico acima preservado. A validação local do Incremento 09.1 reportou zero diagnósticos ESLint/TypeScript e build 66/66. Estabilização aprovada pelo desenvolvedor. Testes funcionais, SQL e publicação pendentes. Ver FINAL-ESTABILIZADO-1.6.0.md.
