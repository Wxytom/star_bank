# Resumo da Geração de Código — Caixa eletrônico simulado

## Arquivos

| Arquivo | Ação | O que faz |
|---|---|---|
| `public/index.html` | alterado | moldura de caixa eletrônico, aviso fixo "simulação acadêmica local, dados fictícios, sem dinheiro real" e sete telas (início, escolha da conta, menu, saldo, transferência com revisão e comprovante, extrato, criar conta), uma visível por vez; os 18 ids antigos continuam; `data-testid` nos botões |
| `public/styles.css` | alterado | tela escura com contraste alto, fonte a partir de 16 px, botões com 44 px ou mais, uma coluna no celular e centralizado no computador, foco visível; erro escrito e sublinhado |
| `public/app.js` | alterado | navegação (`showScreen`), sessão só em memória, saldo da conta da sessão, transferência com Revisar, Confirmar e Cancelar e comprovante, extrato da conta da sessão, criação de conta com o resultado; trava os botões de navegação durante um envio |
| `public/atm-format.js` | criado | `receiptLines` (comprovante) e `statementLine` (linha do extrato), funções puras |
| `tests/web/atm-format.test.js` | criado | 5 testes unitários opcionais com `node:test` |

Não mudaram: `public/api-client.js`, `public/money.js`, `public/transfer-attempt.js`, `src/`, `docs/`, `README.md`, `package.json`, `eslint.config.js` e os testes existentes.

## Decisões de implementação

- A ordem do envio da transferência é a mesma de antes: `attempts.keyFor`, `POST /transfers` com a `Idempotency-Key`, `markDefinitive()` em sucesso ou erro da API, `markCommunicationFailure()` em falha de comunicação. "Revisar" só valida e mostra os dados; "Cancelar" não chama a API e mantém os dados. Depois de uma falha de comunicação, "Confirmar" com os mesmos dados reutiliza a chave.
- O saldo reaproveita `loadAccounts` (`GET /accounts`) e mostra carregando, erro e "Tentar de novo".
- O comprovante usa o `createdAt` da resposta da API, no fuso do navegador.
- O botão "Ver histórico" de cada conta virou "Usar esta conta" na tela de escolha; o extrato é o da conta da sessão (decisão Q2 dos requisitos).
- Os botões "Voltar ao menu" e "Encerrar sessão" ficam desativados enquanto uma transferência ou criação está em andamento, para não deixar uma requisição pendente sem tela.

## Resultados (executados)

- `node --test "tests/web/*.test.js"` antes das mudanças: 13 testes, 13 passaram.
- `node --test tests/web/atm-format.test.js`: 5 testes, 5 passaram.
- `node --test "tests/web/*.test.js"` no fim: 18 testes, 18 passaram, 0 falharam.
- `npx prettier --write` nos cinco arquivos: `index.html` e `app.js` reformatados.
- `npm run lint`: sem erros. `npm run build`: sem erros.
- Com `npm run dev`: `GET /`, `/app.js`, `/atm-format.js`, `/styles.css` e `/accounts` responderam 200; servidor parado depois.

## Testes escritos e não executados

- Nenhum. A interface não foi aberta num navegador: não há teste de navegador, e a verificação da tela é manual.

## Como verificar manualmente

Com `npm run dev`, abrir `http://127.0.0.1:3000/` no Chrome, no Firefox ou no Edge e, só com o teclado (Tab, Enter): Iniciar; escolher Ana Souza; Consultar saldo (R$ 1.000,00); Fazer transferência para Bruno Lima com `25,00`; Revisar e Cancelar (os dados continuam); Revisar e Confirmar; conferir o comprovante (valor, origem, destino, data); Ver extrato ("Enviada para Bruno Lima"); Criar conta fictícia; Encerrar sessão. Repetir com a janela estreita (celular) e com o servidor parado para ver o erro e o "Tentar de novo".

## Desvios do plano

- Nenhum.

