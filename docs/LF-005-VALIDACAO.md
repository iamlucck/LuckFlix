# LF-005 — Cadastro público e convites

Base: Beta 1.5.1. Sem migração prevista: utiliza os campos existentes.

## Aplicação local
Faça backup dos arquivos substituídos. Extraia o ZIP na raiz. Execute `npm ci`, `npx tsc --noEmit`, `npm run lint` e `npm run build` com configuração de teste. Não use o banco de produção para testes.

## Testes pendentes
- Cadastro sem convite, com convite individual válido, inválido, revogado, expirado e já utilizado.
- Dois cadastros concorrentes com o mesmo convite: somente um deve consumi-lo.
- Cadastro fechado e aprovação manual continuam funcionando; convite universal mantém comportamento anterior (dispensa aprovação).
- Novo usuário comum, inclusive criado pelo administrador, recebe Beta Tester, sem privilégios administrativos. Contas existentes não são alteradas.
- Usuários ativos com aceite legal podem gerar convites; limite de 10 vagas, expiração de 7 dias, renovação após 24 horas e revogação permanecem.
- Testar limite de cadastro e de geração de convites, origem inválida, aceite legal ausente e tentativa de atribuir role admin.
- Verificar desktop, mobile, PWA e regressões de notificações e atendimento.

## Validação realizada
Transpilação isolada TypeScript dos quatro arquivos e verificações estáticas de invariantes. Não equivale a typecheck completo, build ou teste de integração.

## Rollback
Restaurar os quatro arquivos originais da Beta 1.5.1. Não excluir contas ou convites criados.
