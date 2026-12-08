# IlhAtiva — apresentação local

Aplicação de apresentação interativa feita com React, Vite e TanStack Router. Não usa backend, conta ou autenticação.

## Executar

Instale as dependências e inicie o servidor local:

```bash
npm install
npm run dev
```

O Vite informa o endereço local no terminal.

## Mapa topográfico

O mapa interativo usa MapLibre GL JS e os tiles vetoriais públicos do OpenFreeMap, sem chave de API, apenas para a camada de cobertura terrestre. As curvas de nível ficam no arquivo local [`public/data/ilhabela-contours.geojson`](./public/data/ilhabela-contours.geojson), derivadas de elevação Terrarium da AWS em zoom 12, com intervalo de 100 m e recortadas pela silhueta local da Ilha de São Sebastião (OpenStreetMap). Ao carregar o GeoJSON, o mapa interpola uma grade contínua de elevação entre a costa (0 m) e a cota máxima, colore cada pixel do amarelo ao verde floresta e usa o contraste entre faixas de 100 m para sugerir as curvas sem desenhar linhas internas. A geração da grade usa Web Worker quando disponível e recorre à thread principal se o Worker não puder ser iniciado ou falhar. Na cena de abertura, apenas o limite terrestre é traçado: azul para Leo e laranja para Vitória, com três ondas de halo azul voltadas para o mar, progressivamente mais largas e suaves e com opacidade decrescente; o contorno também é levemente suavizado. A grade de relevo permanece nítida, sem desfoque. O apresentador destacado alterna em intervalos aleatórios de 8 a 15 segundos apenas nessa cena, sem alterar o estado sincronizado da apresentação. O oceano e o continente ficam ocultos. A verificação de conectividade do OpenFreeMap ocorre em um Web Worker; enquanto verifica ou quando não há conexão, a cena mantém a ilustração local, e o controle mostra o estado.

## Rotas

- `/` — página inicial
- `/stage` — telão
- `/controller` — controle da apresentação
- `/prototipo/$tela` — protótipos (`tela-1`, `tela-2` ou `tela-3`)

Ao abrir `/controller`, o painel de preparação acompanha o carregamento observado de telas e recursos; as cenas aparecem na ordem da apresentação, separadas dos componentes e recursos de rede, e inclui uma prévia do mapa real com o relevo. O `/stage` mantém a tela de respiro visível enquanto prepara a abertura e o mapa real em segundo plano, antes do início. “Iniciar apresentação” fica disponível somente no Controle, depois dos módulos das cenas e do mapa estarem prontos ou o mapa ter recorrido à ilustração local por falha. O pré-carregamento das cenas não as monta; apenas a abertura/mapa é montada em modo inativo para preservar a instância ao começar. A apresentação e o cronômetro começam somente após esse comando; recarregar uma apresentação já iniciada retoma o tempo salvo. No Controle, as setas ← e → percorrem os controles específicos da cena na ordem em que aparecem e, em seguida, avançam ou voltam os slides; a seta esquerda não repete ações. Setas são ignoradas enquanto o foco está em campos editáveis. Ao trocar de ato, o timer daquele ato pausa e retoma do ponto salvo quando o ato é reativado; os tempos exibidos por ato somam exatamente o cronômetro total. Falhas em serviços externos são avisos e não bloqueiam o início.

O monitoramento é feito no navegador: registra chamadas `fetch`/XHR e recursos cujos tempos de carregamento são expostos pelo browser. Percentuais por bytes aparecem apenas quando podem ser medidos; os demais usam progresso indeterminado. Conteúdo e chamadas internas de iframes de outra origem podem não ser inspecionáveis. A sincronização do início usa os mesmos limites do estado existente: abas no mesmo navegador e relay LAN durante desenvolvimento, sem coordenação entre dispositivos no site estático.

O controle e o telão sincronizam o estado no mesmo navegador usando `BroadcastChannel`, com persistência e fallback via `localStorage`. Para usar o protótipo `ilha-ativa` no telão e acessar a apresentação de outro dispositivo na mesma rede local, inicie os dois servidores acessíveis pela rede:

```bash
npm run dev:demo -- --host 0.0.0.0
```

O servidor da apresentação usa a porta `5175`; o protótipo usa a porta `5174` ou reutiliza um servidor existente na `5173`. Abra o controle no celular e o telão no computador usando o mesmo servidor Vite; no celular, use o endereço de rede (IP do computador), não `localhost` nem `0.0.0.0`. O iframe do protótipo acompanha o hostname usado para abrir a apresentação. Durante o desenvolvimento, um relay WebSocket local encaminha as mudanças entre eles. O relay só existe enquanto o servidor de desenvolvimento está rodando e não é incluído no build estático nem no `npm run preview`. Use essa opção apenas em uma rede confiável.

