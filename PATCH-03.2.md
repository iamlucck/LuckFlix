# Patch 03.2 — estabilidade (parcial)
Base: Patch 03.1. Sem novas dependências ou SQL de migração.
- Feed: substitui até 200 consultas de interação por duas operações em lote; evita atualizar linhas já existentes e deduplica atividades por ID.
- Deduplicação de usuários em listas administrativas e sugestões de menção. A origem exata do aviso owner não foi confirmada por stack trace.
- Polling de analytics: 30 para 90 segundos, preservando eventos de atualização.
- Consultas por schema, paginação, cache e otimização SQL de analytics continuam pendentes.
Instalação: parar servidor, extrair sobre projeto, npm run build, npm run dev. Testar curtidas, comentários, privacidade e tempos de resposta. Não publicar antes de validar. Build e banco não testados neste ambiente.
