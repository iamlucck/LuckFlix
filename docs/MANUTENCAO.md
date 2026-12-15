# Manutenção e checklist de lançamento

Antes de mudanças, registre o commit e faça backup PostgreSQL com `scripts/backup-55.ps1 -Destination <pasta-privada>` após configurar variáveis libpq autorizadas. O script valida o índice do dump e gera SHA256; isso não comprova restauração. Armazene cópias cifradas fora do repositório. Teste recuperação em banco isolado. Consulte backup-compliance-55.md. Para o procedimento RC5, consulte [BACKUP-RECOVERY](BACKUP-RECOVERY.md).

Checklist pendente antes da Stable:
- Build, lint, análise de tipos e deploy saudável.
- Login, isolamento entre contas, autorização administrativa e permissões Supabase.
- Importação grande, retomada, duplicatas, worker e registro de episódios.
- Convites 10/11, renovação, expiração, uso único, notificações e selos.
- Avatar, perfil, alteração de senha, exportação/exclusão e mobile.
- Backup restaurável, histórico Git revisado e termos/privacidade conferidos.

Em incidentes, preserve evidências sem expor dados, limite acesso, identifique o commit afetado e avalie rollback. Não execute scripts de limpeza ou restauração em produção sem aprovação e backup.
