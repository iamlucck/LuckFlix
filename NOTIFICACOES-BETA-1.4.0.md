# Notificações push (Beta)
1. Execute `prisma/push-beta.sql` no SQL Editor do Supabase (após social-3.sql).
2. Execute `node scripts/generate-vapid.cjs` uma única vez. Guarde as chaves; não as publique no Git. Configure as três variáveis no `.env.local` e na Vercel (substitua SEU_EMAIL pelo contato real). Não regenere as chaves a cada deploy.
3. Reinicie o servidor ou faça redeploy. Em Meu perfil > Perfil > Notificações push, ative e aceite a permissão. No iOS 16.4+, abra o PWA instalado na tela inicial.
4. Envie um teste; depois use outra conta para curtir/comentar uma publicação ou seguir o usuário. Desative e repita para verificar que o dispositivo não recebe novos envios.

Esta beta envia notificações genéricas sem dados pessoais na tela bloqueada. Usa Web Push sem payload e VAPID ES256 via Node, sem dependências adicionais. A entrega é tentativa única após confirmação da interação no banco, sem fila nem reenvio. Até 10 inscrições por conta por evento. A inscrição está vinculada à sessão: logout, revogação ou expiração impedem novos envios; reative após login. Não há suporte nesta versão a recomendações, estreias ou avisos de versão por push. As notificações internas continuam independentes. O service worker não implementa cache offline. Teste em HTTPS real; localhost serve para testes no computador, não HTTP pelo IP local do celular.
