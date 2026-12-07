# Plano de Geração de Código — Caixa eletrônico simulado (só `public/`)

## Summary

- Builds: Step 11: escolha de conta sem saldos e os 16 cenários de erro (E1 a E16) no popup Star Bank, com a mensagem de valor inválido sem INVALID_AMOUNT, foco preso e foco devolvido ao campo do erro; Steps 1 a 10 já construídos e preservados
- Touches: `public/index.html`, `public/styles.css`, `public/app.js`; novos `public/error-dialogs.js` e `tests/web/error-dialogs.test.js`; sem backend, endpoints nem dependências
- Tests: 1 arquivo novo com cerca de 8 testes unitários do mapa de erros (mensagem, título e foco por cenário); os 33 testes atuais continuam passando; sem testes de integração nem de navegador

## Fontes

- [requirements](../../inception/requirements-analysis/requirements.md): FR1 a FR7, NFR1 a NFR9 (FR1.1, FR1.2, NFR7 revisados na primeira volta ao Build and Test; FR1.2, FR5.7 a FR5.9, FR7.2, NFR4, NFR8 e NFR9 na segunda; FR5.6, FR5.7, FR5.10, FR5.11 e FR5.12 na terceira; FR1.1, FR5.1, FR5.7, FR5.10, FR5.12, FR5.13, FR7.3 e NFR4 na quarta; NFR4 e NFR7 na quinta; FR2.1, FR2.3, FR5.6, FR5.10 e FR8.1 a FR8.5 na sexta)
- Código atual: [architecture](../../../../codekb/transferencias-api/architecture.md), [code-structure](../../../../codekb/transferencias-api/code-structure.md) e os arquivos de `public/`
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## O que não muda

- `public/api-client.js`, `public/money.js` e `public/transfer-attempt.js` ficam como estão: o limite de 10 segundos, a conversão de reais para centavos com `BigInt` e a regra da `Idempotency-Key` continuam os mesmos.
- Nada muda em `src/`, `docs/`, `README.md`, `package.json`, `eslint.config.js` nem nos testes existentes. A interface continua usando só `GET /accounts`, `POST /accounts`, `POST /transfers` e `GET /accounts/{id}/transfers`, no mesmo endereço.
- `app.js` continua usando só os globais que o lint já permite (`document`, `fetch` pelo cliente, `setTimeout`, `clearTimeout`, `crypto`, `AbortController`, `Option`).

## Passos

### Step 1 — Executor de testes (já existe)

- [x] Confirmar que `node --test "tests/web/*.test.js"` roda os 13 testes atuais antes de qualquer mudança e registrar o comando em [unit-test-instructions](unit-test-instructions.md).

### Step 2 — Textos do comprovante e do extrato: implementar (FR5.5, FR6.1)

- [x] Criar `public/atm-format.js`, sem página e sem rede, com duas funções puras:
  - `receiptLines({ amountCents, fromLabel, toLabel, dateText })`: devolve as linhas do comprovante (Valor em `R$`, Origem, Destino, Data), usando `formatCents` de `money.js`.
  - `statementLine({ transfer, accountId, otherLabel, dateText })`: devolve "Enviada para X: R$ ... em ..." ou "Recebida de X: R$ ... em ...", o mesmo texto do histórico atual.

### Step 3 — Textos do comprovante e do extrato: testes depois da implementação

- [x] Criar `tests/web/atm-format.test.js` (cerca de 5 testes): linhas do comprovante com valor formatado, origem, destino e data; valor no maior inteiro seguro sem perda; linha de extrato "Enviada para"; linha "Recebida de"; transferência em que a conta não é origem nem destino cai em "Recebida de" só se for o destino (caso de borda documentado).
- [x] Rodar o comando de [unit-test-instructions](unit-test-instructions.md).

### Step 4 — Telas do caixa eletrônico: implementar (FR1 a FR7, NFR3 a NFR5)