`npm run dev` inicia somente esta apresentação; a rota `/` abre a página inicial com acesso ao Telão e ao Controle, mas o protótipo embutido precisa de um servidor `ilha-ativa` ativo. `npm run dev:demo` inicia a apresentação junto com essa demonstração, reutilizando um servidor existente nas portas `5173` ou `5174`, ou iniciando o projeto externo na porta `5174`. Ele aceita `-- --host 0.0.0.0` para disponibilizar os dois servidores na rede. Encerre uma execução de desenvolvimento já ativa na porta `5175` antes de iniciar `dev:demo`. O diretório esperado fica em `../../ilha-ativa`, relativo à raiz deste repositório. Para usar outro local, defina `ILHA_ATIVA_PROJECT_DIR` antes de iniciar.

As telas do celular são carregadas no iframe pelas rotas `/mapa`, `/ativos/novo` e `/` do app externo. Mantenha os dois servidores em execução enquanto usar essas demonstrações.

## Dinâmica com o público

No Ato 2, informe o total de pessoas no slide “Pessoas na sala” usando o controle. Esse valor e as contagens ficam sincronizados no estado compartilhado (`audienceVariables.total_pessoas`, `q_1_*` a `q_8_*`) e são usados nos gráficos dos slides de respostas, no dashboard “Dados brutos da sala” e no cálculo das duas personas exibidas no fim do ato. O botão “calcular personas -->” do dashboard avança para a cena de personas com uma transição visual de processamento. No controle, o seletor “Teste · respostas mock” carrega grupos de dados de demonstração e substitui o total e as respostas atuais; esses dados servem somente para testes. Edite as perguntas em `src/config/presentation-audience.yaml`, os grupos de teste em `src/config/presentation-audience-test-sets.yaml` e os arquétipos em `src/config/arquetipos.yaml`.

## Build local

```bash
npm run lint
npm run build
npm run preview
```

O build gera os arquivos estáticos em `dist/`; `npm run preview` os serve localmente para conferir o resultado.

## Aplicativo portátil para Windows

Em um computador Windows x64 com Node.js instalado, gere o aplicativo portátil:

```bash
npm run dist:win
```

O executável fica em `release/` e inclui o runtime do Electron. O computador que vai executar o `.exe` não precisa ter Node.js nem instalar o aplicativo. A primeira geração baixa os componentes do Electron e pode demorar mais.

A apresentação e os recursos empacotados abrem localmente. Os previews do app vinculado usam a versão publicada em `https://uxporte0-sudo.github.io/ilha-ativa/`; sem conexão, a apresentação continua disponível e o espaço do preview oferece a opção “Tentar novamente”. O conteúdo do app vinculado e os tiles online do mapa ainda dependem de internet; o mapa mantém sua ilustração local de fallback.

O executável não é assinado digitalmente, então o Windows pode exibir um aviso do SmartScreen ao abrir.

## Publicar no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` compila e publica a aplicação ao receber alterações na branch `github-pages`. Em **Settings > Pages > Build and deployment**, selecione **GitHub Actions** como origem. O workflow publica a saída compilada do Vite, não os arquivos-fonte React.

## Orador por cena

Edite [`src/config/presentation-speakers.yaml`](./src/config/presentation-speakers.yaml) para definir o orador (`vitoria` ou `leo`) inicial de cada cena. `defaultSpeaker` define o orador inicial e o usado ao reiniciar a apresentação. Ao entrar em uma cena mapeada, o YAML escolhe o orador inicial; o controle continua ativo e uma seleção manual muda imediatamente o palestrante e as cores. Na próxima navegação, aplica-se o mapeamento da cena de destino, quando houver; sem mapeamento, o orador atual é mantido.

## Conteúdo e imagens das cenas

