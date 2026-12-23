# Homologação final — Beta 1.6.0

Candidato aprovado estaticamente em 22/12/2026. Todos os itens abaixo permanecem pendentes de confirmação nesta rodada; resultados anteriores não substituem regressão. Registrar data, ambiente, dispositivo, resultado e evidência sem segredos. Ver instruções de backup/migração/rollback.

## Preparação
- [ ] Confirmar base e backup recuperável
- [ ] Configurar banco de testes isolado
- [ ] npm ci e prisma generate sem falha
- [ ] ESLint, TypeScript e build com código de saída zero
- [ ] Aplicar SQL de reações e verificar contagens/restrições
- [ ] Iniciar dev e depois testar build com npm run start (porta 3001)

## Cadastro e convites
- [ ] Cadastro sem convite e com convite válido
- [ ] Convite inválido, expirado, usado e revogado
- [ ] Beta Tester para novos usuários, inclusive criação administrativa
- [ ] Aprovação, termos, limites e convites individuais
- [ ] Sem escalada de privilégios ou exposição de dados

## Início
- [ ] Diversidade e deduplicação de destaques, cinema e personalização
- [ ] Rotação automática/manual, aba oculta e movimento reduzido
- [ ] Continuar Assistindo inicia à esquerda após acesso/refresh/retorno
- [ ] Rolagem manual preservada durante atualização de dados

## Notificações e comunidade
- [ ] Cartão inteiro abre publicação sem texto adicional
- [ ] Nome público correto em notificações internas e Push
- [ ] Post excluído, privado, antigo e sessão expirada tratados
- [ ] Contador, leitura e limpar todas (BUG-001)
- [ ] Push de atendimento e atualização do SW
- [ ] Quatro reações em posts e comentários
- [ ] Troca, remoção, contagem e concorrência
- [ ] Curtidas anteriores preservadas e valores inválidos rejeitados
- [ ] Alinhamento de comentários, respostas e badges

## Stories
- [ ] Modelos cinematográfico e minimalista, prévia
- [ ] PNG 1080x1920, logo, título e site
- [ ] Nome oculto por padrão e avaliação opcional
- [ ] Filmes, séries, novelas e animes
- [ ] Pôster indisponível, CORS e condições de uso TMDB
- [ ] Compartilhar nativo e baixar PNG; sem link clicável embutido

## Segurança e regressão
- [ ] Conta A vê somente seus chamados; B não vê A
- [ ] B não recebe notificações de A
- [ ] Notas administrativas privadas ocultas; LuckAdmin responde
- [ ] Acesso direto a posts sem permissão rejeitado
- [ ] Login, logout, expiração e troca de contas
- [ ] Bibliotecas, histórico, importação e recuperação de checkpoint
- [ ] Busca, avaliações, listas, episódios, streaming e estatísticas
- [ ] Administração, modo demo e páginas públicas

## Imagens e compatibilidade
- [ ] Comparar login, início, catálogo, cinema e busca com REV20
- [ ] Comparar comunidade, ranking, histórico, perfis, plataformas e Patch Notes
- [ ] Verificar proporções, fallback, logos, srcset e variantes TMDB
- [ ] Verificar alt significativo ou vazio quando decorativo
- [ ] Medir LCP e bytes em condições equivalentes; verificar requests /_next/image e custos
- [ ] Desktop: teclado, foco, layout e navegação
- [ ] Android: toque, layout, compartilhamento e PWA
- [ ] iOS: Safari, PWA, compartilhamento e fallback
- [ ] Rede lenta, cache, atualização e recuperação de falhas

## Aprovação
- [ ] Registrar evidências e corrigir regressões antes de publicar
- [ ] Aprovação funcional explícita do desenvolvedor
- [ ] Planejar backup e migração de produção separadamente
- [ ] Autorizar commit/deploy e verificar produção após publicação