- [x] `public/index.html`: a página vira uma moldura de caixa eletrônico com um aviso fixo "Simulação acadêmica local — dados fictícios, sem dinheiro real" (FR1.2) e sete telas `<section>`, uma visível por vez (atributo `hidden`):
  - **Início**: título "Caixa eletrônico — simulação acadêmica" e botão "Iniciar" (FR1.1).
  - **Escolha da conta**: a lista atual de contas com nome e saldo, agora com o botão "Usar esta conta" em cada uma; mantém `accounts-status`, `accounts-retry` e `accounts-list` (FR2).
  - **Menu**: nome da conta da sessão e os botões "Consultar saldo", "Fazer transferência", "Ver extrato", "Criar conta fictícia" e "Encerrar sessão" (FR3).
  - **Saldo**: saldo em reais da conta da sessão, com carregando, erro e "Tentar de novo" (FR4).
  - **Transferência**: o formulário atual (`transfer-form`, `from-account`, `to-account`, `amount`, `transfer-submit`, `transfer-message`), com o botão "Revisar"; um painel de revisão com origem, destino e valor e os botões "Confirmar" e "Cancelar"; e um comprovante (FR5).
  - **Extrato**: o histórico atual (`history-account`, `history-status`, `history-retry`, `history-list`) para a conta da sessão (FR6).
  - **Criar conta**: o formulário atual (`create-form`, `holder-name`, `initial-balance`, `create-submit`, `create-message`) e o resultado com nome, saldo e início do id (FR7).
  - Cada tela de operação tem "Voltar ao menu" e "Encerrar sessão" (FR3.2). Todos os 18 ids que `app.js` usa hoje continuam na página. Botões interativos ganham `data-testid`.
- [x] `public/styles.css`: moldura de caixa eletrônico (tela escura com texto claro e contraste alto), fonte de pelo menos 16 px, botões com pelo menos 44 px de altura e largura total no celular, uma coluna e sem rolagem horizontal a partir de 320 px, centralizado no computador, foco visível; erro continua escrito e sublinhado, não só em cor (NFR3, NFR4).
- [x] `public/app.js`:
  - Navegação entre telas: `showScreen(nome)` esconde as outras, mostra uma e leva o foco ao título da tela (NFR3).
  - Sessão só em memória: `sessionAccount` (id e nome); "Usar esta conta" começa a sessão e abre o menu; "Encerrar sessão" limpa a sessão e os formulários e volta ao início.
  - Saldo: recarrega `GET /accounts` (o mesmo `loadAccounts`) e mostra o saldo da conta da sessão (FR4.1).
  - Transferência: ao abrir, a origem vem com a conta da sessão e pode ser trocada (FR5.1). "Revisar" faz as mesmas verificações de hoje (contas escolhidas, `parseReaisToCents` sem `allowZero`, sem chamar a API se inválido) e mostra a revisão. "Cancelar" volta ao formulário com os dados mantidos, sem chamar a API (FR5.3). "Confirmar" faz o envio atual, sem mudar a ordem: `attempts.keyFor`, `POST /transfers` com a chave, `markDefinitive()` em sucesso ou erro da API, `markCommunicationFailure()` em falha de comunicação; o botão fica desativado até a resposta (FR5.4). No sucesso, mostra o comprovante com `receiptLines` e a data `createdAt` da resposta (FR5.5). Em erro, a mensagem aparece em texto e a pessoa pode corrigir ou voltar (FR5.6).
  - Extrato: "Ver extrato" chama o `loadHistory` atual com a conta da sessão; as linhas usam `statementLine` (FR6).
  - Criar conta: o envio atual; no sucesso, mostra nome, saldo e início do id da resposta e o botão "Voltar ao menu", e recarrega as contas (FR7).
  - Os contadores de requisição, as travas `creating` e `transferring` e `accountsReady` continuam; todo texto da API entra só por `textContent` e `new Option` (NFR5).

### Step 5 — Formatação, lint e build

- [x] Rodar `npx prettier --write public/index.html public/styles.css public/app.js public/atm-format.js tests/web/atm-format.test.js`, depois `npm run lint`, `npm run build` e o comando de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Conferir com a aplicação no ar (`npm run dev`) que `GET /`, `GET /app.js` e `GET /atm-format.js` respondem 200; parar a aplicação ao final.

### Step 6 — Documentação

- [x] Escrever `code-summary.md` e `traceability.json` desta etapa, com o roteiro de verificação manual no navegador.

### Step 7 — Revisão visual Star Bank (pedida pela pessoa no Build and Test; FR1.1, FR1.2, NFR3, NFR4, NFR7)

Os Steps 1 a 6 continuam valendo: nenhuma função, tela, id, chamada à API ou regra muda. Só a apresentação muda, em `public/`.

- [x] `public/index.html`:
  - Remover a faixa superior "Simulação acadêmica local — dados fictícios, sem dinheiro real". No rodapé da moldura, só uma etiqueta pequena e discreta: "Demonstração acadêmica" (FR1.2).
  - Cabeçalho do caixa com a marca: logo original em SVG embutido (estrela geométrica de cinco pontas em facetas, desenhada só com polígonos, e o nome "Star Bank"), com `role="img"` e `aria-label="Star Bank"`. Nenhuma imagem, fonte ou arquivo externo (FR1.1, NFR7).
  - Título da tela inicial: "Caixa eletrônico Star Bank", com uma linha curta de apoio e o botão "Iniciar" em destaque (FR1.1).
  - Indicador da etapa atual no cabeçalho: lista ordenada com Início, Conta, Menu, Operação e Comprovante; a etapa atual recebe `aria-current="step"` e um rótulo de texto, não só cor (NFR3, NFR7).
  - Ícones simples em SVG embutido, com `aria-hidden="true"` e `focusable="false"`, ao lado do texto dos botões do menu (saldo, transferência, extrato, criar conta) e dos botões Voltar e Encerrar. O texto do botão continua visível e é o nome acessível.
  - Saldo, revisão e comprovante viram cartões com título, valor em destaque e linhas de detalhe; no menu, o nome da conta da sessão aparece num cartão no topo. Sem controles novos.
  - Mantém as sete telas, os 18 ids antigos, os ids novos de Revisão e Comprovante e os `data-testid`.
