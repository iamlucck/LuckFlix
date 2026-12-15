# LuckFlix — PWA Mobile Experience

Manifesto Next.js, ícones derivados do ícone oficial existente e metadados Apple. Botão flutuante de instalação em páginas do layout principal; oculto em modo standalone. Usa prompt nativo quando disponível e instruções manuais nos demais navegadores. Não inclui service worker, cache offline, push ou splash personalizado: dados privados permanecem online; a instalação depende do navegador. Ícones originais de 128px foram redimensionados. O versionamento técnico não foi alterado.

Instalação: extrair na raiz, npm run build, publicar. Verificar /manifest.webmanifest e /pwa/icon-192.png em produção. No iOS Safari: compartilhar, adicionar à tela de início, abrir como app se disponível. No Android Chrome: botão ou menu do navegador. Testar login, navegação, logout, instalação e reabertura. Confirmar que o botão não sobrepõe controles existentes. Nenhum SQL necessário.
