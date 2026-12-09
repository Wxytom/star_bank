# Requisitos: renovação visual do caixa eletrônico Star Bank

## Análise da intenção

A pessoa quer uma interface do caixa eletrônico Star Bank mais moderna, organizada e confortável. O visual passa a ser apoiado por Bootstrap v5.3.9 (grid, espaçamento, cartões, campos e botões) e Bootstrap Icons, com todos os arquivos servidos localmente. Tudo o que a interface faz hoje fica igual. Os objetivos são:

- hierarquia visual mais clara, com cartões organizados e botões consistentes;
- layout confortável de 320 a 1280 px de largura, sem rolagem horizontal;
- acessibilidade: alvos de pelo menos 48 px, foco de teclado visível, contraste legível, suporte a movimento reduzido, ícones sempre com texto;
- uma identidade própria do Star Bank (azul-noite, âmbar e verde-menta usados com moderação), em vez da aparência padrão do Bootstrap;
- (revisão 2) na transferência, a origem é sempre a conta da sessão, sem seletor, e o destino mostra só contas ativas diferentes dela (FR6).

Tipo: melhoria visual de uma interface existente (brownfield), só em `public/` e na forma de obter os arquivos do Bootstrap. Complexidade: simples a moderada. Profundidade: Minimal.

Fonte: o pedido da pessoa (`project-description.json`) e a base de conhecimento do código (`aidlc/spaces/default/codekb/transferencias-api/`, em especial a seção "Arquitetura da interface (public/)" de `architecture.md`).

## Requisitos funcionais

### FR1. Bootstrap e Bootstrap Icons servidos localmente

- **FR1.1** A página carrega o CSS do Bootstrap 5.3.9 e o CSS do Bootstrap Icons a partir de arquivos dentro de `public/`, por caminho relativo. As fontes do Bootstrap Icons ficam no caminho relativo que o CSS dele espera (`fonts/` ao lado do CSS).
  - Verificação: abrir http://127.0.0.1:3000/ e ver na aba Rede do navegador que `bootstrap.min.css`, `bootstrap-icons.min.css` e a fonte `bootstrap-icons.woff2` respondem 200 a partir de `127.0.0.1:3000`.
- **FR1.2** Ao carregar e usar a página, o navegador não faz nenhuma requisição para fora de `127.0.0.1:3000`: nenhum CDN, nenhuma fonte web externa, nenhuma imagem externa.
  - Verificação: na aba Rede, filtrar por domínio e confirmar que só aparece `127.0.0.1:3000`. Também confirmar que `public/index.html` e `public/styles.css` não contêm `http://` nem `https://` em `href`, `src` ou `url(...)`.
- **FR1.3** O JavaScript do Bootstrap (`bootstrap.bundle.js` ou `bootstrap.js`) não é carregado. Os comportamentos continuam sendo os de `app.js` e dos `<dialog>` nativos.
  - Verificação: `public/index.html` não tem `<script>` do Bootstrap.
- **FR1.4** As versões ficam fixadas e são reproduzíveis: Bootstrap exatamente 5.3.9 e Bootstrap Icons exatamente na versão escolhida (A3). Os arquivos de licença (MIT) dos dois acompanham os arquivos copiados.
  - Verificação: o comentário de cabeçalho de `bootstrap.min.css` diz `v5.3.9`, e a licença está na mesma pasta.

### FR2. Estrutura e comportamento preservados

- **FR2.1** Continuam existindo, com os mesmos ids, as oito telas (`screen-start`, `screen-accounts`, `screen-menu`, `screen-balance`, `screen-transfer`, `screen-history`, `screen-create`, `screen-close`; ver A1), as três visões da transferência (`transfer-form`, `transfer-review`, `transfer-receipt`) e os dois popups (`insufficient-dialog`, `close-confirm-dialog`).
- **FR2.2** Todo ponto de integração usado pelo JavaScript continua presente e com o mesmo papel:
  - todo id que `app.js` busca;
  - os atributos `data-nav`, `data-quick-amount`, `data-step` e `data-testid`;
  - `tabindex="-1"` nos títulos das telas;
  - `aria-current`, `aria-pressed` e `aria-controls`;
  - as classes que o JavaScript cria ou alterna (`closed-tag`, `error`).
  - Verificação: um teste automatizado lista os ids que `app.js` busca e confirma que todos existem em `index.html` (ver A6).