- [x] `public/styles.css`:
  - Identidade própria do Star Bank: azul-noite profundo como fundo, painéis em azul mais claro, destaque em âmbar para a estrela e os botões de ação principais, e um tom secundário para ações neutras (Voltar, Cancelar) e um tom de alerta para Encerrar sessão. Contraste de texto de pelo menos 4,5:1 (NFR7, NFR4).
  - Moldura do caixa com borda dupla, cantos arredondados e sombra; tela interna com leve gradiente; painéis e cartões com sombra para dar profundidade; cabeçalho com faixa da marca.
  - Botões grandes (pelo menos 48 px de altura), com ícone e texto, estado de hover, foco visível com contorno duplo e estado desativado claro. Menu em grade de dois botões por linha no computador e um por linha no celular.
  - Rodapé com a etiqueta "Demonstração acadêmica" em texto pequeno e discreto, ainda legível (contraste mínimo de 4,5:1).
  - Layout em uma coluna sem rolagem horizontal a partir de 320 px; o indicador de etapa quebra em linhas ou mostra só a etapa atual por extenso no celular.
- [x] `public/app.js`: `showScreen` passa a atualizar o indicador de etapa (Início para a tela inicial, Conta para a escolha de conta, Menu para o menu, Operação para saldo, transferência, extrato e criar conta, e Comprovante quando o comprovante da transferência aparece), movendo `aria-current="step"`. Nenhuma outra mudança de comportamento; só os globais já permitidos pelo lint.
- [x] Rodar `npx prettier --write public/index.html public/styles.css public/app.js`, `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Com a aplicação no ar (`npm run dev`), conferir que `GET /` traz o título "Caixa eletrônico Star Bank", a logo, a etiqueta "Demonstração acadêmica" e não traz mais a faixa superior; parar a aplicação ao final.
- [x] Atualizar `code-summary.md` e `traceability.json` com a revisão visual.

### Step 8 — Correções de apresentação e três melhorias aprovadas (pedidas pela pessoa no Build and Test; FR1.2, FR5.7 a FR5.9, FR7.2, NFR4, NFR8, NFR9)

Os Steps 1 a 7 continuam valendo. Tudo fica em `public/` (e num teste novo em `tests/web/`); nenhum endpoint, dependência, backend nem regra de negócio muda; `api-client.js`, `money.js`, `transfer-attempt.js` e os testes existentes não mudam. Nenhuma funcionalidade além das listadas aqui.

- [x] Destaque ao clicar nos títulos (NFR9). Causa: `showScreen` leva o foco ao título da tela (`tabindex="-1"`, para leitores de tela anunciarem a troca), e `styles.css` desenha contorno em `[tabindex="-1"]:focus` e `:focus-visible`. Correção em `styles.css`: sem contorno, sombra nem fundo de foco em títulos e textos não interativos (`[tabindex="-1"]`); o foco programático continua. O foco visível em botões, campos e caixas de seleção (`:focus-visible`) não muda.
- [x] Rótulos de conta sem UUID (NFR8): criar `public/account-labels.js` com a função pura `accountLabels(accounts)`, que devolve um `Map` de id para rótulo: o nome do titular, e, quando dois ou mais titulares têm o mesmo nome, "Nome — Conta 1", "Nome — Conta 2" na ordem da lista da API.
- [x] Testes depois da implementação: criar `tests/web/account-labels.test.js` (cerca de 4 testes): nomes únicos ficam só com o nome; nomes repetidos ganham "Conta 1" e "Conta 2" na ordem; nenhum rótulo contém o id; lista vazia devolve mapa vazio. Rodar os comandos de [unit-test-instructions](unit-test-instructions.md).
- [x] `public/app.js` usa `accountLabels` em todos os textos visíveis: lista de escolha de conta, caixas de origem e destino, revisão, comprovante, saldo, menu e extrato. A função `shortId` sai dos textos visíveis; uma conta que não está mais na lista aparece como "Conta não encontrada". O resultado de criar conta mostra titular e saldo, sem "Início do id" (FR7.2). Os UUIDs continuam só nos valores das caixas e nas chamadas à API. Na revisão e no comprovante, cada linha diz o papel da conta ("Origem", "Destino").
- [x] `public/index.html`: tirar da tela inicial a frase "Os valores e as contas não são reais"; fica só "Demonstração acadêmica" no rodapé (FR1.2).
- [x] Valores rápidos (FR5.7): na tela de transferência, três botões "R$ 10", "R$ 50" e "R$ 100" (`type="button"`, `data-testid`) que só escrevem `10,00`, `50,00` ou `100,00` no campo de valor e levam o foco para ele; não enviam nada. Revisar e Confirmar continuam obrigatórios, e o valor passa pelo mesmo `parseReaisToCents`.
- [x] Novo saldo no comprovante (FR5.8): depois do sucesso, o `loadAccounts` que já acontece recarrega as contas; o comprovante ganha a linha "Novo saldo da origem: R$ ..." com o saldo da conta de origem dessa lista. Se a lista não carregar, a linha diz "Novo saldo indisponível no momento". Nenhuma chamada nova à API.
- [x] Botão "Ver extrato" no comprovante (FR5.9): abre a tela de extrato da conta da sessão com o mesmo `loadHistory`; fica desativado enquanto houver envio em andamento, como os outros botões de navegação.
- [x] `public/styles.css`, larguras (NFR4): cartões da tela inicial em uma coluna até 480 px, duas até 1024 px e quatro acima disso, com largura mínima que não deixe "Transferência" quebrar no meio (`overflow-wrap: normal`, `hyphens: manual`, `min-width` nos cartões); menu, ações e valores rápidos empilhados no celular; conteúdo centralizado e com largura máxima equilibrada no computador; botões de pelo menos 48 px; nenhuma rolagem horizontal. Conferir as regras para 320, 375, 768 e 1280 px nas sete telas.
- [x] Rodar `npx prettier --write` nos arquivos alterados e criados, `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Com a aplicação no ar, conferir que `GET /` não tem a frase removida nem UUID no HTML inicial, que os valores rápidos e o botão "Ver extrato" estão na página, e que `GET /account-labels.js` responde 200.
- [x] Atualizar `code-summary.md` e `traceability.json`.

