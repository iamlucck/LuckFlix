# Segurança e privacidade

A RC3 documenta scrypt com salt, hash de tokens de sessão, cookies HttpOnly/SameSite Strict, controles de origem e limites de tentativas. O worker valida segredo; convites têm consumo condicional transacional. Essas medidas não equivalem a auditoria completa.

O operador reportou npm audit sem vulnerabilidades e ausência de .env, .env.postgres e backups/ nos arquivos rastreados. Isso não verifica o histórico Git nem permissões reais do Supabase. Revise RLS/grants, isolamento entre duas contas, acesso administrativo, sessões após troca de senha, quota e reutilização de convites, atribuição de selos, exportação/exclusão e exposição social. Use contas de teste e não dados reais em logs.

Mantenha segredos fora do Git, rotacione se expostos, use HTTPS e acesso mínimo. Consulte REVISAO-RC3.md. Não declare conformidade LGPD ou segurança certificada sem avaliação adequada. Termos e privacidade estão em app/termos e app/privacidade.