- **FR2.3** Mostrar e esconder continua sendo feito pelo atributo `hidden`, e a regra `[hidden] { display: none !important; }` continua valendo. Nenhum elemento que o JavaScript mostra ou esconde recebe uma classe de exibição do Bootstrap (`d-flex`, `d-grid`, `d-block`, `d-inline-flex` e parecidas), que venceria o `hidden`. O layout desses elementos usa um elemento interno ou uma classe própria.
  - Verificação: em cada tela, só a tela atual aparece, e as visões da transferência e os botões condicionais (por exemplo "Criar conta fictícia" numa sessão de conta encerrada, ou os botões de tentar de novo) aparecem e somem como antes.
- **FR2.4** Os fluxos continuam iguais, sem operação nova. A única exceção é a escolha da origem e do destino da transferência, que segue FR6:
  - criar conta fictícia;
  - escolher a conta;
  - consultar saldo;
  - transferir, com revisão e comprovante;
  - ver extrato;
  - encerrar conta, com confirmação e estado vazio;
  - encerrar a sessão.

  Os popups de erro (E1 a E21), a ordem do foco e a devolução do foco ao fechar um popup também continuam iguais.
  - Verificação: percorrer manualmente cada fluxo no navegador, incluindo um erro em popup e a tecla Esc num popup.
- **FR2.5** Ficam sem nenhuma alteração: tudo em `src/`, `docs/`, o README, `public/api-client.js`, `public/money.js` e `public/transfer-attempt.js`. Em `public/app.js` são permitidas duas mudanças:
  - acrescentar classes de estilo, e no máximo um texto visível, nos elementos que ele cria ou atualiza: os botões `use-account-N`, os itens de lista do extrato, da revisão e do comprovante, a etiqueta "Encerrada" e o botão de mostrar o saldo (ver FR5.3);
  - mudar a escolha da origem e do destino da transferência, conforme FR6 (revisão 2).

  Os demais fluxos e as chamadas à API não mudam. `public/transfer-accounts.js` pode ganhar a função pura de FR6.3.
  - Verificação: o diff de `src/`, `docs/`, `README.md`, `api-client.js`, `money.js` e `transfer-attempt.js` fica vazio. O diff de `app.js` só contém nomes de classe, textos de rótulo e a mudança de origem e destino de FR6.
- **FR2.6** Os testes existentes continuam passando: 27 do backend e 52 da interface (comandos em `code-quality-assessment.md` da base de conhecimento).

### FR3. Identidade visual do Star Bank

- **FR3.1** As cores da marca ficam em variáveis CSS próprias em `styles.css`, e as variáveis do Bootstrap (`--bs-primary`, `--bs-body-bg`, `--bs-border-radius` e parecidas) são redefinidas a partir delas. `styles.css` é carregado depois do CSS do Bootstrap. Papel de cada cor:
  - azul-noite: cabeçalho, marca e botão principal;
  - âmbar: destaque pontual, como a etapa atual e o anel de foco;
  - verde-menta: sucesso e confirmação, como o comprovante e as mensagens de sucesso;
  - as superfícies dos cartões e o fundo do conteúdo ficam neutros e claros.
- **FR3.2** A marca Star Bank (o símbolo `#star-mark` e o nome) continua no cabeçalho de todas as telas.
- **FR3.3** "Com moderação": em cada tela há no máximo um botão principal em azul-noite. O âmbar e o verde-menta não são usados como fundo de áreas grandes, como um cartão inteiro ou a página.
  - Verificação: inspeção visual de cada tela.