### Step 9 — Ajustes na tela de transferência (pedidos pela pessoa no Build and Test; FR5.6, FR5.7, FR5.10, FR5.11, FR5.12)

Os Steps 1 a 8 continuam valendo. Tudo fica em `public/` (e num teste novo em `tests/web/`); nenhum endpoint, dependência, backend nem regra de negócio muda; `api-client.js`, `money.js`, `transfer-attempt.js` e os testes existentes não mudam. Nenhuma funcionalidade além das listadas aqui.

- [x] Soma dos valores rápidos (FR5.7): criar `public/amount-input.js` com a função pura `addToAmountText(currentText, addText)`. Campo vazio (ou só espaços) conta como zero. O texto atual passa por `parseReaisToCents` de `money.js` com `allowZero: true`, e o valor do botão também; a soma é feita com `BigInt` em centavos inteiros e devolvida como texto em reais no formato que `parseReaisToCents` aceita (`200,00`, `150,00`, `22,50`), sem ponto flutuante. Se o texto atual for inválido ou a soma passar de 9007199254740991 centavos, devolve `{ ok: false, code: "INVALID_AMOUNT" }` e o campo não muda.
- [x] Testes depois da implementação: criar `tests/web/amount-input.test.js` (cerca de 6 testes): R$ 100 duas vezes dá `200,00`; R$ 100 e depois R$ 50 dá `150,00`; valor digitado `12,5` mais R$ 10 dá `22,50`; campo vazio mais R$ 50 dá `50,00`; texto inválido (`abc`, `1.000`) recusa sem mudar; soma acima do limite seguro recusa. Rodar os comandos de [unit-test-instructions](unit-test-instructions.md), incluindo o arquivo novo.
- [x] `public/app.js`, valores rápidos e "Limpar" (FR5.7, FR5.12): os botões `data-quick-amount` passam a chamar `addToAmountText` e escrevem o resultado no campo; numa recusa, o campo fica como estava e aparece a mensagem de valor inválido que "Revisar" já usa. Novo botão "Limpar" (`type="button"`, `data-testid="amount-clear"`) apaga o campo e a mensagem de valor e devolve o foco ao campo. Nenhum dos dois envia nada: Revisar e Confirmar continuam obrigatórios.
- [x] Saldo da origem com botão de olho (FR5.11): em `public/index.html`, abaixo da caixa de origem, um cartão "Saldo disponível" com o valor e um botão de olho (`type="button"`, `aria-controls` apontando para o valor, ícone SVG com `aria-hidden`). Em `public/app.js`, o valor vem da lista `accounts` já carregada por `loadAccounts` (sem chamada nova): atualiza quando a origem muda e quando a lista recarrega. Oculto, mostra `R$ ••••••` e o botão tem `aria-label="Mostrar saldo"` e `aria-pressed="false"`; visível, mostra o valor com `formatCents` e o botão tem `aria-label="Ocultar saldo"` e `aria-pressed="true"`. Volta a ficar oculto a cada vez que a tela de transferência abre. Se a lista não estiver carregada, mostra "Saldo indisponível no momento".
- [x] Popup de saldo insuficiente (FR5.6, FR5.10): em `public/index.html`, um elemento `<dialog>` com `role="alertdialog"`, `aria-labelledby` (título "Não foi possível transferir") e `aria-describedby` (a frase), um ícone de exclamação em SVG com `aria-hidden`, a frase exata "Saldo insuficiente na conta de origem." num parágrafo comum e um botão "Fechar". Em `public/app.js`, quando `POST /transfers` devolve o código `INSUFFICIENT_BALANCE`, a mensagem em texto da tela não aparece; o popup abre com `showModal()` (foco no botão "Fechar", foco preso no popup, Esc fecha) e, ao fechar, o foco volta ao campo de valor e o formulário continua preenchido. Os outros erros da API seguem como hoje (FR5.6). Nada de `alert()`.
- [x] `public/styles.css`: popup no estilo Star Bank (painel azul com borda e sombra, ícone em âmbar dentro de um círculo, fundo escurecido com `::backdrop`), com a frase em texto normal, sem sublinhado nem borda ou linha decorativa; botão "Fechar" de 48 px com foco visível. Cartão de saldo e botão de olho (48 px por 48 px) e "Limpar" na mesma linha dos valores rápidos, empilhando no celular; sem rolagem horizontal de 320 a 1280 px.
- [x] Rodar `npx prettier --write` nos arquivos alterados e criados, `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Com a aplicação no ar, conferir que `GET /` tem o popup com a frase exata, o botão de olho com "Mostrar saldo" e o botão "Limpar", que `GET /amount-input.js` responde 200, que todo id usado por `app.js` existe e que `POST /transfers` acima do saldo responde `INSUFFICIENT_BALANCE` (sem mudar saldos).
- [x] Atualizar `code-summary.md` e `traceability.json`.

### Step 10 — Contas iguais, R$ 20, "Limpar", criar conta sem sessão, saldo em telas estreitas e foco nos popups (pedidos pela pessoa no Build and Test; FR1.1, FR5.1, FR5.7, FR5.10, FR5.12, FR5.13, FR7.3, NFR4)

Os Steps 1 a 9 continuam valendo. Tudo fica em `public/` (e em testes de `tests/web/` criados nesta tarefa); nenhum endpoint, dependência, backend nem regra de negócio muda; `api-client.js`, `money.js`, `transfer-attempt.js` e os testes que existiam antes desta tarefa não mudam. Nenhuma funcionalidade além das listadas aqui.

- [x] Opções de destino sem a origem (FR5.1): criar `public/transfer-accounts.js` com a função pura `destinationAccounts(accounts, fromAccountId)`, que devolve a lista sem a conta de origem (a lista inteira quando não há origem). Em `public/app.js`, a caixa de destino é preenchida com essa lista; quando a origem muda e é igual ao destino escolhido, o destino volta para "Escolha uma conta".
- [x] Testes depois da implementação: criar `tests/web/transfer-accounts.test.js` (cerca de 4 testes): tira a origem e mantém a ordem; sem origem devolve todas; origem que não está na lista devolve todas; lista vazia devolve vazia. Em `tests/web/amount-input.test.js`, um caso novo: R$ 20 e depois R$ 10 dá `30,00`. Rodar os comandos de [unit-test-instructions](unit-test-instructions.md), incluindo o arquivo novo.
- [x] Popup de contas iguais (FR5.13): o popup de FR5.10 passa a servir aos dois erros. Quando `POST /transfers` devolve `SAME_ACCOUNT`, o texto do popup é a frase exata "A conta de origem e a de destino devem ser diferentes."; para `INSUFFICIENT_BALANCE`, continua "Saldo insuficiente na conta de origem.". O título "Não foi possível transferir", o ícone de exclamação, o botão "Fechar" e o estilo são os mesmos; a mensagem em texto da tela não aparece para esses dois códigos.
- [x] Foco dentro do popup (FR5.10): em `public/app.js`, um tratador de `keydown` no `<dialog>` aberto faz Tab no último elemento focável voltar ao primeiro e Shift+Tab no primeiro ir ao último (com só o botão "Fechar", o foco fica nele), para o foco não sair para a página nem para a barra do navegador. Ao fechar (botão ou Esc), o foco volta ao campo de valor, e origem, destino e valor continuam preenchidos.
- [x] Valor rápido R$ 20 (FR5.7): em `public/index.html`, o botão "R$ 20" (`data-quick-amount="20,00"`, `data-testid`) entre R$ 10 e R$ 50, com a mesma soma por `addToAmountText`.
- [x] "Limpar" abaixo dos valores rápidos (FR5.12): em `public/index.html`, o botão "Limpar" sai da linha dos valores rápidos e fica numa linha própria logo abaixo; em `public/styles.css`, centralizado, com 48 px de altura. Os quatro valores rápidos ficam em 4 colunas a partir de 481 px e em 2 colunas no celular.
- [x] Criar conta sem sessão (FR1.1, FR7.3): em `public/index.html`, um botão "Criar conta" na tela inicial, abaixo de "Iniciar" (botão secundário), e na tela "Criar conta" um botão "Voltar ao início" que só aparece sem sessão. Em `public/app.js`, a tela "Criar conta" abre sem sessão; sem sessão, "Voltar ao menu" e "Encerrar sessão" ficam ocultos e "Voltar ao início" aparece. Ao criar sem sessão: a interface vai para a escolha de conta, recarrega a lista com `loadAccounts` (a conta nova aparece) e mostra no topo, num aviso `role="status"`, "Conta criada: <nome>, saldo <valor>". Com sessão, o fluxo atual (FR7.2) não muda. O indicador de etapa mostra "Operação" na tela de criar conta.
- [x] Cartão de saldo em telas estreitas (NFR4): em `public/styles.css`, o cartão "Saldo disponível" vira uma grade de duas colunas (rótulo e valor à esquerda, botão de olho à direita, centralizado na vertical); o valor não quebra no meio nem é cortado (`white-space: nowrap` com `min-width: 0` e quebra de linha só no rótulo); o botão fica com 48 por 48 px e não encolhe (`flex-shrink: 0`). Até 360 px, o valor desce para a linha de baixo, ainda alinhado ao rótulo, e o botão continua à direita.
- [x] Rodar `npx prettier --write` nos arquivos alterados e criados, `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Com a aplicação no ar, conferir: `GET /` tem os botões R$ 10, R$ 20, R$ 50 e R$ 100, o "Limpar" fora da linha dos valores rápidos, o botão "Criar conta" na tela inicial e o "Voltar ao início"; `GET /transfer-accounts.js` responde 200; todo id usado por `app.js` existe; `POST /transfers` com origem igual ao destino responde `SAME_ACCOUNT` sem mudar saldos; `POST /accounts` sem sessão cria a conta e ela aparece em `GET /accounts`. Conferir nas regras de `styles.css` as larguras de 320, 375, 768 e 1280 px para a tela de transferência, o cartão de saldo e o popup.
- [x] Atualizar `code-summary.md` e `traceability.json`.

