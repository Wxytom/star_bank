# Resumo da Geração de Código — Encerrar conta

## Arquivos

| Arquivo | Ação | O que faz |
|---|---|---|
| `src/models/account.ts` | alterado | `Account` ganha `status: AccountStatus` (`active` ou `closed`) e `closedAt: string \| null` |
| `src/models/seed-accounts.ts` | alterado | as 3 contas de exemplo começam `active`, `closedAt: null` |
| `src/errors/domain-error.ts` | alterado | códigos `BALANCE_NOT_ZERO` (422), `ACCOUNT_ALREADY_CLOSED` (409), `ACCOUNT_CLOSED` (422) |
| `src/services/account-service.ts` | alterado | helper `markClosed`; `addAccount` aceita `status` e `closedAt` opcionais (padrão `active` e `null`) |
| `src/services/account-creation-service.ts` | alterado | conta criada começa `active`, `closedAt: null` |
| `src/services/account-closing-service.ts` | criado | `closeAccount(id)`, síncrono: `INVALID_ID`, `ACCOUNT_NOT_FOUND`, `ACCOUNT_ALREADY_CLOSED`, `BALANCE_NOT_ZERO`, depois marca e devolve a conta |
| `src/controllers/account-closing-controller.ts` | criado | handler de `POST /accounts/:id/close`, responde 200 |
| `src/routes/account-routes.ts` | alterado | registra a rota nova |
| `src/services/transfer-service.ts` | alterado | recusa `ACCOUNT_CLOSED` com origem ou destino encerrado, depois das buscas e antes de `SAME_ACCOUNT` |
| `src/services/account-closing-service.test.ts` | criado | 4 testes |
| `src/services/transfer-service.test.ts` | alterado | 1 teste novo no fim (e o `import` de `closeAccount`); os existentes não mudaram |
| `docs/openapi.yaml` | alterado | `Account` com `status` e `closedAt`; `POST /accounts/{id}/close` com 200, 400, 404, 409, 422; 422 `ACCOUNT_CLOSED` em `POST /transfers`; enum `Error.code` |
| `README.md` | alterado | só a parte da API: rota nova com `curl`, campos, regra do saldo zero, conta já encerrada, três linhas na tabela de erros, passo 9 do roteiro de curl |
| `public/account-status.js` | criado | `isClosed`, `activeAccounts`, `displayLabel` |
| `public/index.html` | alterado | botão "Encerrar conta" na tela inicial e no menu; tela `screen-close`; `<dialog id="close-confirm-dialog">` |
| `public/app.js` | alterado | rótulos com " (encerrada)"; caixas de transferência só com ativas; etiqueta "Encerrada" na escolha de conta; fluxo de encerramento com confirmação; sessão só de consulta para conta encerrada; erros novos no popup |
| `public/error-dialogs.js` | alterado | cenários E17 a E21 |
| `public/styles.css` | alterado | etiqueta "Encerrada", tela nova e confirmação no estilo atual |
| `tests/web/account-status.test.js` | criado | 4 testes |
| `tests/web/close-dialogs.test.js` | criado | 2 testes |

Não mudaram: `package.json`, `eslint.config.js`, `public/api-client.js`, `public/money.js`, `public/transfer-attempt.js`, `public/favicon.svg` e os testes que já existiam (salvo o teste novo no fim de `transfer-service.test.ts`, previsto no plano).

## Decisões de implementação

- `addAccount` aceita `status` e `closedAt` opcionais: sem isso, o `tsc` falhava nos testes existentes que montam contas sem esses campos, e o plano não permitia editá-los. `Account` continua com os dois campos obrigatórios.
- No roteiro de curl do README, o sucesso usa uma conta nova com saldo zero, para não encerrar Carla Dias e quebrar o roteiro de idempotência que vem depois.
- Encerrar sem escolher conta abre o popup "Escolha a conta que será encerrada." (E19, foco na caixa de contas). Esc na confirmação só fecha, sem enviar.

