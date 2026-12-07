# Documentação da API

Contrato completo em `docs/openapi.yaml`. Mesma origem da UI, sem CORS e sem autenticação. Corpo JSON com `Content-Type: application/json`, limite de 100 kB.

| Método e caminho | Uso | Sucesso |
|---|---|---|
| GET /accounts | lista contas (`items`) | 200 |
| POST /accounts | cria conta: `holderName`, `initialBalanceCents` | 201 |
| GET /accounts/:id | uma conta | 200 |
| GET /accounts/:id/transfers | histórico da conta (`items`) | 200 |
| GET /transfers | todas as transferências (`items`) | 200 |
| POST /transfers | `fromAccountId`, `toAccountId`, `amountCents` e cabeçalho `Idempotency-Key` (1 a 255 caracteres) | 201 |
| GET /transfers/:id | uma transferência | 200 |

Objetos: Account `{id, holderName, balanceCents, createdAt}`; Transfer `{id, fromAccountId, toAccountId, amountCents, createdAt}`. Campos desconhecidos ou de tipo errado dão `VALIDATION_ERROR`.

Erros: corpo `{ error, code }`. Códigos e status: INVALID_JSON, VALIDATION_ERROR, IDEMPOTENCY_KEY_REQUIRED, INVALID_ID, INVALID_AMOUNT (400); ACCOUNT_NOT_FOUND, TRANSFER_NOT_FOUND, NOT_FOUND (404); IDEMPOTENCY_KEY_CONFLICT (409); SAME_ACCOUNT, INSUFFICIENT_BALANCE, BALANCE_LIMIT_EXCEEDED (422); INTERNAL_ERROR (500).

Idempotência: repetir a mesma chave com os mesmos dados devolve a transferência original; com dados diferentes, 409.

Como a UI chama cada rota: [architecture.md](architecture.md) (Interaction Diagrams).