#### Ajustes finais do Step 10 (pedidos pela pessoa no Build and Test; NFR4, NFR7)

Todo o resto do Step 10 e dos Steps 1 a 9 continua como está, conferido pela pessoa no navegador. `app.js` não muda: o botão de olho mantém o id, o `aria-controls`, os rótulos "Mostrar saldo" e "Ocultar saldo", o `aria-pressed` e o comportamento.

- [x] Cartão "Saldo disponível" em telas estreitas (NFR4). Causa: em 320 px, a moldura, a tela, o formulário e o cartão somam cerca de 160 px de margens internas, e a coluna do rótulo fica com cerca de 100 px ao lado do botão de olho; o rótulo em maiúsculas não cabe, e o `overflow-wrap: anywhere` da tela o quebra no meio das palavras. Correção:
  - `public/index.html`: o rótulo, o valor e o botão de olho passam a ser filhos diretos do cartão (sai a `div` que juntava rótulo e valor), sem mudar ids nem atributos.
  - `public/styles.css`: o cartão vira uma grade com duas áreas na linha de cima, o rótulo à esquerda e o botão de olho à direita, alinhados ao centro, e o valor na linha de baixo, ocupando a largura toda. O rótulo fica numa linha só (`white-space: nowrap`, `overflow-wrap: normal`). O valor também não quebra no meio dos números (`overflow-wrap: normal`; só pode passar para a linha seguinte no espaço depois de "R$"). O botão continua com 48 por 48 px e não encolhe.
  - Até 400 px, as margens internas da moldura, da tela, do formulário e do cartão diminuem um pouco, para sobrar largura ao conteúdo. Acima de 400 px, o cartão continua como está hoje.
