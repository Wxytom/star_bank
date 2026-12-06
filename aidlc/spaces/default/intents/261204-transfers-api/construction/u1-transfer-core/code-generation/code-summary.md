# Resumo da Geração de Código — U1 `u1-transfer-core`

## Arquivos criados ou alterados

Configuração: `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.vscode/settings.json`, `.gitignore` (duas linhas novas: `node_modules/` e `dist/`, fora do bloco do AI-DLC), `public/.gitkeep`.

Código (`src/`):

- `errors/domain-error.ts`: `ErrorCode` (13 códigos), tabela código para status HTTP e `DomainError`.
- `models/`: `account.ts`, `transfer.ts` (com o registro interno `StoredTransfer` e `insertionOrder`), `idempotency-record.ts`, `seed-accounts.ts`.
- `services/`: `uuid.ts`, `account-service.ts`, `transfer-service.ts`, `logger.ts`.
- `http/shared.ts`: `validateFields`, `parseIdParam`, `toHttpError`, `jsonBody` e reexportação de `Router`, `Request`, `Response`, `RequestHandler`, `DomainError` e `ErrorCode`.
- `controllers/account-controller.ts`, `controllers/transfer-controller.ts`, `routes/core-routes.ts`.
- `app.ts` (`createApp`), `server.ts`, `config/port.ts`.

Outros: `scripts/concurrency-check.ts` (100 envios simultâneos, apoio manual).

Testes opcionais: `src/services/account-service.test.ts` (4 testes) e `src/services/transfer-service.test.ts` (6 testes).

## Decisões de implementação

- `transfer()` é uma função síncrona sem `await`, que faz os passos 4 a 6 de FR2.9. Reenvio com os mesmos dados devolve o mesmo objeto da transferência original, e o controlador responde 201.
- Os IDs do corpo são validados só no serviço (passo 5), depois da consulta da chave, e guardados em minúsculas. `parseIdParam` devolve o UUID do caminho em minúsculas.
- O limite do destino usa `BigInt`. Os saldos são `number` inteiros e só são gravados depois de todas as verificações.
- `jsonBody()`, o leitor compartilhado de `u1-http-shared`, exige `Content-Type: application/json` e limite de 100 kB. Ele lê o corpo como texto (`express.text`) e faz o `JSON.parse` por conta própria, porque o leitor JSON do Express 5 entrega um corpo vazio como `{}`. Assim, um corpo vazio ou só com espaços, JSON inválido, corpo acima de 100 kB e qualquer outro erro de leitura viram 400 `INVALID_JSON`. JSON válido que não é objeto (`123`, `null`, `[]`) passa e cai em `VALIDATION_ERROR`. No U1 fica só na rota `POST /transfers`; o U2 usa o mesmo leitor em `POST /accounts` e herda esse comportamento.
- O tratamento central de erros escreve a linha de recusa de `POST /transfers` (lista fechada de campos, textos de até 100 caracteres, sem a chave) e nunca mostra stack trace na resposta. Erros 4xx de bibliotecas (caminho estático mal formado) viram `NOT_FOUND`.
- `server.ts` escuta só em `127.0.0.1`; `PORT` inválida ou porta em uso termina com `console.error` e código 1. Nenhum cabeçalho CORS.
- Acréscimo ao plano, sem mudar contratos: `resetAccountStore()` e `resetTransferStore()` recarregam o estado inicial; os testes os usam para que cada teste comece limpo.

## Resumo dos testes (resultados reais)

- `npm install` com `express` e, em desenvolvimento, `typescript`, `tsx`, `@types/node`, `@types/express`, `eslint`, `@eslint/js`, `typescript-eslint`, `prettier`: 0 vulnerabilidades. O npm avisou que o script de instalação do `esbuild` não foi aprovado; `tsx` funcionou mesmo assim.
- `node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts` (rodado depois do Step 5 só com contas: 4 testes passaram; depois do Step 7 e de novo no fim): 10 testes, 10 passaram, 0 falharam.
- `npm run build`: sem erros.
- `npm run lint`: sem erros (depois do ajuste de `ignores` descrito abaixo).
- Verificação em processo, com a aplicação compilada numa porta temporária (script descartável, removido): contas, `INVALID_ID`, 404, `INVALID_JSON` (sem `Content-Type`, JSON inválido e corpo acima de 100 kB), `VALIDATION_ERROR` (corpo `123`), `IDEMPOTENCY_KEY_REQUIRED`, 201, reenvio idêntico (201 com o mesmo corpo), 409 e listagens deram o esperado. `PORT=abc` terminou com código 1.
- `npx prettier --write` rodou só nos arquivos do código, não no repositório inteiro.

## Testes escritos e não executados

- Nenhum. O roteiro curl do skeleton e `npm run check:concurrency` não foram rodados: são a validação manual da pessoa no checkpoint.

## Correção depois da revisão: corpo vazio

A revisão do código encontrou que um `POST /transfers` com `Content-Type: application/json` e corpo vazio respondia `VALIDATION_ERROR`, e não `INVALID_JSON` como o contrato pede. A pessoa pediu a correção no leitor compartilhado, sem testes de integração HTTP. Mudou só `src/http/shared.ts` (`jsonBody()`, descrito acima). Resultados depois da correção:

- `npm run build && npm run lint && node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts` (o comando de verificação aprovado, rodado pelo `cmd`): build e lint sem erros; 10 testes, 10 passaram, 0 falharam.
- Conferência manual com `curl.exe` contra `node dist/server.js` em `127.0.0.1:3917`, servidor encerrado depois:
  - `POST /transfers` com `Content-Type: application/json`, `Content-Length: 0` e `Idempotency-Key`: `400` com `{"error":"O corpo da requisição precisa ser JSON válido, enviado com Content-Type application/json.","code":"INVALID_JSON"}`.
  - Transferência válida de 2500 centavos: `201` com a transferência.
  - Corpo `123`: `VALIDATION_ERROR`.

## Desvios do plano

1. `eslint.config.js` também ignora `.kiro/` e `aidlc/`, além de `dist/` e `node_modules/`. Sem isso, `npm run lint` analisava os arquivos do framework AI-DLC e dava 235 erros que não são do código da aplicação.
2. `resetAccountStore()` e `resetTransferStore()` foram acrescentados aos serviços, para dar a cada teste seu próprio estado (exigido por unit-test-instructions).
3. `traceability.json` não pôde ser criado pelo agente desenvolvedor, porque o comando foi negado pelas permissões dele. Foi criado e verificado depois, fora do agente: 90 itens, sem lacunas.

## Sources

- [code-generation-plan](code-generation-plan.md) e [unit-test-instructions](unit-test-instructions.md)
- [functional-spec](../functional-design/functional-spec.md), [rules](../functional-design/rules.md), [entities](../functional-design/entities.md)
- [security-design](../nfr-design/security-design.md), [observability-design](../nfr-design/observability-design.md), [reliability-design](../nfr-design/reliability-design.md), [scalability-design](../nfr-design/scalability-design.md), [performance-design](../nfr-design/performance-design.md), [logical-components](../nfr-design/logical-components.md)
- [contract-summary](../../../inception/contract-design/contract-summary.md)

## Assumptions & Open Questions

None.
