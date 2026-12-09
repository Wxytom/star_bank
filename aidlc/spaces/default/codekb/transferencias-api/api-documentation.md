# Documentação da API
Contrato completo em `docs/openapi.yaml` (OpenAPI 3.0.3, 7 operações, versão 1.0.0) e resumo no README. Mesma origem da UI, sem CORS e sem autenticação. Corpo JSON com `Content-Type: application/json`, limite de 100 kB.

Nota de cobertura: as tabelas abaixo vêm de uma varredura anterior (`src/` e `docs/` não foram reanalisados nesta). O `public/app.js` atual já usa `POST /accounts/:id/close`, o campo `status` da conta (`"closed"`) e o código `ACCOUNT_CLOSED` (cenário E21), `BALANCE_NOT_ZERO` (E17) e `ACCOUNT_ALREADY_CLOSED` (E18), que a lista abaixo não registra. Confirmar no backend antes de depender deste resumo.

| Método e caminho | Uso | Sucesso |
|---|---|---|
| GET /accounts | lista contas (`items`), todas, sem filtro | 200 |
| POST /accounts | cria conta: `holderName`, `initialBalanceCents` | 201 |
| GET /accounts/:id | uma conta | 200 |
| GET /accounts/:id/transfers | histórico da conta (`items`) | 200 |
| GET /transfers | todas as transferências (`items`) | 200 |
| POST /transfers | `fromAccountId`, `toAccountId`, `amountCents` e cabeçalho `Idempotency-Key` (1 a 255 caracteres) | 201 |
| GET /transfers/:id | uma transferência | 200 |
| POST /accounts/:id/close | encerra a conta (chamado por `app.js`; não está na tabela anterior) | não verificado |

Objetos: Account `{id, holderName, balanceCents, createdAt}` mais `status` quando encerrada (a UI lê `account.status === "closed"`); Transfer `{id, fromAccountId, toAccountId, amountCents, createdAt}`. A UI aceita campos a mais (`isAccount` e `isTransfer` só checam `id`, `holderName`, `balanceCents` inteiro seguro, e os campos de transferência). Campos desconhecidos ou de tipo errado dão `VALIDATION_ERROR`.

Erros: corpo `{ error, code }`. Códigos e status (`src/errors/domain-error.ts`, varredura anterior): INVALID_JSON, VALIDATION_ERROR, IDEMPOTENCY_KEY_REQUIRED, INVALID_ID, INVALID_AMOUNT (400); ACCOUNT_NOT_FOUND, TRANSFER_NOT_FOUND, NOT_FOUND (404); IDEMPOTENCY_KEY_CONFLICT (409); SAME_ACCOUNT, INSUFFICIENT_BALANCE, BALANCE_LIMIT_EXCEEDED (422); INTERNAL_ERROR (500). A mesma lista aparece no enum `Error.code` do OpenAPI e na tabela de erros do README.

Ordem das verificações de `POST /transfers` (o primeiro erro vence):
1. corpo JSON válido (`INVALID_JSON`); 2. campos obrigatórios, tipos certos e sem extras (`VALIDATION_ERROR`); 3. `Idempotency-Key` presente (`IDEMPOTENCY_KEY_REQUIRED`) e de 1 a 255 caracteres (`VALIDATION_ERROR`); 4. chave já usada: mesmos dados devolvem a original, outros dados dão `IDEMPOTENCY_KEY_CONFLICT`; 5. ids são UUID (`INVALID_ID`, origem e depois destino), origem existe, destino existe (`ACCOUNT_NOT_FOUND`), origem diferente do destino (`SAME_ACCOUNT`), valor inteiro seguro maior que zero (`INVALID_AMOUNT`), saldo suficiente (`INSUFFICIENT_BALANCE`), limite do destino (`BALANCE_LIMIT_EXCEEDED`); 6. débito e crédito atômicos. Recusa não registra a chave.

Ordem de `POST /accounts`: JSON válido, campos e tipos, nome (1 a 100 caracteres depois de `trim`, `VALIDATION_ERROR`), saldo inicial inteiro de 0 a 9007199254740991 (`INVALID_AMOUNT`).

`GET /accounts/:id` e `GET /accounts/:id/transfers`: `INVALID_ID` (400) se não for UUID, `ACCOUNT_NOT_FOUND` (404) se a conta não existir.

Idempotência: repetir a mesma chave com os mesmos dados devolve a transferência original (201, mesmo corpo); com dados diferentes, 409.

Rotas fora da API e sem arquivo estático dão 404 `NOT_FOUND`, inclusive id com codificação percentual inválida (`isClientHttpError` em `src/app.ts` converte erros 4xx da biblioteca em `NOT_FOUND`).

## Superfície estática (visto nesta varredura)
- `GET /` devolve `public/index.html` (índice padrão do `express.static`); `GET /styles.css`, `/app.js`, `/<módulo>.js` e `/favicon.svg` saem da mesma pasta. Os roteadores da API são registrados antes, então um arquivo estático com o mesmo caminho de uma rota da API perderia para a rota.
- Sem CSP, sem `helmet` e sem cabeçalhos próprios; o Content-Type vem do `express.static` pela extensão do arquivo.
- O cliente da UI (`api-client.js`, que não deve mudar) aceita só caminhos que começam com uma barra e não com duas, usa tempo limite de 10 s e devolve `success`, `api-error` ou `communication-failure`.

README: seção "Endpoints" (tabela de 7 rotas e tabela de erros), "Exemplos de curl" (8 passos mais A a D de idempotência, em Bash e PowerShell), "Contas de exemplo". Como a UI chama cada rota: [architecture.md](architecture.md) (Interaction Diagrams).