Cada arquivo de configuração é a fonte principal do seu domínio. [`presentation-scenes.yaml`](./src/config/presentation-scenes.yaml) contém apenas a ordem dos atos e a navegação entre cenas. Os dados estão divididos por assunto: [`presentation-presenters.yaml`](./src/config/presentation-presenters.yaml) cobre os apresentadores; [`presentation-acknowledgments.yaml`](./src/config/presentation-acknowledgments.yaml), as instituições e textos de agradecimento; [`presentation-opening.yaml`](./src/config/presentation-opening.yaml), a abertura; [`presentation-ux.yaml`](./src/config/presentation-ux.yaml), as cenas de UX; [`presentation-research.yaml`](./src/config/presentation-research.yaml), métricas e síntese da pesquisa; [`presentation-visuals.yaml`](./src/config/presentation-visuals.yaml), imagens compartilhadas; e [`presentation-wireframes.yaml`](./src/config/presentation-wireframes.yaml), sketches e wireframes. As cenas de atletas, plateia, histórias e protótipo ficam junto aos respectivos domínios em [`presentation-athletes.yaml`](./src/config/presentation-athletes.yaml), [`presentation-audience.yaml`](./src/config/presentation-audience.yaml), [`presentation-stories.yaml`](./src/config/presentation-stories.yaml) e [`presentation-prototype.yaml`](./src/config/presentation-prototype.yaml). [`presentation-speakers.yaml`](./src/config/presentation-speakers.yaml) define os oradores. Testes de respostas, arquétipos e durações ficam em [`presentation-audience-test-sets.yaml`](./src/config/presentation-audience-test-sets.yaml), [`arquetipos.yaml`](./src/config/arquetipos.yaml) e [`acts.yaml`](./src/config/acts.yaml). Na cena 1.4, `sceneContent["1.4"].memeImage` em `presentation-ux.yaml` define a imagem exibida pelo controle do meme no telão.

[`presentation-mock.yaml`](./src/config/presentation-mock.yaml) mantém os dados de demonstração como fallback para todos esses domínios. O carregador usa primeiro o YAML específico e completa campos ausentes ou vazios com o mock correspondente. Assim, os componentes não devem conter dados específicos da apresentação; erros de sintaxe nos YAMLs continuam explícitos.

[`presentation-ending.yaml`](./src/config/presentation-ending.yaml) configura a tela de perguntas e as duas cenas dos sorteios. Em `sceneContent["5.1"]`, `title`, `summary` e `qrCta` definem o texto; `prototypeRoute` seleciona a tela inicial exibida no mockup; `qrUrl` define o destino do link/QR e aparece como caminho na tela; `qrImage` aponta para a imagem do QR em `src/assets/`. A configuração atual usa `assets/meu_qrcode.png` e o endereço publicado do protótipo. No Ato 6, a cena 6.1 permite escolher sorteio por fileira/coluna (com grade de até 100 por dimensão) ou por nome; o cadastro por nome abre um popup com ações para cadastrar mais um, finalizar ou visualizar a lista, onde é possível apagar nomes individualmente ou limpar todos. A cena 6.2 remove cada ganhador das possibilidades disponíveis, mantém o histórico acumulado no controle, exibe no telão apenas o resultado do sorteio mais recente e permite reiniciar as possibilidades sem recadastrar a grade ou os nomes. O cadastro aceita sobrenome e final do telefone opcionais; o final do telefone é exibido somente no controle. A cena 6.3 finaliza o telão com “MUITO OBRIGADO!”, o fundo do modo respiro e o logo em `assets/Logo3d.png`. A ordem das cenas fica em [`presentation-scenes.yaml`](./src/config/presentation-scenes.yaml); [`acts.yaml`](./src/config/acts.yaml) define 20 minutos para Encerramento e 10 minutos para Sorteios.

Guarde as imagens em `src/assets/` e informe nos YAMLs o caminho relativo a `src/`, por exemplo `assets/foto-atleta.jpg`. O build resolve esses caminhos para os arquivos locais. Em `presentation-acknowledgments.yaml`, cada instituição pode definir `logoBackground` e uma lista `logos` com itens `name` e `image`; cada logo também aceita `fit` e `objectPosition`. A cena da Prefeitura pode exibir o logo do IETEC junto ao da instituição.

## Ato de apresentações e agradecimentos

O Ato 0 começa pela cena de abertura, segue com os agradecimentos nas cenas 0.1 a 0.3 e termina com os cards dos apresentadores nas cenas 0.4 e 0.5. Atualize os dados biográficos e os caminhos das fotos em [`src/config/presentation-presenters.yaml`](./src/config/presentation-presenters.yaml), e os textos, instituições, logos e cores em [`src/config/presentation-acknowledgments.yaml`](./src/config/presentation-acknowledgments.yaml).

## Backup local no Windows

Execute `snapshot-project.bat` com dois cliques na raiz deste repositório. O menu pergunta se deseja criar ou restaurar um snapshot; não precisa passar argumentos. Cada cópia do `.bat` opera somente no repositório em cuja raiz está e grava os snapshots em `../_project-snapshots/<nome-do-repositorio>/`.

O backup inclui a pasta completa, inclusive `.venv`, `node_modules` e arquivos ignorados como `.env`; proteja os snapshots e confira o espaço disponível. A restauração substitui arquivos e remove os que não existiam no snapshot selecionado, mas cria primeiro um snapshot de segurança do estado atual. Para proteger os dados contra falha do SSD, copie os snapshots para outra unidade.
