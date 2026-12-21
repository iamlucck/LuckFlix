# Beta 1.5.1 — Fix Patch | Central de Notificações

BUG-001 — candidato a correção, ainda não publicado.

## Instalação
1. Faça backup e crie uma branch `hotfix/1.5.1-notifications` a partir da mesma revisão usada na exportação.
2. Extraia o ZIP incremental na raiz do projeto, sobrescrevendo os arquivos correspondentes.
3. Execute `npm ci`, `npm run build` e `npm run lint`. Revise erros e avisos antes de publicar.
4. Valide em ambiente de teste com banco autorizado. Não execute reset ou migração automática em produção.
5. Após aprovação, revise `git diff`, faça commit e publique pelo fluxo normal.

Nenhuma dependência nova ou migração foi incluída. A rota pressupõe as tabelas existentes `lfnotification_state` (chave única accountid,kind,noticeid), `lffeedback_read` (chave única ticketid,accountid) e demais tabelas já utilizadas pela central. Confirme sua estrutura no banco de teste. Caso a operação falhe, consulte os códigos Prisma e PostgreSQL no log da Vercel; não compartilhe credenciais.

## Comportamento
- Abrir a central carrega os itens e marca os itens não lidos retornados pela API, inclusive o resumo de atendimento. Para atendimento, a marcação utiliza o mecanismo existente de leitura de chamados; não exclui chamados nem mensagens.
- Limpar todas oculta todas as notificações elegíveis da conta, inclusive as que excedem o limite de exibição de 50 por categoria. Não exclui eventos originais. Uma nova tentativa dessa ação inclui as notificações elegíveis naquele momento.
- Falhas de salvamento mantêm a fila restante para nova tentativa. O contador depende da confirmação e atualização do servidor, não de uma ocultação puramente visual.
- Cartões separados por espaçamento, com bordas e área de rolagem.

## Validação obrigatória
Em desktop, mobile e PWA: gerar notificações de cada categoria; abrir a central; verificar contador e persistência após recarregar; gerar nova notificação; verificar que aparece; testar limpeza individual, limpeza de lidas e limpeza total, inclusive com mais de 50 itens; simular falha de rede e repetir; conferir isolamento entre duas contas e acesso administrativo; verificar que chamados e eventos originais permanecem intactos; testar layout em tela estreita.

## Evidências e limitações
Transpilação isolada dos três arquivos TS/TSX sem diagnósticos sintáticos. Sete verificações da rota POST com mocks passaram (limpeza total, marcação, validação de categoria, leitura de atendimento, entrada inválida, origem e autenticação). Mocks não executam SQL real. Instalação offline falhou por dependências ausentes no cache; build completo, lint, checagem integral de tipos, SQL real e testes de interface permanecem pendentes. A causa exata do erro original de salvamento não foi reproduzida.

## Rollback
Reverta o commit do patch e faça redeploy da revisão anterior. Estados de leitura e ocultação já persistidos não são revertidos automaticamente; não apague tabelas para desfazer a atualização.