## Revisão visual Star Bank (Step 7, pedida pela pessoa no Build and Test)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/index.html` | reescrito | sem a faixa superior; cabeçalho com a logo Star Bank (SVG embutido, estrela de cinco pontas em 10 facetas e o nome em `<text>`, `role="img"`, `aria-label="Star Bank"`); indicador de etapa (Início, Conta, Menu, Operação, Comprovante, `aria-current="step"` e o marcador de texto "atual"); ícones SVG com `aria-hidden` nos botões; saldo, revisão, comprovante e conta da sessão em cartões; rodapé com "Demonstração acadêmica"; título "Caixa eletrônico Star Bank" |
| `public/styles.css` | reescrito | identidade azul-noite, âmbar e menta; moldura com borda dupla e sombra; tela com gradiente; cartões com sombra; botões de 48 px ou mais; menu em duas colunas no computador e uma no celular; foco com contorno branco e anel azul |
| `public/app.js` | alterado | só o indicador de etapa (`stepItems`, `STEP_BY_SCREEN`, `setStep`, chamadas em `showScreen` e `showTransferView`) |

Não mudaram: `api-client.js`, `money.js`, `transfer-attempt.js`, `atm-format.js`, os testes, o backend, as dependências e o lint.

### Contraste (fórmula WCAG, calculado pelo desenvolvedor)

Texto principal 13,35:1 a 15,7:1; texto de apoio 7,78:1 a 9,2:1; botão principal 10,64:1; botão secundário 8,24:1; Encerrar sessão 11,9:1; etapa atual 11,53:1; etiqueta do rodapé 8,77:1. Todos acima de 4,5:1. Nenhuma cor de marca de Itaú, Bradesco ou Nubank é a identidade principal; nenhum nome dessas instituições aparece na página.

### Resultados (executados)

- `npx prettier --write` nos três arquivos: já formatados.
- `npm run build` e `npm run lint`: sem erros.
- `node --test tests/web/money.test.js tests/web/transfer-attempt.test.js`: 13 de 13. `node --test tests/web/atm-format.test.js`: 5 de 5.
- Com `npm run dev`, um script descartável (apagado depois) fez 57 verificações em `GET /`: título, logo, etiqueta do rodapé, faixa removida, `aria-current`, nenhum recurso externo, nenhum campo de senha, todos os ids que `app.js` usa e os arquivos servidos. Todas passaram. Servidor parado depois.

### Não verificado

- A aparência não foi vista num navegador: quebra do cabeçalho a 320 px, ausência de rolagem horizontal, foco visível e o tom do botão Encerrar sessão ficam para a conferência da pessoa.

### Observação sobre o plano

- As caixas dos Steps 1 a 6 voltaram desmarcadas na nova tentativa da etapa; foram marcadas de novo pelo conductor, porque esse trabalho já estava construído e continua no código. O aviso fixo do Step 4 foi substituído pelo Step 7.

## Correções e melhorias (Step 8, pedidas pela pessoa no Build and Test)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/account-labels.js` | criado | `accountLabels(accounts)`, função pura que devolve um `Map` do id para o rótulo: o nome do titular, ou "Nome — Conta N" quando o nome se repete, na ordem da API |
| `tests/web/account-labels.test.js` | criado | 4 testes unitários com `node:test` |
| `public/index.html` | alterado | frase "Os valores e as contas não são reais" removida da tela inicial; botões de valor rápido R$ 10, R$ 50 e R$ 100 (`data-quick-amount` com `10,00`, `50,00`, `100,00`); botão "Ver extrato" no comprovante (`data-nav="history"`) |
| `public/styles.css` | alterado | sem contorno nem fundo em `[tabindex="-1"]:focus` e `:focus-visible` (títulos); cartões do início sem quebra letra a letra (`overflow-wrap: normal`, `word-break: normal`); faixas 481 px, 40rem e 1025 px; botões com 48 px ou mais |
| `public/app.js` | alterado | rótulos de `accountLabels` em todas as telas no lugar do id; valores rápidos só preenchem o campo; `appendNewBalance` acrescenta ao comprovante o novo saldo da conta de origem, da lista já recarregada; "Ver extrato" chama `openHistory()`; `data-testid` da escolha de conta passou a `use-account-<posição>` |

