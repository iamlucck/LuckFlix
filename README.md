<div align="center">
  <img src="public/branding/luckflix-header.png" alt="LuckFlix" width="320" />
  <h1>LuckFlix</h1>
  <p><strong>v1.0 Beta — Early Access</strong></p>
  <p><strong>Seu cinema. Sua história. Seu LuckFlix.</strong></p>
  <p>Seu diário audiovisual, da primeira cena aos créditos finais.</p>
  <img alt="Versão 1.0 Beta" src="https://img.shields.io/badge/vers%C3%A3o-1.0%20Beta-805ad5" />
  <img alt="Early Access por convite" src="https://img.shields.io/badge/Early%20Access-por%20convite-d4af37" />
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Supabase-3ecf8e?logo=supabase&logoColor=white" />
  <p><a href="https://luck-flix.vercel.app"><strong>Acessar LuckFlix</strong></a> · <a href="#funcionalidades">Funcionalidades</a> · <a href="#documentação">Documentação</a></p>
</div>

---

## Sobre

LuckFlix é uma plataforma independente para organizar a experiência de assistir filmes, séries e novelas. Registre o que já assistiu, descubra novos títulos e acompanhe sua evolução em uma coleção pessoal.

**Não é um serviço de streaming:** não hospeda nem transmite filmes, séries ou novelas.

## Funcionalidades

| Área | Experiência |
| --- | --- |
| Descobrir | Busca de títulos, catálogo TMDB e recomendações |
| Minha coleção | Filmes, séries, novelas, favoritos e lista pessoal |
| Minha atividade | Histórico, progresso de episódios e estatísticas |
| Importação | Importação de históricos com fila e processamento em segundo plano |
| Comunidade | Interações, avatares e selos de reconhecimento |
| Conta | Login individual, perfil, convites e controles de dados |
| LuckAdmin | Gestão de usuários, importações, atendimento e configurações |
| Experiência mobile | Interface web responsiva para telas menores |

Amigos permanece em desenvolvimento. As funcionalidades acima descrevem o escopo implementado, não uma garantia de ausência de falhas.

## Tecnologia

| Camada | Tecnologia |
| --- | --- |
| Interface e API | Next.js 16, React 19, TypeScript 5 |
| Dados | Prisma 6, PostgreSQL, Supabase |
| Hospedagem | Vercel |
| Catálogo | TMDB |
| Manutenção | Git, PowerShell e ferramentas PostgreSQL |

```mermaid
flowchart LR
    U[Usuário] --> W[Next.js / Vercel]
    W --> A[API e autenticação]
    A --> P[Prisma / PostgreSQL]
    A --> T[TMDB]
    C[Worker de importação] --> P
    C --> T
```

## Early Access

Acesso gratuito, voluntário e por convite para maiores de 18 anos, sujeito aos [termos de uso](https://luck-flix.vercel.app/termos) e à [política de privacidade](https://luck-flix.vercel.app/privacidade). O selo Beta Tester reconhece participantes cadastrados por convite; não concede privilégios administrativos.

O LuckFlix v1.0 Beta está em fase de acesso antecipado por convite. O versionamento técnico desta Beta é `1.0.0-beta.1`. A versão Stable depende das validações pendentes. Relate problemas pelo **Fale com Luck**, sem enviar senhas, tokens ou dados de terceiros.

## Instalação local

Para mantenedores autorizados: Node.js compatível com Next.js 16 (20.9+; prefira LTS), npm, Git e acesso autorizado ao banco e ao TMDB. Configure o `.env` conforme o [guia de instalação](docs/INSTALACAO.md), sem publicar valores reais.

```powershell
npm ci
npm run build
npm start
```

Acesse `http://localhost:3001`. Para desenvolvimento, use `npm run dev`. Não execute migrações antigas ou resets contra produção sem revisão.

## Documentação

| Guia | Conteúdo |
| --- | --- |
| [Instalação](docs/INSTALACAO.md) | Ambiente local |
| [Arquitetura](docs/ARQUITETURA.md) | Componentes e fluxos |
| [Banco de dados](docs/BANCO-DE-DADOS.md) | PostgreSQL e SQL |
| [Deploy](docs/DEPLOY.md) | Publicação na Vercel |
| [Segurança](docs/SEGURANCA.md) | Controles e limitações |
| [Early Access](docs/EARLY-ACCESS.md) | Participação e testes |
| [Backup e recuperação](docs/BACKUP-RECOVERY.md) | Proteção e restauração |
| [Manutenção](docs/MANUTENCAO.md) | Operação |
| [Changelog](docs/CHANGELOG.md) | Evolução do projeto |
| [Notas da Beta](docs/RELEASE-BETA.md) | Escopo e publicação da Beta |
| [Checklist de lançamento](docs/RELEASE-CHECKLIST.md) | Critérios para Stable |

## Roadmap

- [x] RC1 — Consolidação
- [x] RC2 — Organização do código
- [x] RC3 — Revisão parcial de segurança
- [x] RC4 — Documentação
- [x] RC5 — Backup e recuperação (criação do backup confirmada; restauração pendente)
- [x] RC6 — Apresentação e organização do GitHub
- [ ] v1.0 Beta — publicação e validações com usuários convidados
- [ ] v1.0 Stable — após validações
- [ ] Amigos — evolução futura
- [ ] Avaliação de distribuição mobile nativa

## Créditos e atribuições

**Desenvolvido por Luck** · [@luckvision.jp](https://www.instagram.com/luckvision.jp/)

Obrigado aos participantes do Early Access que ajudam a identificar problemas e melhorar a experiência.

Dados e imagens de catálogo via [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB. Informações de disponibilidade, quando fornecidas pela integração, são atribuídas ao JustWatch.

LuckFlix é independente e não possui afiliação oficial com plataformas de streaming. Marcas, imagens e conteúdos de terceiros pertencem aos respectivos titulares. Nenhuma licença de código aberto é concedida por este README. A disponibilização do código e eventual licença dependem de decisão expressa do responsável.

---
<div align="center"><strong>LuckFlix</strong> · Desenvolvido por Luck</div>
