# Smart Import Turbo 3 — pacote integrado

Inclui Turbo 1 e 2 e Import Experience. Aplicar sobre a Beta atual. Não exige SQL.

- Seleção de até 12 itens por leitura, ordenada por tentativas e título/temporada; revalidação individual de conta, aceite, estado da fila e item antes de processar.
- Cada item é tentado no máximo uma vez por execução. Falhas TMDB 429/502/503 e falhas de transporte reconhecidas interrompem a execução sem consumir tentativa. Outros erros continuam com limite existente de três tentativas.
- Cache de buscas públicas TMDB por uma hora, detalhes e temporadas por seis horas. Cache local de promessas mantido. Nenhum histórico pessoal no cache compartilhado.
- Mantém teto de 100, orçamento adaptativo de 30 segundos, lease global, escopo individual e gravações existentes. A seleção da fila mais antiga permanece.
- Não altera o cron de um minuto, nem implementa gravações em lote. Revalidação individual implica que não há garantia de redução das leituras SQL. Não é um Turbo completo; alterações transacionais exigem testes de integração com banco de homologação.

## Testes
Backup, npm run build, testar importação pequena, duplicatas, pausa/retomada, dois usuários, erros temporários e progresso. Comparar registros/minuto, falhas, CPU e invocações durante 10 minutos. Não interromper ou recriar filas existentes. Se necessário, restaurar arquivos anteriores pelo backup e republicar. Não restaurar banco de produção apenas para reverter código.
