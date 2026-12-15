# Banco de dados e migrações

PostgreSQL via Supabase. DATABASE_URL e DIRECT_URL são referências privadas de conexão do Prisma. O schema public contém estruturas compartilhadas; schemas individuais armazenam dados de coleção. Não altere grants, RLS ou schemas sem backup e revisão.

A base contém uma migração Prisma inicial e scripts SQL complementares. A lista abaixo é um inventário, não uma ordem de execução. Confirme quais já foram aplicados no ambiente; não reaplique automaticamente nem use `prisma migrate reset` em produção.

- `prisma/admin-12.sql`
- `prisma/atendimento-1.1.sql`
- `prisma/avatar-569.sql`
- `prisma/background-4.sql`
- `prisma/background-41.sql`
- `prisma/background-42.sql`
- `prisma/background-45.sql`
- `prisma/cloud-account.sql`
- `prisma/cloud-auth.sql`
- `prisma/community-1.1.sql`
- `prisma/community-badges-5611.sql`
- `prisma/contact-524.sql`
- `prisma/feedback-1.1.sql`
- `prisma/importacao-1.sql`
- `prisma/importacao-12.sql`
- `prisma/invite-51.sql`
- `prisma/invite-567.sql`
- `prisma/legal-52.sql`
- `prisma/maintenance-55.sql`
- `prisma/notifications-1.1.sql`
- `prisma/notifications-premium.sql`
- `prisma/profile-568.sql`
- `prisma/registration-open.sql`
- `prisma/social-2.sql`
- `prisma/social-3.sql`
- `prisma/social-4.sql`
- `prisma/user-management-1.1.sql`

Para RC4 não há SQL novo. Confirme especialmente os scripts invite-567, profile-568, avatar-569 e community-badges-5611, conforme as etapas anteriores. A coluna de e-mail pode permanecer sem uso. Valide permissões efetivas e restauração em ambiente isolado antes de promover Stable.