- [x] Favicon Star Bank (NFR7): criar `public/favicon.svg`, um SVG próprio com a estrela geométrica de cinco pontas em facetas da logo (os mesmos polígonos, em `#ffd166` e `#f59e0b`) sobre um quadrado arredondado azul-noite (`#14275a`), sem texto, sem imagem nem arquivo externo. Em `public/index.html`, `<link rel="icon" href="favicon.svg" type="image/svg+xml" />` no `<head>`.
- [x] Rodar `npx prettier --write public/index.html public/styles.css` (o Prettier não formata SVG), `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Com a aplicação no ar, conferir: `GET /favicon.svg` responde 200 com tipo `image/svg+xml`; `GET /` tem o `<link rel="icon">`; o cartão de saldo tem o rótulo, o valor e o botão como filhos diretos, com os ids e atributos de antes; todo id usado por `app.js` existe; as regras de 400 px e do rótulo sem quebra estão em `styles.css`. Calcular, com as margens das regras, a largura que sobra para o rótulo e para o valor em 320 e 375 px.
- [x] Atualizar `code-summary.md` e `traceability.json`.

### Step 11 — Escolha de conta sem saldos e todos os erros em popups (pedidos pela pessoa no Build and Test; FR2.1, FR2.3, FR5.6, FR5.10, FR8.1 a FR8.5)

Os Steps 1 a 10 continuam valendo, já conferidos pela pessoa. Tudo fica em `public/` (e num teste novo em `tests/web/`); nenhum endpoint, dependência, backend nem regra de negócio muda; `api-client.js`, `money.js`, `transfer-attempt.js` e os testes que existiam antes desta tarefa não mudam. A lista dos 16 cenários, com a mensagem atual, a mensagem no popup e o foco ao fechar, está em FR8.5 de [requirements](../../inception/requirements-analysis/requirements.md).

- [x] Escolha de conta sem saldos (FR2.1): em `public/app.js`, `renderAccountsList` mostra só o rótulo de `accountLabels` em cada item (sai `: R$ ...`). O botão "Usar esta conta" e o `data-testid` continuam. O saldo continua em "Consultar saldo" e no cartão "Saldo disponível" da transferência, com o botão de olho.
- [x] Mapa de erros (FR8.1, FR8.2, FR8.5): criar `public/error-dialogs.js` com a função pura `errorDialogFor(scenario, detail)`, que devolve `{ title, message, focus }` para cada cenário de E1 a E16: o título do contexto, a mensagem (fixa, ou o texto da API quando a tabela diz "o texto da API") e a chave do campo que recebe o foco ao fechar (`from`, `to`, `amount`, `confirm`, `holder`, `balance`, `retry-accounts`, `retry-balance`, `retry-history`, `menu-balance`). A mensagem de valor inválido é "Informe o valor em reais com até duas casas depois da vírgula, por exemplo 123,45.", sem `INVALID_AMOUNT`; para `VALIDATION_ERROR` em criar conta, "Informe o nome do titular, com até 100 caracteres."; para `ACCOUNT_NOT_FOUND`, o foco é `to` quando o texto da API fala da conta de destino e `from` nos outros casos. Sem página nem rede.
- [x] Testes depois da implementação: criar `tests/web/error-dialogs.test.js` (cerca de 8 testes): E1 com origem vazia dá foco `from` e com só o destino vazio dá `to`; E2 e E10 dão a mensagem nova, sem `INVALID_AMOUNT`, com foco `amount` e `balance`; E4 dá a frase exata com foco `amount`; E5 dá a frase exata com foco `to`; E6 de destino dá `to`; E9 dá foco `confirm`; E11 dá a mensagem do nome com foco `holder`; E8 e E12 repassam o texto da API. Rodar os comandos de [unit-test-instructions](unit-test-instructions.md), incluindo o arquivo novo.
- [x] Popup único para todos os erros (FR8.1, FR8.3): em `public/app.js`, uma função `showErrorDialog({ title, message, focus })` que reutiliza o `<dialog>` atual (os ids `insufficient-dialog`, `insufficient-title`, `insufficient-text` e `insufficient-close` continuam, para não quebrar nada), troca o título e a mensagem por `textContent`, abre com `showModal()` (ou só troca o texto, se já estiver aberto) e guarda o campo que recebe o foco. O tratador de Tab e Shift+Tab continua. Ao fechar (botão, Enter, Espaço ou Esc), o foco vai ao campo guardado, e nenhum campo, caixa de seleção ou valor é limpo. Em E9, a tela continua na revisão (o "Confirmar" seguinte reutiliza a mesma `Idempotency-Key`); nos outros erros da transferência, a tela volta ao formulário preenchido, como hoje.
- [x] Ligar os cenários (FR2.3, FR5.6, FR8.4): em `public/app.js`, os pontos que hoje chamam `showMessage(..., true)` ou escrevem erro na linha de status passam a chamar `showErrorDialog(errorDialogFor(...))`: Revisar (E1, E2), valores rápidos (E3), Confirmar (E4 a E9; em E6 a lista de contas recarrega como hoje), Criar (E10 a E13), carregar contas com a escolha de conta ou "Consultar saldo" aberta (E14, mantendo "Tentar de novo" visível), carregar extrato (E15, mantendo "Tentar de novo") e "Consultar saldo" sem a conta da sessão (E16). A linha de status desses casos fica vazia, para o erro não aparecer duas vezes. Recarregar as contas em segundo plano com outra tela aberta não abre popup. Sucessos e avisos de FR8.4 continuam na tela como estão.
- [x] `public/index.html` e `public/styles.css`: o título do popup passa a ser preenchido pelo código (o texto inicial "Não foi possível transferir" pode ficar no HTML); nenhuma mudança visual no popup além do texto. Se o estilo de erro escrito e sublinhado (`.message.error` ou equivalente) deixar de ser usado, ele pode sair do CSS.
- [x] Rodar `npx prettier --write` nos arquivos alterados e criados, `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Com a aplicação no ar, conferir: `GET /error-dialogs.js` responde 200; todo id usado por `app.js` existe; `app.js` não tem mais `showMessage(..., true)` nem a string `INVALID_AMOUNT:`; a escolha de conta não monta texto com `formatCents`; e, pela API, os erros de E4, E5, E6, E7 e E11 voltam com os códigos esperados sem mudar saldos nem criar contas.
- [x] Atualizar `code-summary.md` e `traceability.json`.

