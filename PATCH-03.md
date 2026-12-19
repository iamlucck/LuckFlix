# LuckFlix 1.4.0-beta — Patch 03 (parcial, para testes)

Aplicar sobre a base enviada, com patches 01 e 02. Fazer backup, parar Next.js, aplicar prisma/patch-03.sql no Supabase antes de iniciar o código, extrair arquivos mantendo estrutura, executar npm run build e npm run dev. Não há novas dependências.

Atividades recebem âncoras de interação em lfpost, excluídas do feed manual. A leitura e escrita verificam compartilhamento de visualizações. Validar com duas contas e alternar privacidade. A criação de âncoras ocorre durante leitura do feed; avaliar desempenho e retenção de âncoras antigas antes de produção. Perfis mostram plataformas cadastradas (não existe preferência explícita identificada) e cinco títulos com data, condicionados ao compartilhamento. Seguir fica indisponível na API e interface principal.

LuckAdmin: layout em tela cheia, central de teste push individual, regras globais de push social, contagem de dispositivos elegíveis e histórico dos últimos 100 envios administrativos. Métricas de aceitação não significam leitura. Regras não desativam notificações internas. Testes reais em Android e iOS pendentes.

Pendências: envios coletivos/segmentados, notificações internas administrativas, métricas de cliques, agrupamento, deep links, preferências individuais por evento, reformulação funcional das demais seções administrativas, erro de convites, patch notes, links de títulos no perfil. Não publicar sem validar build, SQL, privacidade e fluxos de interação. Sem dependências instaladas no ambiente de edição; apenas análise sintática local.