### Causa do destaque nos títulos

`showScreen` põe o foco no título da tela (`tabindex="-1"`) para o leitor de tela anunciar a troca, e o CSS desenhava um contorno em `[tabindex="-1"]:focus`. O tratamento visual foi retirado; o foco por código continua, e o foco dos botões e campos com o teclado segue visível.

### Resultados (executados)

- `npx prettier --write` nos arquivos alterados; `npm run lint` e `npm run build`: sem erros.
- `node --test` nos 4 arquivos de `tests/web`: 22 de 22.
- No servidor já em execução na porta 3000, um script descartável (apagado depois) confirmou: `GET /` 200, sem a frase removida, sem padrão de UUID no HTML inicial, os três valores rápidos e "Ver extrato" presentes, `GET /account-labels.js` 200 e os 37 ids que `app.js` usa presentes no HTML. 9 de 9.

### Não verificado

- As telas não foram vistas num navegador em 320, 375, 768 e 1280 px: a ausência de rolagem horizontal, a altura real dos botões e o foco visível ficam para a conferência da pessoa no computador e no celular.

## Ajustes na tela de transferência (Step 9, pedidos pela pessoa no Build and Test)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/amount-input.js` | criado | `addToAmountText(currentText, addText)`, função pura: converte os dois textos com `parseReaisToCents` (`allowZero: true`), soma em centavos com `BigInt` e devolve `{ ok: true, text }` (por exemplo `200,00`, sem separador de milhar) ou `{ ok: false, code: "INVALID_AMOUNT" }`; campo vazio conta como zero; soma acima de 9007199254740991 centavos é recusada |
| `tests/web/amount-input.test.js` | criado | 6 testes unitários com `node:test` |
| `public/index.html` | alterado | cartão "Saldo disponível" abaixo da origem, com o botão de olho (`aria-label="Mostrar saldo"`, `aria-pressed="false"`, ícone `i-eye` no sprite SVG); botão "Limpar" (`data-testid="amount-clear"`) na linha dos valores rápidos; `<dialog id="insufficient-dialog">` com `role="alertdialog"`, título "Não foi possível transferir", ícone de exclamação, a frase "Saldo insuficiente na conta de origem." num parágrafo comum e o botão "Fechar" |
| `public/styles.css` | alterado | popup Star Bank (painel azul, borda, sombra, ícone âmbar em círculo, `::backdrop` escurecido), título do popup sem a linha âmbar dos `h2` e frase sem sublinhado nem borda; cartão de saldo e botão de olho de 48 px; linha dos valores rápidos com 4 colunas a partir de 481 px, empilhada no celular |
| `public/app.js` | alterado | valores rápidos somam com `addToAmountText` (recusa: campo igual e mensagem de valor inválido); "Limpar" apaga o campo e a mensagem e devolve o foco; saldo da origem da lista `accounts` já carregada, atualizado ao trocar a origem e ao recarregar a lista, oculto a cada abertura da tela; `INSUFFICIENT_BALANCE` abre o popup com `showModal()` no lugar da mensagem em texto (`markDefinitive()` continua); ao fechar (botão ou Esc), volta ao formulário preenchido com o foco no campo de valor |

Não mudaram: `api-client.js`, `money.js`, `transfer-attempt.js`, `atm-format.js`, `account-labels.js`, `src/`, `docs/`, `package.json`, `eslint.config.js` e os testes existentes. Nenhum `alert()`.

### Resultados (executados)

