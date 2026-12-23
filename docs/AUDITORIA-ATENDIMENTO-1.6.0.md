# Incremento 01 — Auditoria de atendimento (diagnóstico)
Base: 68bd4b2a87f964a6a276d0698dc50ca91e7ad370 (Beta 1.5.1).

A revisão estática de app/api/feedback/route.ts, lib/auth.ts, lib/push.ts e app/api/notifications/route.ts encontrou filtros de propriedade e autorização administrativa no servidor. Não confirma isolamento em produção. Nenhuma alteração funcional ou migração neste pacote.

Execute AUDITORIA-ATENDIMENTO-1.6.0.sql no SQL Editor autorizado. O script consulta metadados, não mensagens, e usa transação somente leitura. Permissões positivas não comprovam exposição quando RLS restringe acesso; verificar políticas, permissões de colunas, views e funções expostas separadamente. Não revogar permissões automaticamente.

## Testes pendentes em ambiente isolado
- Criar contas comuns A e B e administrador, com chamados sintéticos distintos.
- A e B devem listar somente os próprios chamados; consultar respostas de outro chamado deve retornar nenhum dado; mutações de terceiros devem retornar 404.
- Repetir com admin=1 na URL e admin=true no corpo usando conta comum; nenhum privilégio adicional deve ser concedido.
- Sem sessão, GET deve retornar 401 e POST 403. POST de origem não autorizada deve retornar 403.
- Administrador pode acessar ambos; nota privada não deve aparecer para o proprietário comum.
- Conferir contadores e destinatários push com contas de teste; verificar desktop, mobile e PWA.
- Repetir testes de regressão do BUG-001 homologado sem reabri-lo sem evidência.

## Limitações
Não houve acesso ao banco, testes HTTP ou build. npm ci offline falhou por dependências não presentes no cache (ENOTCACHED); resolução DNS do GitHub indisponível no ambiente local. O arquivo docs/FIX-PATCH-1.5.2.md registra candidato histórico, não comprova publicação da versão 1.5.2. Nenhuma credencial necessária para este pacote.
