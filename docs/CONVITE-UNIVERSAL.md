# Convite universal
1. Faça backup do banco. Execute prisma/universal-invite.sql no banco PostgreSQL antes do deploy.
2. Publique o código na Vercel. Mantenha os cadastros habilitados nas configurações gerais.
3. LuckAdmin > Usuários e convites > Convites: o código inicial é LUCKFLIX-BETA1 em instalações sem convites universais anteriores. Em instalações existentes, digite LUCKFLIX-BETA1 e gere o link para substituir o anterior. Códigos públicos personalizados ficam disponíveis para cópia; a validação usa hash. Regenerar revoga o anterior; códigos já usados não podem ser reutilizados, preservando relatórios por campanha.
4. Teste em janela anônima: abra o link, cadastre uma conta, aceite os termos e faça login. O convite universal ignora a aprovação manual geral, mas respeita o fechamento geral de cadastros. Confira relatório e CSV. Revogue e teste que novos cadastros falham e a conta anterior continua acessível.
5. Teste também um convite individual e o bloqueio de uma conta pelo painel existente.

Relatório: visitas não únicas e limitadas por IP; contas existentes (exclusões reduzem o total); filtros por data de cadastro. O projeto usa usuário/senha, não possui verificação de e-mail integrada. Não foram adicionados CAPTCHA, notificações de cadastro ou e-mail. Mantidos os limites de cadastro existentes. O link não concede automaticamente a cota de convites pessoais.

Validação local: análise sintática TypeScript dos arquivos alterados; build e testes com banco real pendentes.