- `npx prettier --write` nos 5 arquivos de código: já formatados. `npm run lint` e `npm run build`: sem erros.
- `node --test` nos 5 arquivos de `tests/web`: 28 de 28 (22 anteriores e 6 novos).
- No servidor já em execução na porta 3000, um script descartável (apagado depois) confirmou 12 de 12: o `<dialog>` com `role="alertdialog"`, a frase exata e o botão "Fechar"; o botão de olho com "Mostrar saldo" e `aria-pressed="false"`; o botão "Limpar"; `GET /amount-input.js` 200; nenhum `alert()` em `app.js`; os 42 ids que `app.js` usa existem no HTML; `POST /transfers` de Carla Dias com 1 centavo acima do saldo respondeu 422 `INSUFFICIENT_BALANCE`, e nenhum saldo mudou.

### Não verificado

- O popup, o botão de olho, a soma dos valores rápidos e o "Limpar" não foram usados num navegador real: abertura e fechamento do popup pelo teclado, foco preso, aparência e larguras ficam para a conferência da pessoa.

## Contas iguais, R$ 20, "Limpar", criar conta sem sessão, saldo em telas estreitas e foco nos popups (Step 10)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/transfer-accounts.js` | criado | `destinationAccounts(accounts, fromAccountId)`, função pura que devolve a lista sem a conta de origem (a lista inteira sem origem ou com origem fora da lista) |
| `tests/web/transfer-accounts.test.js` | criado | 4 testes unitários com `node:test` |
| `tests/web/amount-input.test.js` | alterado | 1 caso novo: R$ 20 e depois R$ 10 dá `30,00` |
| `public/index.html` | alterado | botão "R$ 20" entre R$ 10 e R$ 50; "Limpar" numa linha própria abaixo dos valores rápidos; botão "Criar conta" (`start-create`) na tela inicial; "Voltar ao início" (`create-home`) na tela de criar conta; aviso `accounts-notice` com `role="status"` no topo da escolha de conta; ids `create-menu-back` e `create-end-button` nos botões de navegação de criar conta |
| `public/styles.css` | alterado | "Limpar" centralizado com 48 px; valores rápidos em 4 colunas a partir de 481 px e 2 no celular; cartão "Saldo disponível" em grade de duas colunas com o botão de olho de 48 por 48 px que não encolhe; valor sem quebra no meio; até 360 px o corpo da fonte do valor diminui |
| `public/app.js` | alterado | destino preenchido com `destinationAccounts`; trocar a origem para a conta do destino limpa o destino; o popup troca a frase por código (`INSUFFICIENT_BALANCE`, `SAME_ACCOUNT`), sem mensagem em texto para esses dois; `keydown` no popup prende Tab e Shift+Tab; ao fechar, foco no campo de valor com origem, destino e valor mantidos; "Criar conta" sem sessão mostra só "Voltar ao início" e, depois de criar, vai para a escolha de conta com a lista recarregada e o aviso "Conta criada: nome, saldo valor"; com sessão, o fluxo de antes |

Não mudaram: `api-client.js`, `money.js`, `transfer-attempt.js`, `src/`, `docs/`, `package.json`, `eslint.config.js` e os testes que existiam antes desta tarefa. Nenhum `alert()`.

### Resultados (executados)

- `npx prettier --write` nos 6 arquivos: já formatados. `npm run lint` e `npm run build`: sem erros.
- `node --test` nos 6 arquivos de `tests/web`: 33 de 33.
- No servidor já em execução na porta 3000, um script descartável (apagado depois) fez 22 verificações; 21 passaram. A que falhou era um erro do próprio script (procurava `key === "Tab"`, e o código usa `event.key !== "Tab"` com retorno antecipado); a leitura do código confirma o tratamento de Tab e Shift+Tab. Conferido: os quatro valores rápidos na ordem 10, 20, 50, 100; "Limpar" fora e abaixo da linha deles; "Criar conta" na tela inicial; "Voltar ao início"; aviso `role="status"`; as duas frases exatas; `destinationAccounts` em uso; nenhum `alert()`; `GET /transfer-accounts.js` 200; os 48 ids que `app.js` usa existem no HTML; regras de 481 px e 360 px, botão de olho de 48 px sem encolher e cartão de saldo em grade; `POST /transfers` com origem igual ao destino respondeu 422 `SAME_ACCOUNT` sem mudar saldos; `POST /accounts` criou "Conta Sem Sessão" (201), que aparece em `GET /accounts` (6 contas).

