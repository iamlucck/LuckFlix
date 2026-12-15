# LuckFlix 1.1 — instalação

1. Faça backup do Supabase e confirme a branch feature/user-management-1.1. Não use o banco de produção para testes se houver uma cópia disponível.
2. Extraia este ZIP na raiz da branch, substituindo os quatro arquivos existentes. Não altere .env.
3. Execute o conteúdo de prisma/user-management-1.1.sql no SQL Editor do Supabase de teste. A migração é aditiva e transacional; não recria históricos. Datas antigas ficam desconhecidas.
4. npm ci; npx prisma generate; npm run build; npm run dev (execute separadamente).
5. Teste login antigo, cadastro, aprovação, bloqueio, sessões, troca de senha, isolamento e acesso administrativo negado ao usuário comum. Teste também a versão antiga com a migração: o INSERT de sessão antigo sem lista de colunas aceita os novos campos nulos.
6. Antes de publicar, aplique a mesma migração no banco de produção, após backup. Só então faça commit e push. Não faça merge antes dos testes.
7. Reversão: reverta o commit da aplicação e redeploy. Mantenha as colunas novas; atenção: a versão antiga não conhece pending, mas novos cadastros pendentes têm active=0. Não remova tabelas nem esquemas de usuários.

Limitações: não houve build ou teste real neste ambiente. Cadastro usa usuário e senha, sem e-mail. Presença é aproximada (heartbeat a cada minuto com página visível). Limites de login/cadastro são globais, como proteção inicial; não substituem proteção anti-bot. Sem exclusão definitiva, upload de avatar, exportação CSV ou recuperação por e-mail nesta entrega. Não execute scripts de migração SQLite novamente.

## Correção de carregamento
Campos de login aparecem antes da consulta inicial. Envio aguarda confirmação do estado da conta; consulta inicial tem timeout de 10 segundos e botão de nova tentativa. Timeout no navegador não cancela necessariamente operações no servidor. Porta local padrão: 3001. Não substitua package.json se houver outras alterações locais sem revisar o diff.
