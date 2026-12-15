# LuckFlix v1.0 Beta — Early Access

Versão técnica e tag proposta: `1.0.0-beta.1`. Pré-lançamento por convite.

## Notas de lançamento

Diário audiovisual independente para filmes, séries e novelas: coleção pessoal, progresso, histórico, importação, recomendações, comunidade e gestão administrativa. Não transmite conteúdo audiovisual. Esta atualização padroniza a versão e não altera funcionalidades, dependências ou banco de dados.

## Antes de publicar

- Compilar e confirmar deploy; testar autenticação, isolamento de contas, convites e permissões.
- Conferir backup e hashes; testar restauração em ambiente isolado.
- Revisar termos, privacidade e atribuições. Consulte RELEASE-CHECKLIST.md para os demais testes.
- Manter o repositório com a visibilidade atual. Não divulgar segredos ou dados de usuários.

## Publicação

Após extrair o patch na raiz, execute `npm run build` e `git status --short`. Registre apenas os arquivos do patch, faça push e confirme o deploy. Após validar os controles essenciais, crie a tag anotada `git tag -a v1.0.0-beta.1 -m "LuckFlix v1.0 Beta Early Access"` e envie com `git push origin v1.0.0-beta.1`. No GitHub, crie uma Release a partir da tag e marque como pre-release. Não publique dumps ou arquivos de ambiente.

## Histórico Git

Preserve o histórico atual. Antes de considerar qualquer reescrita, mantenha um bundle verificado fora do projeto e revise segredos, branches, tags e impactos sobre colaboradores. Reescrever histórico não garante eliminação de cópias externas; credenciais expostas devem ser rotacionadas. Nenhuma reescrita é necessária para a Beta.

## Limitações

Testes aprofundados de segurança, recuperação e carga continuam pendentes. Relate problemas pelo Fale com Luck, sem incluir credenciais ou dados de terceiros.
