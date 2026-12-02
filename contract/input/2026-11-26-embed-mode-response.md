### Implementado

- Adicionado o modo `?embed=presentation`: remove o limite de largura de 412 px do shell e o limite interno de 382 px das telas, preenche o viewport 1080 × 1920 e escala tipografia e medidas proporcionais ao canvas 9:16.
- O modo embed não exibe o overlay de boas-vindas nem solicita tela cheia.
- A navegação interna preserva `embed=presentation`. As rotas `/`, `/mapa` e `/ativos/novo` continuam acessíveis sob a base `/ilha-ativa/`, inclusive por carregamento direto.
- O modo normal permanece inalterado quando o parâmetro não está presente. Não foram adicionadas dependências, credenciais ou backend.
- Arquivos alterados: `src/main.jsx`, `src/App.jsx`, `src/lib/presentationEmbed.js`, `src/components/demo/PresentationOverlay.jsx`, `src/components/layout/AppShell.jsx`, `src/components/layout/AppScreen.jsx`, `src/index.css`, `src/components/navigation/CircleButton.jsx`, `src/components/product/AtivoHomeCard.jsx`, `src/components/product/LocalCard.jsx`, `src/components/product/TrailCard.jsx`, `src/pages/HomeScreen.jsx` e `src/pages/CreateAtivoScreen.jsx`.

### Não implementado ou impossível

Nada.

### Verificação

- `npm run build` — passou. O Vite exibiu avisos existentes sobre dados Browserslist desatualizados e tamanho do bundle.
- ESLint direcionado aos arquivos React alterados — passou.
- `git diff --check` — passou.
- Teste no navegador em 1080 × 1920: shell com 1080 × 1920, conteúdo sem largura máxima e fonte-base de 42 px; overlay ausente no embed.
- Navegação de `/` para `/mapa` manteve `?embed=presentation`; carregamento direto de `/ilha-ativa/ativos/novo?embed=presentation` abriu a tela de criação sem overlay.
- Sem o parâmetro, a fonte-base permaneceu em 16 px, o shell continuou com 412 px e o overlay normal permaneceu visível.
- A rota do mapa renderizou; algumas requisições de tiles do OpenStreetMap foram abortadas durante a navegação de teste. A integração de tiles preexistente não foi alterada.
- O servidor local respondeu HTTP 200 para `/ilha-ativa/?embed=presentation`. A cópia da solicitação para os dois `contract/input/` foi verificada por SHA-256 idêntico.