## Rastreabilidade dos passos

| Step | Requisitos |
|---|---|
| 1 | NFR6 |
| 2, 3 | FR5.5, FR6.1 |
| 4 | FR1.1, FR1.2, FR2.1 a FR2.3, FR3.1, FR3.2, FR4.1, FR5.1 a FR5.6, FR6.1, FR6.2, FR7.1, FR7.2, NFR1 a NFR5 |
| 5 | NFR1, NFR6 |
| 7 | FR1.1, FR1.2, NFR3, NFR4, NFR7 |
| 8 | FR1.2, FR5.7, FR5.8, FR5.9, FR7.2, NFR4, NFR8, NFR9 |
| 9 | FR5.6, FR5.7, FR5.10, FR5.11, FR5.12 |
| 10 | FR1.1, FR5.1, FR5.7, FR5.10, FR5.12, FR5.13, FR7.3, NFR4; ajustes finais: NFR4, NFR7 |
| 11 | FR2.1, FR2.3, FR5.6, FR5.10, FR8.1, FR8.2, FR8.3, FR8.4, FR8.5 |

## Verificação manual

Com `npm run dev`, abrir `http://127.0.0.1:3000/` no navegador e fazer, só com o teclado: Iniciar, escolher Ana, consultar o saldo, transferir `25,00` para Bruno, cancelar uma vez na revisão, confirmar, ver o comprovante, ver o extrato, criar uma conta fictícia, encerrar a sessão. Repetir com a janela estreita (celular) e com o servidor parado para ver o erro e o "Tentar de novo".

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: o desenvolvedor escolheu test-after \"pela simplicidade\" na entrevista (Q1, opção A). Não há código nem testes anteriores no repositório que indiquem outra metodologia.\n- **Ordering**: Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.\n- Testes são unitários, simples e opcionais, e servem de exemplo das regras de negócio. Testes de integração HTTP ficam fora do escopo inicial.\n- Não há cobertura mínima. Testes e cobertura são desejáveis, mas não condicionam a conclusão da entrega.\n- Não há CI nem GitHub Actions. Rodar testes localmente é opcional.\n- Nenhuma ferramenta de testes é obrigatória. Jest é apenas uma sugestão, a ser decidida na etapa de arquitetura ou em Construction.\n- Os arquivos de teste, quando existirem, ficam ao lado do código (por exemplo, `transfer-service.test.ts`).\n- Os dados de teste são fixtures fixas, em JSON simples e determinístico.\n- A validação principal é manual, com Postman ou curl."
    },
    {
      "layer": "project",
      "text": "- ALWAYS seguir nos planos de código a prática de testes aprovada: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI (learned 2026-12-05)"
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:b7d5d6bef76b0241e65c7db323c7c4080d9a42027312996e7bc3282f36c42ed1",
  "contract_sha256": "sha256:2d0a61796c6d8b42d556a2b0ce9a71dedafbdbd309ef4cca9df79ac9a9b92cb4"
}
```
