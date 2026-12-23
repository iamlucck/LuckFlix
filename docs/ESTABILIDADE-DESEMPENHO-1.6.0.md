# Incremento 10.1 — Estabilidade e Desempenho

- IMG-008: variantes TMDB que não mudam para a largura intrínseca (ou fallback 400) são servidas diretamente com unoptimized; outras mantêm o loader limitado à variante original. Sem proxy Vercel.
- PERF-001: consultas por conta em lotes de dois, preservando SQL, filtros, tratamento de falhas e ordem de agregação. Limite por requisição, não global. Ganho não medido; consultas TMDB de fallback e materialização de posts permanecem existentes.
- NET-001: home, patch-notes e header-queue cancelam fetch no cleanup; comportamento compatível com captura, sem confirmação causal de cada cancelamento. Nenhuma alteração nesses componentes.
- Validação: transpileModule sem diagnósticos sintáticos nos dois arquivos. Lint, TypeScript integral, build e teste de execução pendentes. Comparar tempos da API sob condições equivalentes e verificar imagens, feed e reações. Sem alterações SQL, dependências ou deploy. Backup e teste de restauração conforme documentação anterior.
