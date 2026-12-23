# LF-003 — Notificações inteligentes
- Links internos de interações sociais e novos Push: `/?socialPost=<id>`; links antigos sem ID mantêm comportamento anterior.
- Consulta pontual autenticada, sem cache, sem depender da paginação. Reutiliza regra de visibilidade de atividades das interações. Atividades são exibidas em formato resumido, sem reconstrução do histórico.
- Notificações gerais de visualizações/avaliações sem vínculo inequívoco com lfpost não recebem link específico.
- Sem migração, dependência ou configuração nova. Push de atendimento e ações de leitura/limpeza preservadas.
- Homologar: cinco eventos sociais, post antigo fora da paginação, atividade compartilhada e posteriormente privada, autor inativo, post excluído, sessão expirada e login, link inválido, falha de rede, retorno ao feed, spoiler, comentários, Push com PWA aberto/fechado, atualização do service worker, atendimento e BUG-001. Testar desktop/mobile/PWA. Confirmar ausência de vazamento com duas contas.
- Build e integração pendentes. Não publicar antes da homologação.