### FR4. Hierarquia, cartões, campos e botões

- **FR4.1** O conteúdo de cada tela fica num cartão (`card` do Bootstrap), com o título da tela em destaque, o corpo e uma área de ações no fim. O indicador de etapas (`#steps`) continua visível acima.
- **FR4.2** Todo botão usa `.btn` do Bootstrap com uma das três variantes de papel: principal (a ação que avança), secundária (voltar e ações neutras) e perigo (encerrar conta e confirmar encerramento). Botões do mesmo papel têm a mesma aparência em todas as telas.
- **FR4.3** Os campos usam `form-label` e `form-control` ou `form-select`. Textos de ajuda e mensagens continuam ligados ao campo pelos mesmos atributos (`aria-describedby`, quando já existir).
- **FR4.4** As opções do início e do menu aparecem como uma grade de blocos (ícone mais texto) que se reorganiza conforme a largura: uma coluna em telas estreitas e duas ou mais nas largas.
- **FR4.5** As listas (contas, extrato, linhas da revisão e do comprovante) usam um estilo de lista legível, com cada item separado e valores alinhados. O estado vazio de cada lista continua com o mesmo texto.
- **FR4.6** Os dois popups `<dialog>` seguem a aparência dos cartões (título, texto e botões no padrão de FR4.2), com fundo escurecido (`::backdrop`), sem usar o componente modal do Bootstrap.

### FR5. Ícones com rótulo

- **FR5.1** Os ícones decorativos passam a ser do Bootstrap Icons (`<i class="bi bi-...">`), no lugar dos `<symbol>` SVG `#i-*`. O símbolo da marca (`#star-mark`) pode continuar em SVG.
- **FR5.2** Todo ícone decorativo tem `aria-hidden="true"` e fica ao lado de um texto visível que diz o que o controle faz. Nenhum botão ou link mostra só um ícone.
- **FR5.3** O botão de mostrar ou ocultar o saldo na transferência (`source-balance-toggle`), que hoje só tem o ícone de olho, ganha um texto visível ("Mostrar saldo" ou "Ocultar saldo") que acompanha o estado, igual ao seu `aria-label` atual.
  - Verificação: clicar no botão e ver o texto e o ícone trocarem junto com `aria-pressed`.

### FR6. Origem fixa na conta da sessão (revisão 2)

Origem: ajuste funcional pedido pela pessoa na aprovação de Build and Test, com as palavras dela: "a origem deve ser sempre a conta da sessão ativa, sem seletor para trocá-la. Para usar outra origem, a pessoa encerra a sessão e entra na conta desejada. O destino deve mostrar somente contas ativas diferentes da origem." Esse pedido é a única mudança de comportamento desta obra, e prevalece sobre "sem acrescentar novas operações" apenas nesse ponto. Nenhuma operação nova é criada.

- **FR6.1** Na tela de transferência, a origem é sempre a conta da sessão ativa. Ela aparece como texto somente leitura, com o rótulo "Conta de origem" e o nome da conta da sessão, e não há seletor nem outro controle para trocá-la. O texto somente leitura da origem é o elemento com `id="from-account"` e `tabindex="-1"`. Com isso ele recebe foco programático: os popups que devolvem o foco à origem (a chave `from` de `FOCUS_TARGETS` em `app.js`) chamam `focus()` nele. Ele não entra na ordem do Tab, porque não é um controle.
  - Verificação: em `index.html` não existe `<select id="from-account">`, e o elemento `id="from-account"` tem `tabindex="-1"`. Ao entrar na conta de Ana Souza e abrir "Fazer transferência", a origem mostra "Ana Souza". No navegador real, depois de fechar um popup cuja chave de foco é `from`, `document.activeElement.id` é `from-account`.
