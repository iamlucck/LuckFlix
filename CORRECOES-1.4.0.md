# LuckFlix 1.4.0-beta — correção parcial

Antes de executar, aplique `prisma/social-140.sql` no banco PostgreSQL/Supabase (após social-3.sql e social-4.sql). Faça backup. Não substitua seu .env. O pacote não contém backups do banco.

Execute `npm ci`, `npx prisma generate`, `npm run build` e `npm run dev`.

Alterações: respostas agrupadas, edição própria, curtidas de comentários, sugestões de menção priorizando autor, avisos internos para respostas/menções/curtidas, ajustes de largura e Service Worker. Interações novas se aplicam às publicações manuais; atividades automáticas ainda não estão integradas. Push continua genérico e requer VAPID e teste em dispositivos reais; não é uma correção comprovada de entrega iOS/Android. Menções ainda não são links. Não há agrupamento de avisos, coluna lateral nem novas preferências por categoria. Build e migração não executados neste ambiente.
