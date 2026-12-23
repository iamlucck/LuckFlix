# LF-006 — Reações e comentários

Antes de iniciar o código novo, faça backup e execute prisma/patch-1.6-reactions.sql em ambiente de teste. A migração adiciona uma coluna com default like às tabelas existentes; não exclui curtidas. Verifique as restrições de unicidade existentes (postid/accountid e commentid/accountid). Não aplicar em produção antes da autorização.

Testar seis reações, troca, remoção, persistência após recarregar, curtidas antigas, contagem total, concorrência, autorização e notificações. As notificações continuam usando eventos like/commentlike (inclusive para outras reações); troca não gera novo aviso. Validar alinhamento, respostas, menções, edição, denúncia e exclusão, desktop/mobile/PWA. Validar cartão de notificação clicável sem texto extra, foco por teclado e ações de leitura/remoção independentes.

Build e testes de integração pendentes.
