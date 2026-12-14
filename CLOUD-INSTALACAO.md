# LuckFlix Cloud — versão candidata

Aplicar somente na branch feature/vercel-postgres. Pare o servidor e faça backup externo da pasta prisma e do .env. Extraia este pacote sobre a raiz do projeto, substituindo os arquivos correspondentes. Não apague os bancos SQLite nem as migrações antigas.

## Migração

O script Python usa psycopg 3 e lê DIRECT_URL de .env.postgres. Instale com `py -m pip install "psycopg[binary]"`. Execute `py scripts/migrate-cloud.py` para simular; o script cria tabelas e copia registros em uma transação revertida no final. Se passar, execute `py scripts/migrate-cloud.py --apply` apenas uma vez. O destino precisa estar vazio. Não use prisma migrate deploy, db push ou migrate reset: as migrações antigas são SQLite. O script preserva IDs, hashes de senha e associações, mas não sessões antigas. Preferências exclusivamente no navegador não são migradas.

## Teste local

Após a migração, no PowerShell carregue as URLs sem imprimi-las:

```powershell
Get-Content .env.postgres | ForEach-Object { if ($_ -match '^(DATABASE_URL|DIRECT_URL)=(.*)$') { [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim('"').Trim("'"), 'Process') } }
npm ci
npx prisma generate
npx tsc --noEmit
npm run dev
```

Teste login com as contas existentes, compare contagens, crie um registro em cada conta e confirme que não aparece na outra. Teste importação, favoritos, séries e criação de conta. O cookie é seguro em produção; teste local com npm run dev. Não publique antes de validar.

## Vercel (após testes)

Configure DATABASE_URL (transaction pooler com pgbouncer=true), DIRECT_URL (session pooler), TMDB_READ_ACCESS_TOKEN, LUCKFLIX_SETUP_KEY e LUCKFLIX_HTTPS=1. Selecione região de funções gru1 se disponível. Não exponha segredos em NEXT_PUBLIC. Build: npm run build. O projeto usa schemas PostgreSQL separados por conta e public para autenticação; o backend usa credenciais privilegiadas, portanto o isolamento depende da seleção de schema a partir da sessão autenticada. Não exponha schemas pela Data API. Limpe o histórico Git dos bancos privados antes da publicação. Não use o pacote como produção validada: não houve teste real de PostgreSQL nem compilação completa neste ambiente.
