# Beta 1.6.0 — Incremento 03

LF-002: alternância entre cinema, filmes e séries, seleção variada a cada entrada no Início, deduplicação por tipo e TMDB ID, máximo de oito títulos, preservação dos filtros existentes para populares e dos avisos administrativos. Cinema continua elegível conforme regra anterior. Rotação automática de seis segundos, reiniciada após navegação manual, suspensa em aba oculta ou preferência por movimento reduzido. Não há novas requisições.

LF-004: posição horizontal inicial zerada na montagem da grade e no retorno via cache de navegação (pageshow persistido). Alinhamento inicial e desativação de ancoragem automática na grade. A rolagem manual não é zerada a cada renderização.

## Homologação final
- Conferir variedade em acessos sucessivos, filmes/séries/cinema, ausência de duplicatas e exclusão de títulos já assistidos dos populares.
- Conferir avisos administrativos, setas, indicadores, gestos, aba oculta, movimento reduzido e catálogo vazio.
- Rolar Continuar Assistindo, atualizar a página e sair/retornar ao Início; conferir início da grade e rolagem manual durante atualizações de estado.
- Testar desktop, mobile e PWA; executar tsc, lint e build com dependências instaladas.
- Sem migração, dependência ou configuração nova. Aplicar após incremento 02.