### Não verificado

- Nada disso foi usado num navegador real: o destino sem a origem, o foco preso nos popups, a criação sem sessão até a escolha de conta e o cartão de saldo em 320 e 375 px ficam para a conferência da pessoa.
- Efeito colateral: o script criou no servidor da porta 3000 a conta fictícia "Conta Sem Sessão" (saldo zero); ela some ao reiniciar a aplicação.

## Ajustes finais do Step 10 (pedidos pela pessoa no Build and Test)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/index.html` | alterado | no cartão "Saldo disponível", sai a `div` que juntava rótulo e valor: rótulo, `#source-balance-value` e `#source-balance-toggle` viram filhos diretos, com os mesmos ids, classes e atributos (`aria-controls`, `aria-label`, `aria-pressed`); `<link rel="icon" href="favicon.svg" type="image/svg+xml" />` no `<head>` |
| `public/styles.css` | alterado | cartão em grade com áreas `"label eye" / "value value"`; rótulo `white-space: nowrap`; valor sem quebra no meio dos números (só no espaço depois de "R$"); olho 48 por 48 px alinhado à direita; até 400 px, paddings horizontais menores em `.atm`, `.atm-screen`, `.card` e no cartão, e áreas `"label label" / "value eye"`; até 360 px, valor em 1,2rem; sai a regra `.source-balance > div` |
| `public/favicon.svg` | criado | quadrado arredondado `#14275a` com os 10 polígonos da estrela da logo em `#ffd166` e `#f59e0b`; sem texto nem referência externa |

`app.js` não mudou: o alternador "Mostrar saldo" / "Ocultar saldo" funciona como antes.

### Desvio do plano

O plano previa, também até 400 px, o rótulo e o olho na mesma linha. Calculando com as regras, em 320 px a área útil do cartão é de 173 px (contando o `padding` de 1rem do `body`, que o plano não considerou), e ao lado do olho sobrariam cerca de 113 px, menos que os cerca de 150 px de "SALDO DISPONÍVEL" em maiúsculas. Por isso, só até 400 px, o rótulo ocupa a linha toda e o valor e o olho dividem a linha de baixo. Acima de 400 px vale o que o plano descreve.

### Larguras calculadas a partir das regras

- 320 px: rótulo com 173 px (cabe numa linha); valor com 117 px ao lado do olho. "R$ 950,00" cabe numa linha; valores com milhar, como "R$ 1.000,00", podem passar o número para a linha de baixo depois de "R$", sem cortar.
- 375 px: rótulo com 228 px; valor com 172 px ao lado do olho.

### Resultados (executados)

- `npx prettier --write` e `--check` em `index.html` e `styles.css`: no estilo. `npm run lint` e `npm run build`: sem erros. `node --test` nos 6 arquivos de `tests/web`: 33 de 33.
- No servidor da porta 3000, um script descartável (apagado depois) confirmou 9 de 9: `GET /favicon.svg` 200 `image/svg+xml`; favicon com 10 polígonos, sem texto nem referência externa; `<link rel="icon">` no `<head>`; cartão sem `div` interna, com rótulo, valor e olho como filhos diretos e os mesmos ids e atributos; os 48 ids que `app.js` usa existem; rótulo com `nowrap`; regra de 400 px com `"label label" "value eye"`; olho de 48 por 48 px.

### Não verificado

- O cartão em 320 e 375 px e o favicon não foram vistos num navegador real; ficam para a conferência da pessoa.

