# LuckFlix 1.0.0-rc.2 — Code Cleanup

Base: RC Final + RC1. Revisão estática: 93 arquivos TS/TSX, 42 rotas, zero diagnósticos de parsing e zero importações locais não resolvidas na análise TypeScript. 26 CSS, nenhum arquivo integralmente idêntico. Isso não exclui regras CSS repetidas ou erros de tipos.

- Metadados package.json e package-lock.json atualizados para rc.2, sem alterar dependências.
- Script cleanup-rc2.ps1 move os 12 LEIA-ME históricos rastreados para docs/versoes/legado; não sobrescreve destinos existentes. Os quatro LEIA-ME locais não rastreados não são tocados.
- advanced-stats.tsx não possui referências encontradas na análise estática; preservado até validação funcional.
- Tailwind e Zod têm usos confirmados; nenhuma dependência removida. CSS, SQL e APIs preservados.

## Instalação
Extraia o pacote na raiz. Execute `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/cleanup-rc2.ps1` e `npm run build`. Revise `git status --short` antes do commit. Nenhum SQL novo.

## Limitações
Sem node_modules, não foi possível executar build, lint, verificação completa de tipos ou testes de execução. Auditoria de segurança e vulnerabilidades fica para RC3. O script PowerShell não foi executado neste ambiente Linux.
