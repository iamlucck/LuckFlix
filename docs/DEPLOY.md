# Publicação na Vercel

Repositório GitHub: iamLuck/LuckFlix; branch main conforme fluxo atual. Configure as variáveis privadas de produção na Vercel, nunca no Git. Confirme conexão PostgreSQL e compatibilidade de Node. O build do projeto executa `prisma generate && next build`.

Antes de publicar: `npm ci`, `npm run build`, `npm audit`, `git status --short`. Revise alterações e SQL necessários. Após push, confira o resultado do deploy e faça smoke test com contas de teste. Produção atual informada: https://luck-flix.vercel.app.

O worker recebe POST em `/api/internal/background-import` com Authorization Bearer e segredo de pelo menos 32 caracteres. O agendamento externo previamente configurado deve ser conferido no Supabase; não publique o segredo. Valide respostas e fila, sem registrar credenciais. Em falha, interrompa rollout e considere redeploy do último commit saudável; rollback de código não reverte SQL.
