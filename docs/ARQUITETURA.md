# Arquitetura

- `app/`: interface Next.js App Router, perfil, coleção, comunidade, importação e LuckAdmin.
- `app/api/`: rotas de autenticação, catálogo, histórico, convites, comunidade, notificações e administração.
- `lib/auth.ts`, `lib/security.ts`, `lib/api.ts`: autenticação, segurança e contexto de API.
- `lib/prisma.ts`: cliente principal no schema public e clientes por conta (`lf_owner` ou `lf_<id>`), contexto AsyncLocalStorage. O isolamento depende da autorização e do contexto correto em cada rota.
- `lib/background-history.ts`, `lib/background-identify.ts`: processamento de importações; worker em `/api/internal/background-import` com lease e segredo Bearer.
- `prisma/`: schema PostgreSQL, migração inicial e SQL históricos complementares.
- `public/`: recursos estáticos; `scripts/`: manutenção e backup.

O TMDB fornece metadados; a interface não deve expor tokens. O banco mantém dados pessoais e registros compartilhados necessários à comunidade. Amigos é um item reservado para evolução futura.
