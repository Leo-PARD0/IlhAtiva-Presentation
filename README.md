# IlhAtiva — apresentação local

Aplicação de apresentação interativa feita com React, Vite e TanStack Router. Não usa backend, conta, autenticação ou serviços remotos em tempo de execução.

## Executar

Instale as dependências uma vez e inicie o servidor local:

```bash
npm install
npm run dev
```

O Vite informa o endereço local no terminal. Depois de instaladas as dependências, a aplicação pode ser executada sem conexão com a internet.

## Rotas

- `/` — página inicial
- `/stage` — telão
- `/controller` — controle da apresentação
- `/prototipo/$tela` — protótipos (`tela-1`, `tela-2` ou `tela-3`)

O controle e o telão sincronizam o estado no mesmo navegador usando `BroadcastChannel`, com persistência e fallback via `localStorage`. Para controlar o telão de outro dispositivo na mesma rede local, inicie o Vite acessível pela rede:

```bash
npm run dev -- --host 0.0.0.0
```

Abra o controle no celular e o telão no computador usando o mesmo servidor Vite; no celular, use o endereço de rede (IP do computador) mostrado no terminal, não `localhost`. Durante o desenvolvimento, um relay WebSocket local encaminha as mudanças entre eles. O relay só existe enquanto o servidor de desenvolvimento está rodando e não é incluído no build estático nem no `npm run preview`. Use essa opção apenas em uma rede confiável.

`npm run dev` inicia somente esta apresentação; a rota `/` abre a página inicial com acesso ao Telão e ao Controle. O projeto `ilha-ativa` é usado apenas como demonstração dentro dos celulares nas cenas. Para iniciar a apresentação junto com essa demonstração, use `npm run dev:demo`. Esse comando reutiliza um servidor existente nas portas `5173` ou `5174`, ou inicia o projeto externo em `http://127.0.0.1:5174/ilha-ativa/`. O diretório esperado fica em `../../ilha-ativa`, relativo à raiz deste repositório. Para usar outro local, defina `ILHA_ATIVA_PROJECT_DIR` antes de iniciar.

As telas do celular são carregadas no iframe pelas rotas `/mapa`, `/ativos/novo` e `/` do app externo. Mantenha os dois servidores em execução enquanto usar essas demonstrações.

## Build local

```bash
npm run lint
npm run build
npm run preview
```

O build gera os arquivos estáticos em `dist/`; `npm run preview` os serve localmente para conferir o resultado.

## Publicar no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` compila e publica a aplicação ao receber alterações na branch `github-pages`. Em **Settings > Pages > Build and deployment**, selecione **GitHub Actions** como origem. O workflow publica a saída compilada do Vite, não os arquivos-fonte React.

## Orador por cena

Edite [`src/config/presentation-speakers.yaml`](./src/config/presentation-speakers.yaml) para definir o orador (`vitoria` ou `leo`) por ato e cena. `defaultSpeaker` define o orador inicial e o usado ao reiniciar a apresentação. Quando uma cena não estiver listada ou tiver um orador inválido, o sistema mantém o orador atual.

## Ato de apresentações e agradecimentos

O Ato 0 começa pela cena de abertura 1.1, segue com os cards de Leonardo e Vitória e termina com os agradecimentos ao SESC, ao Instituto Joga Junto e à Prefeitura de Ilhabela (estabelecimento IETEC). Atualize os dados biográficos e o caminho da foto no array `PRESENTERS` de [`src/utils/presentationData.js`](./src/utils/presentationData.js); enquanto estiverem vazios, os campos aparecem como “A preencher”.

## Backup local no Windows

Execute `snapshot-project.bat` com dois cliques na raiz deste repositório. O menu pergunta se deseja criar ou restaurar um snapshot; não precisa passar argumentos. Cada cópia do `.bat` opera somente no repositório em cuja raiz está e grava os snapshots em `../_project-snapshots/<nome-do-repositorio>/`.

O backup inclui a pasta completa, inclusive `.venv`, `node_modules` e arquivos ignorados como `.env`; proteja os snapshots e confira o espaço disponível. A restauração substitui arquivos e remove os que não existiam no snapshot selecionado, mas cria primeiro um snapshot de segurança do estado atual. Para proteger os dados contra falha do SSD, copie os snapshots para outra unidade.
