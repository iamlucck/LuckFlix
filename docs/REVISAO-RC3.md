# RC3 — Revisão de segurança parcial
Base: RC Final + pacote RC2. Correções: restaurar quota de dez convites e contador da 5.6.7 preservando selos da 5.6.11; proteger POST episode-watch com o wrapper de conta existente. Não altera SQL. Sintaxe dos três arquivos alterados verificada com transpileModule; não equivale a build ou análise de tipos.

Observações: auth usa scrypt com salt, hash de token, cookies HttpOnly/SameSite Strict, validação de origem e limites de tentativas. Registro por convite usa UPDATE condicional em transação. Worker valida segredo com comparação de tempo constante. Não constitui auditoria completa. npm audit e git ls-files foram reportados pelo operador; não verificam histórico Git ou permissões reais do banco.

Antes da Stable: executar build, testar duas contas (incluindo acesso cruzado negado e registro de episódios), convite 10/11, expiração e renovação, selos, notificações, sessões, exportação/exclusão, verificar RLS e grants no Supabase, histórico Git e restauração de backup. Confirmar scripts SQL anteriores aplicados. O contador ainda usa relógio local. A revisão não cobre todas as rotas em profundidade nem testes de penetração.
