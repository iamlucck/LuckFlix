# Incremento 09 — Otimização de imagens

Base: REV20, 0 erros e 24 advertências de imagens. Foram migradas as 24 ocorrências reportadas e outras 10 de home.tsx cobertas por uma supressão preexistente, agora removida. Nenhuma regra nova foi desativada.

O componente LuckImage usa next/image e um loader restrito a URLs HTTPS de imagens TMDB com caminho e extensão conhecidos. Seleciona variantes de tamanho existentes, limitadas ao tamanho original solicitado. Fotos de pessoas mantêm a variante anterior, evitando aplicar tamanhos de pôster a perfis. Outros endereços e a marca local permanecem em carregamento direto (unoptimized), sem proxy de origens arbitrárias. Não há mudança de next.config.ts, dependências, SQL ou Service Worker. O Canvas de Stories não foi alterado. A otimização é de dimensionamento responsivo no CDN, não de transcodificação pela Vercel. Não há expectativa de novas operações do Image Optimization da Vercel por estas imagens; custos reais e tráfego devem ser medidos, sem garantia de economia. O loader não altera parâmetros de qualidade nem amplia o tamanho original.

Validar lint, TypeScript e build; comparar visualmente login, demo, catálogo, cinema, busca, comunidade, ranking, histórico, perfis, plataformas, Patch Notes e detalhes em desktop/mobile/PWA. Conferir imagens quebradas e fallback, proporções, carregamento em rede lenta, srcset e requests no DevTools, ausência de requests inesperados a /_next/image e compartilhamento PNG. Verificar variantes TMDB (inclusive logos), disponibilidade e condições de uso. Medir LCP e bytes transferidos antes/depois. Se houver regressão, restaurar a REV20 e os arquivos originais da base de auditoria para os arquivos não contidos na REV20; remover os novos arquivos luck-image.* e este documento. Não publicar antes da homologação.


## Encerramento — 22/12/2026
Registro histórico acima preservado. A validação local do Incremento 09.1 reportou zero diagnósticos ESLint/TypeScript e build 66/66. Estabilização aprovada pelo desenvolvedor. Testes funcionais, SQL e publicação pendentes. Ver FINAL-ESTABILIZADO-1.6.0.md.
