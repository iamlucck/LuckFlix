# Backup e recuperação — RC5

Execute no Windows, na raiz do projeto, com Git e ferramentas PostgreSQL compatíveis com a versão do servidor. RC5.1 carrega DIRECT_URL (preferencial) ou DATABASE_URL de .env.postgres e .env, com prioridade do primeiro arquivo por chave. Também aceita variáveis de ambiente; sem URL, utiliza PGHOST, PGPORT, PGUSER, PGDATABASE e PGPASSFILE. Use conexão direta ou pooler de sessão do Supabase; não use pooler de transação. Proteja o arquivo de senha e não registre credenciais no Git. O script exige SSL, mas não verifica a identidade do servidor; configure verificação de certificado conforme o ambiente se necessária.

Após registrar as alterações no Git, execute:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\backup-rc5.ps1 -Destination 'A:\Backups\LuckFlix' -RetentionDays 30
```

Use uma pasta privada, preferencialmente em volume cifrado, fora do repositório e sem links para dentro dele. O script não cifra arquivos. Cada execução bem-sucedida contém database.dump, repository.bundle e manifest.json (commit, data UTC, tamanhos e SHA-256). Pastas .partial indicam falha; não são backups aprovados. O bundle contém refs e histórico Git, inclusive possíveis segredos antigos, mas não arquivos ignorados ou alterações locais. O dump cobre o banco acessível à conta utilizada, não serviços externos, configurações Vercel, segredos, cron externo ou objetos inacessíveis. Preserve configurações e credenciais separadamente em cofre seguro. O dump e bundle não são uma captura atômica conjunta; evite deploys e mudanças durante a execução.

## Verificação e recuperação

1. Compare os hashes de ambos os arquivos com o manifesto usando Get-FileHash -Algorithm SHA256. Confira tamanhos. Execute pg_restore --list database.dump. Isso não prova restauração integral.
2. Em uma pasta separada, execute git clone repository.bundle LuckFlix-Recovery e confira o commit do manifesto. Revise refs e configure o remoto apenas quando necessário.
3. Crie um banco ou projeto Supabase isolado, compatível, vazio e autorizado. Configure variáveis libpq para esse destino e confirme host, banco e usuário antes de restaurar. Não utilize produção. Revise extensões, schemas gerenciados, papéis e permissões antes de executar; um dump Supabase completo pode exigir tratamento específico.
4. Em ambiente de teste adequado, execute `pg_restore --exit-on-error --no-owner --no-acl --dbname=luckflix_recovery database.dump` (substitua o nome pelo banco isolado real). Não use --clean. Se falhar, investigue e recrie apenas o destino de teste. Permissões e proprietários não são preservados por este dump: reaplique e audite grants, RLS, papéis, extensões e cron conforme necessário.
5. Configure a aplicação recuperada exclusivamente para o ambiente isolado; valide login, isolamento, contagens, históricos, importações e convites. Registre data, duração e resultado. Não habilite workers de produção.

## Retenção e operação

A recomendação é backup diário e antes de deploys/migrações; execução manual por padrão. Agendamento opcional via Agendador de Tarefas do Windows, com conta restrita e credenciais protegidas. O parâmetro RetentionDays apenas lista candidatos antigos; não apaga nada. Mantenha cópia cifrada independente e revise retenção e obrigações de privacidade antes de excluir. Em incidente, preserve evidências, interrompa mudanças e planeje recuperação com aprovação explícita. RPO/RTO ainda não medidos. Nenhuma restauração real foi validada nesta entrega.


### RC5.2
O script interpreta URLs PostgreSQL sem converter a URL completa para System.Uri. Prioriza DIRECT_URL, rejeita porta 6543 e pgbouncer=true, e tenta DATABASE_URL compativel. Se psql estiver disponivel, testa SELECT 1 antes do dump. A verificacao nao substitui um teste de restauracao. Nao altere credenciais para adaptar o script. Use armazenamento cifrado.