## Resultados (executados)

- `npx prettier --write` nos arquivos alterados e criados; `npm run lint` e `npm run build`: sem erros.
- Backend (5 arquivos): 27 de 27 (22 anteriores e 5 novos).
- Interface (8 arquivos): 46 de 46 (42 anteriores e 4 novos); `tests/web/close-dialogs.test.js`: 2 de 2.
- O servidor que estava na porta 3000 tinha parado; a aplicação foi iniciada com `npm run dev` (fica no ar para a conferência). Um script descartável (apagado depois) fez 17 verificações pela API, todas passaram: contas com `status` e `closedAt`; a tela e o popup novos na página; encerrar Ana (com saldo) dá 422 `BALANCE_NOT_ZERO`; uma conta nova com saldo zerado encerra com 200 e `closedAt`; de novo dá 409 `ACCOUNT_ALREADY_CLOSED`, com o `closedAt` original e a conta ainda listada; transferência para e de conta encerrada dá 422 `ACCOUNT_CLOSED` com "destino" e "origem"; o reenvio idempotente antigo devolve a original; o extrato da conta encerrada lista as 2 transferências antigas; conta inexistente dá 404; id inválido dá 400; Ana e Bruno com os saldos de antes.
- Efeito no servidor local: criou a conta fictícia "Conta Para Encerrar", agora encerrada, com duas transferências de R$ 1,00 (ida e volta com Ana). Some ao reiniciar a aplicação.

## Testes escritos e não executados

- Nenhum. Não há testes de navegador: a tela de encerramento, a confirmação, o foco e as etiquetas são conferência manual.

## Observações

- `prettier --check README.md` continua avisando por causa do texto solto em UTF-16 no fim do arquivo, que já existia e foi mantido com os bytes originais.
- O contraste da etiqueta "Encerrada" não foi medido.

## Desvios do plano

- Nenhum além das decisões acima.

## Correções pedidas no Build and Test (Step 11)

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| `public/account-status.js` | alterado | `sessionMenu(account)`: conta ativa tem `balance`, `transfer`, `history`, `create`, `close`, `end`; conta encerrada só `balance`, `history`, `end`. `closeScreenState(accounts)`: `{ empty }` conforme haja conta ativa |
| `public/app.js` | alterado | o menu usa `sessionMenu`, então com conta encerrada também some "Criar conta fictícia" (FR6.2); a tela de encerramento usa `closeScreenState`: sem contas ativas, caixa vazia e desativada, "Encerrar" desativado e a mensagem de estado vazio, sem popup; a mensagem some quando a lista recarrega com conta ativa (FR5.6) |
| `public/index.html` | alterado | `<p id="close-empty" role="status" hidden>Não há contas ativas para encerrar.</p>`; nenhum id existente mudou |
| `tests/web/account-status.test.js` | alterado | 4 testes novos (2 de `sessionMenu`, 2 de `closeScreenState`) |

### Decisões

- O estado vazio tem um elemento próprio, para não apagar a mensagem "Conta encerrada: <nome>." quando a conta encerrada era a última ativa.
- O botão "Encerrar sessão" do menu fica sempre visível (não tem id e está em todas as opções).
- Backend, API, OpenAPI e README não mudaram.

### Resultados (executados)

- `npx prettier --write`, `npm run lint` e `npm run build`: sem erros.
- Backend: 27 de 27. Interface: 50 de 50 (46 anteriores e 4 novos). `tests/web/close-dialogs.test.js`: 2 de 2.
- Na aplicação local, um script descartável (apagado depois) confirmou 6 de 6: o estado vazio com `role="status"` e o texto exato na página; `app.js` usa `sessionMenu` e `closeScreenState`; o arquivo servido tem as funções; os 65 ids que `app.js` usa existem; `sessionMenu` de conta encerrada devolve só `balance`, `history` e `end`; `closeScreenState` com só encerradas dá vazio.

### Não verificado

- O menu e o estado vazio não foram vistos num navegador real.