- **FR6.2** Para usar outra origem, a pessoa encerra a sessão e entra na conta desejada. Abaixo da origem, um texto de ajuda diz isso: "Para usar outra conta de origem, encerre a sessão e entre na conta desejada." A tela não oferece outro caminho.
  - Verificação: encerrar a sessão, entrar em Bruno Lima e abrir a transferência; a origem passa a mostrar "Bruno Lima".
- **FR6.3** A caixa de destino mostra só contas ativas (`status` diferente de `closed`) e diferentes da origem, na ordem da lista.
  - Verificação: teste unitário da função pura que monta essa lista, com conta encerrada, com a origem e com uma lista vazia.
- **FR6.4** Quando não existe destino possível (nenhuma outra conta ativa), a caixa de destino mostra só a opção "Não há outra conta ativa para receber". Ao clicar em "Revisar", abre o popup E1 com foco no destino, sem chamar a API.
  - Verificação: teste unitário da lista vazia (FR6.3) e verificação manual com uma única conta ativa.
- **FR6.5** O resto da transferência continua igual:
  - revisão, confirmação, cancelamento, comprovante e o saldo da origem com o botão do olho;
  - popups E1 a E8 e E21;
  - idempotência: `transfer-attempt.js` continua dando a mesma `Idempotency-Key` ao reenvio com os mesmos dados depois de uma falha de comunicação, e chave nova depois de uma resposta definitiva ou de dados diferentes;
  - o corpo enviado a `POST /transfers` continua `{ fromAccountId, toAccountId, amountCents }`, com `fromAccountId` igual ao id da conta da sessão.
  - Verificação: os 5 testes de `transfer-attempt.test.js` passam sem mudança, e uma transferência feita no navegador real conclui com comprovante.
- **FR6.6** Limitação registrada: a regra de FR6.1 a FR6.4 vale só na interface. A API não tem autenticação nesta versão (regra do projeto). `POST /transfers` continua aceitando qualquer `fromAccountId` de conta ativa, então uma chamada direta (curl, Postman ou outro cliente) pode usar outra origem. Nada muda no backend.
  - O aviso fica neste documento, num comentário em `public/app.js` junto da montagem da transferência e no resumo de entrega.
  - Verificação: o comentário existe em `app.js`, e o diff de `src/` fica vazio.

## Requisitos não funcionais

- **NFR1 (layout responsivo)** Em larguras de janela de 320, 375, 768, 1024 e 1280 px, nenhuma tela tem rolagem horizontal (`document.documentElement.scrollWidth <= window.innerWidth`). Nenhum texto, valor monetário longo ou botão sai do cartão. O conteúdo fica centralizado, com largura máxima confortável para leitura nas telas largas.
  - Verificação: modo responsivo das ferramentas do navegador nas cinco larguras, em cada tela, rodando a expressão acima no console.
- **NFR2 (alvos de toque)** Todo botão, campo de texto e `select` tem pelo menos 48 px de altura, e todo botão tem pelo menos 48 px de largura.
  - Verificação: inspecionar a caixa calculada nas ferramentas do navegador.
- **NFR3 (foco visível)** Todo controle interativo (botões, campos, selects e os botões dos popups) mostra, com `:focus-visible`, um contorno de pelo menos 3 px com contraste de pelo menos 3:1 contra o fundo ao redor. Os títulos que recebem foco por código (`tabindex="-1"`) continuam sem contorno, como hoje.
  - Verificação: navegar só com Tab e Shift+Tab por cada tela e popup.
- **NFR4 (contraste)** O texto normal tem contraste de pelo menos 4,5:1 e o texto grande (24 px, ou 18,66 px em negrito) de pelo menos 3:1 contra o fundo, incluindo o texto sobre azul-noite, âmbar e verde-menta e os estados desabilitados legíveis (nível AA da WCAG 2.1).
  - Verificação: verificador de contraste das ferramentas do navegador nas combinações de cor usadas.
