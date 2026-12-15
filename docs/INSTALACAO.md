# Instalação local

Requisitos: Node.js compatível com Next.js 16 (20.9 ou superior; prefira LTS), npm, Git, acesso autorizado ao PostgreSQL e TMDB. Use a mesma versão de Node do deploy.

Na pasta do projeto, configure `.env` localmente com DATABASE_URL, DIRECT_URL, TMDB_READ_ACCESS_TOKEN e LUCKFLIX_WORKER_SECRET quando usar o worker. Não copie valores para documentação ou Git. LUCKFLIX_SETUP_KEY é sensível e só deve ser usado conforme o fluxo de configuração existente. LUCKFLIX_HTTPS é configuração de ambiente, não uma credencial.

```powershell
npm ci
npm run build
npm start
```

Abra http://localhost:3001. Para desenvolvimento, `npm run dev`. Para lint, `npm run lint`. Antes de apontar para um banco existente, confira as migrações com o responsável. Não execute reset ou scripts históricos indiscriminadamente. Veja BANCO-DE-DADOS.md.