## Escolha de conta sem saldos e todos os erros em popups (Step 11)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/error-dialogs.js` | criado | `errorDialogFor(scenario, detail)`, função pura que devolve `{ title, message, focus }` para E1 a E16 (FR8.5); concentra as mensagens de erro, incluindo a nova de valor inválido sem `INVALID_AMOUNT` e a do nome do titular; cenário desconhecido dá um erro genérico |
| `tests/web/error-dialogs.test.js` | criado | 9 testes unitários com `node:test` |
| `public/app.js` | alterado | `renderAccountsList` mostra só o rótulo; `showErrorDialog` reutiliza o `<dialog>` atual (mesmos ids), troca título e texto e guarda o foco; o `close` devolve o foco ao campo do cenário e só volta ao formulário para E4 a E8; E9 fica na revisão; os 16 cenários ligados; sem `showMessage(..., true)` e sem `INVALID_AMOUNT:` |
| `public/styles.css` | alterado | sai a regra de erro escrito e sublinhado (`.message.error`), sem uso |

`public/index.html` não mudou. Não mudaram: `api-client.js`, `money.js`, `transfer-attempt.js`, `amount-input.js`, `account-labels.js`, `transfer-accounts.js`, `atm-format.js`, `src/`, `docs/`, `package.json`, `eslint.config.js` e os testes que já existiam.

### Ligação dos cenários

| Cenário | Onde, em `app.js` | Foco ao fechar |
|---|---|---|
| E1, E2 | envio do formulário de transferência (Revisar) | origem ou destino; campo de valor |
| E3 | clique num valor rápido recusado | campo de valor |
| E4 a E8 | "Confirmar", pelo código da API (outro código vira E8); ao fechar, volta ao formulário preenchido; em E6 a lista recarrega | E4, E7, E8: valor; E5: destino; E6: destino ou origem, pelo texto da API |
| E9 | "Confirmar", falha de comunicação; a tela fica na revisão | "Confirmar" |
| E10 a E13 | envio de "Criar conta" | saldo inicial (E10); nome (E11 a E13) |
| E14 | `loadAccounts`, em erro, só com a escolha de conta ou o saldo à vista | "Tentar de novo" da tela |
| E15 | `loadHistory`, em erro, com o extrato à vista | "Tentar de novo" do extrato |
| E16 | `loadAccounts`, com o saldo à vista e a conta da sessão fora da lista | "Voltar ao menu" do saldo |

### Escolhas além do plano

- Título de E16: "Não foi possível carregar o saldo" (FR8.1 não nomeava esse contexto).
- "Tentar de novo" do extrato aparece em qualquer falha (antes, só na de comunicação), como FR8.5 pede.
- O foco no botão "Criar" ao fim do envio só acontece se o popup não estiver aberto.

### Resultados (executados)

- `npx prettier --write`, `npm run lint` e `npm run build`: sem erros.
- `node --test` nos 7 arquivos de `tests/web`: 42 de 42 (33 anteriores e 9 novos).
- No servidor da porta 3000, um script descartável (apagado depois) confirmou 19 de 19: `GET /error-dialogs.js` 200; os 49 ids que `app.js` usa existem; sem `showMessage(..., true)`; sem `INVALID_AMOUNT:`; as mensagens novas; escolha de conta sem `formatCents`; sem `alert()`, com `showModal()` e Tab preso; E9 sem volta ao formulário; os 16 cenários no mapa e os diretos ligados; sucessos e avisos mantidos; regressão (favicon, Star Bank, olho, "Limpar", R$ 20, criar conta sem sessão); pela API, E4 `INSUFFICIENT_BALANCE`, E5 `SAME_ACCOUNT`, E6 `ACCOUNT_NOT_FOUND` com "A conta de destino não foi encontrada.", E11 `VALIDATION_ERROR`, sem mudar saldos nem criar contas.
- E7 (`BALANCE_LIMIT_EXCEEDED`) não pôde ser provocado pela API com os dados fictícios: a API confere o saldo de origem antes do limite do destino, e um valor enorme cai em `INSUFFICIENT_BALANCE`. O mapeamento de E7 fica coberto só pelo código e pelo teste unitário.

### Não verificado

- Os popups dos 16 cenários, o foco ao fechar e a escolha de conta sem saldos não foram usados num navegador real; ficam para a conferência da pessoa.
