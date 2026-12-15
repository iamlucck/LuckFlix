# Checklist de lançamento — v1.0 Stable

A RC6 organiza o repositório, mas não certifica a aplicação.

- [ ] Compilar a RC6 e confirmar deploy na Vercel.
- [ ] Testar login, logout, recuperação operacional e troca de senha.
- [ ] Testar isolamento entre duas contas e permissões administrativas, inclusive APIs e Supabase.
- [ ] Validar convites: quota, expiração, uso único e concorrência.
- [ ] Testar importação volumosa, pausa, retomada e duplicidades.
- [ ] Testar desktop/mobile, comunidade, notificações e exclusão/exportação de conta.
- [ ] Conferir hashes do backup e restaurar em banco isolado, nunca em produção.
- [ ] Revisar segredos no histórico Git antes de eventual abertura pública.
- [ ] Revisar termos, privacidade, atribuições e licenças dos provedores.
- [ ] Adicionar screenshots reais com dados pessoais removidos, se desejado.
- [ ] Aprovar versão Stable e criar tag somente após os testes.

## Organização do GitHub

Descrição sugerida: Diário audiovisual independente para filmes, séries e novelas — organize sua coleção e acompanhe sua história.

Website: https://luck-flix.vercel.app

Topics sugeridos: nextjs, typescript, prisma, postgresql, supabase, movie-tracker, watchlist.

Não alterar visibilidade, reescrever histórico, criar licença ou publicar dados sem autorização. Para vulnerabilidades, use canal privado; não publique credenciais em issues.