- **NFR5 (movimento reduzido)** Com `prefers-reduced-motion: reduce`, transições e animações ficam desligadas ou com duração praticamente zero, incluindo as do Bootstrap (botões, campos) e a rolagem suave.
  - Verificação: ativar "emular prefers-reduced-motion" nas ferramentas do navegador e conferir na aba de estilos que `transition` e `animation` ficam desligadas.

## Restrições

- Sem React, Vue ou qualquer framework de JavaScript, e sem passo de build ou bundler: a interface continua em módulos ES servidos direto de `public/`.
- Sem mudanças no backend, na API, nos endpoints, em `src/app.ts` (que só serve `public/`), em `api-client.js`, `money.js` e `transfer-attempt.js`.
- Sem autenticação no backend nesta mudança. A origem fixa de FR6 é regra da interface e não protege chamadas diretas à API (FR6.6).
- Só recursos locais: nada de CDN nem de recursos externos em tempo de execução.
- Bootstrap exatamente v5.3.9.
- Só a renovação visual: nenhuma operação nova.
- Formatação com Prettier, como no resto de `public/`.
- Dados fictícios e simulação local (regras do projeto).
- Sem commit e sem push.

## Suposições

- **A1. Oito telas, não sete.** O pedido fala em "sete telas", mas a interface tem oito desde a mudança anterior. A oitava, "Encerrar conta" (`screen-close`), foi pedida explicitamente na mudança `account-closing`, e o pedido atual diz para não alterar esse trabalho. Por isso as oito telas são preservadas e renovadas. Isso foi dito na aprovação da Engenharia Reversa, e a pessoa aprovou.
- **A2. Forma de obter os arquivos.** O Bootstrap 5.3.9 e o Bootstrap Icons entram como `devDependencies` com versão exata (`npm install`, a única dependência nova). Os arquivos de distribuição que a página usa, mais as licenças, são copiados para uma pasta dentro de `public/` (por exemplo `public/vendor/`). O motivo: o servidor só entrega `public/`, e `src/app.ts` não pode mudar. O plano de código mostra o comando de instalação, a pasta de destino e os arquivos copiados para aprovação. Nada é instalado antes dela.
- **A3. Versão do Bootstrap Icons.** A pessoa não deu uma versão. Será usada a mais recente publicada no npm hoje, 1.13.2 (conferido com `npm view bootstrap-icons version`), fixada com versão exata. O Bootstrap 5.3.9 também foi conferido no npm.
- **A4. Só o CSS do Bootstrap.** O JavaScript do Bootstrap não é necessário, porque os comportamentos atuais ficam iguais (FR1.3).
- **A5. Tema claro único.** Não há modo escuro nem troca de tema. O azul-noite aparece no cabeçalho e nos destaques, não como fundo de todo o conteúdo.
- **A6. Testes.** A validação principal é manual no navegador, como a equipe pratica. Os 79 testes existentes continuam passando. Um teste unitário simples, sem navegador e sem dependência nova, confere dois pontos de forma barata e repetível:
  - os ids que `app.js` busca existem em `index.html` (FR2.2);
  - `index.html` e `styles.css` não apontam para recursos externos (FR1.2).

  Não há teste de UI automatizado nem teste de integração HTTP.

## Fora do escopo

- Novas operações, telas ou campos. A troca do seletor de origem por um texto somente leitura (FR6) não é uma operação nova.
- Autenticação ou verificação no backend de que a origem é a conta da sessão (FR6.6).
- Mudanças em textos de negócio, mensagens de erro (E1 a E21) ou regras de validação.
- Modo escuro, temas alternativos e fontes web personalizadas (a fonte continua a do sistema).
- Mudanças no backend, na API, em `docs/openapi.yaml` e no README.
- Uso de componentes JavaScript do Bootstrap (modal, dropdown, collapse e outros).
- Commit e push.

## Perguntas em aberto

- Nenhuma que bloqueie. A pasta exata dentro de `public/` e o jeito de repetir a cópia (um script npm ou um passo manual documentado) ficam para o plano de código, que a pessoa aprova antes de qualquer edição.
