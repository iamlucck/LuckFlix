# LuckFlix — Demo Beta
1. Faça backup do ambiente de produção separadamente.
2. Execute `prisma/demo-beta.sql` no SQL Editor do Supabase com a mesma função administrativa das migrações anteriores.
3. Publique o código na Vercel pelo fluxo habitual. Nenhuma dependência nova.
4. Abra /demo em janela anônima e teste inclusão, nota, progresso, exclusão, estatísticas e saída. Reabra e confirme que os dados foram restaurados.
5. No LuckAdmin > Controle de acesso (Configurações), confira métricas e desligue a demo; uma nova sessão deve ser recusada.

A demonstração é uma interface separada, não uma conta autenticada. Dados fictícios ficam em memória React e são descartados ao recarregar/sair ou após 30 minutos. Não chama APIs de escrita de contas reais. Recomendações são ilustrativas. O banco guarda somente identificadores aleatórios com hash, horários, seções e clique para cadastro por 30 dias (limpeza ao iniciar nova demo). Métricas não representam pessoas únicas nem cadastros concluídos. A duração é estimada pelos pulsos enquanto a página está visível. A desativação é verificada nos pulsos. O convite segue as regras existentes. Sem testes de build ou banco neste ambiente.
