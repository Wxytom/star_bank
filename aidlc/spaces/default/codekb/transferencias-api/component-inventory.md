# Inventário de componentes

## public/index.html
Página única em pt-BR com três seções (Contas e Criar conta, Transferência, Histórico). Carrega `styles.css` e `app.js` (module). Define os ids que `app.js` busca no carregamento.

## public/app.js
Orquestra a UI: carrega contas e histórico, cria conta, transfere. Guarda estado de módulo (`accounts`, `accountsReady`, contadores de requisição contra respostas fora de ordem, `creating`, `transferring`). Valida o formato das respostas (`isAccount`, `isTransfer`). Depende de api-client.js, money.js e transfer-attempt.js.

## public/api-client.js
`request(method, path, {body, idempotencyKey})` devolve `success`, `api-error` ou `communication-failure`; tempo limite de 10 s; aceita só caminhos que começam com uma barra.

## public/money.js
`parseReaisToCents(texto, {allowZero})` e `formatCents(centavos)`, com BigInt, sem ponto flutuante.

## public/transfer-attempt.js
`createTransferAttempts()` com `keyFor`, `markDefinitive`, `markCommunicationFailure`; decide se a `Idempotency-Key` é nova ou reutilizada.

## public/styles.css
Estilo simples de página (cabeçalho, seções com borda, foco visível, `.message.error`).

## routes
`core-routes`, `account-routes`, `history-routes` registram as sete rotas ([api-documentation.md](api-documentation.md)).

## controllers
`account-controller`, `account-creation-controller`, `history-controller`, `transfer-controller`: validam entrada e chamam os services.

## services
`account-service` (Map de contas, débito e crédito), `account-creation-service`, `transfer-service` (idempotência e transferência atômica), `history-service`, `logger`, `uuid`.

## models, errors, http, config
`models/*` (tipos e contas de exemplo), `errors/domain-error.ts`, `http/shared.ts` (`validateFields`, `parseIdParam`, `jsonBody`, `toHttpError`), `config/port.ts`.

## app e server
`src/app.ts` monta rotas, estáticos e tratamento de erros; `src/server.ts` escuta em `127.0.0.1`.
