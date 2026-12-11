# Contratos: cadastro, login, sessão e transferência (Star Bank)

Este trabalho tem uma única Unit, a aplicação Express que serve a API e a interface na mesma origem, sem Units Generation. Os contratos formalizados aqui são dois:
- a API HTTP consumida pela interface em `public/`;
- a mesma API vista por chamadores diretos (curl, Postman), que a regra de autorização precisa considerar.

Fonte: `inception/requirements-analysis/requirements.md`, aprovado com 50 identificadores. Os requisitos citados aqui usam esses IDs.

## Tabela de contratos

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | API Star Bank (`src/`) | Interface do caixa (`public/`, mesma origem) | REST/HTTP síncrono, JSON, cookie de sessão | API Star Bank |
| C2 | API Star Bank (`src/`) | External: chamadas diretas (curl, Postman, scripts como `scripts/concurrency-check.ts`) | REST/HTTP síncrono, JSON, cookie de sessão | API Star Bank |

C1 e C2 são o mesmo contrato, especificado uma vez abaixo. C2 aparece separado para lembrar que toda regra de autorização vale para quem chama a API sem a interface (FR4.5, FR6.1, NFR3).

## Mapa das rotas

| Rota | Sessão | Corpo | Sucesso | Requisitos |
|---|---|---|---|---|
| `POST /accounts` | não | JSON | 201 conta criada, sem sessão | FR2.1 a FR2.8 |
| `POST /session` | não | JSON | 200 conta da sessão, `Set-Cookie` | FR3.1 a FR3.4, FR4.1, FR4.6 |
| `DELETE /session` | sim | sem corpo | 204, cookie apagado | FR4.3 |
| `GET /me` | sim | sem corpo | 200 conta da sessão | FR7.1 |
| `GET /me/transfers` | sim | sem corpo | 200 extrato da conta da sessão | FR7.2 |
| `GET /me/transfers/{transferId}` | sim | sem corpo | 200 transferência de que a conta faz parte | FR7.2, FR7.4 |
| `POST /me/close` | sim | sem corpo | 200 conta encerrada | FR7.3 |
| `GET /destination-accounts/{accountNumber}` | sim | sem corpo | 200 titular e agência do destino ativo | FR6.2, FR6.3 |
| `POST /transfers` | sim | JSON | 201 transferência | FR6.1, FR6.4 a FR6.7 |

**Rotas removidas (FR7.4):**
- `GET /accounts`
- `GET /accounts/{id}`
- `GET /accounts/{id}/transfers`
- `POST /accounts/{id}/close`
- `GET /transfers`
- `GET /transfers/{id}`

Todas passam a responder 404 `NOT_FOUND` ("Rota não encontrada."), como qualquer caminho desconhecido. `POST /accounts` continua, com corpo novo. As ids internas de conta (UUID) não aparecem em nenhuma resposta (A12).

## Decisões

### D1. Ordem das verificações (fecha o ponto R-09 dos requisitos)

Em toda rota, o servidor verifica nesta ordem e para na primeira recusa:

1. A rota e o método existem. Senão: 404 `NOT_FOUND`.
2. **Nas rotas protegidas, a sessão** (cookie `sb_session` válido, não expirado, da sessão atual da conta, FR4.2, FR4.4, FR4.6). Senão: 401 `UNAUTHENTICATED`, com o cookie apagado na resposta. O corpo não é lido.
3. **Nas rotas com corpo JSON, o tipo e a leitura do corpo** (NFR7): `Content-Type: application/json` e um JSON que se leia. Senão: 400 `INVALID_JSON`.
4. Os campos do corpo: exatamente os listados, com o tipo certo (`validateFields` atual). Senão: 400 `VALIDATION_ERROR`, que nomeia o campo. Um campo de origem (`fromAccountId`, `fromAccountNumber`) cai aqui como campo não aceito (FR6.1).
5. As regras de negócio da rota, na ordem indicada em cada uma.

Por que a sessão vem antes do corpo:
- quem não tem sessão não recebe nenhuma informação sobre o formato esperado;
- o servidor não gasta trabalho lendo um corpo que será recusado;
- a resposta de uma chamada sem sessão é sempre a mesma.

A alternativa rejeitada, ler o corpo antes, devolveria 400 a chamadores sem sessão e misturaria as duas recusas.

Consequência para a verificação de NFR7: nas rotas protegidas com corpo (hoje só `POST /transfers`), o teste usa uma sessão válida para chegar ao passo 3. Nas rotas públicas com corpo (`POST /accounts`, `POST /session`), o teste não usa cookie.

Rotas sem corpo (`DELETE /session`, `GET /me`, `GET /me/transfers`, `GET /me/transfers/{transferId}`, `POST /me/close`, `GET /destination-accounts/{accountNumber}`): não exigem `Content-Type` e ignoram um corpo enviado, como o encerramento faz hoje (NFR7).

### D2. Sessão e cookie

- **Cookie:** `sb_session=<identificador>; HttpOnly; SameSite=Strict; Path=/`.
  - Não tem `Max-Age` nem `Expires`, então é um cookie de sessão do navegador.
  - A expiração vale no servidor: 15 minutos sem uso e 8 horas no total (FR4.4).
  - Não tem `Secure`, porque o acesso é por `http://127.0.0.1` (A4).
- **Identificador:** 32 bytes aleatórios do gerador criptográfico, em base64url, com 43 caracteres (NFR2).
- **Cada login com sucesso** faz, nesta ordem e antes de devolver a resposta (FR4.6):
  1. Se o pedido trouxe um cookie `sb_session` de uma sessão válida, apaga essa sessão no servidor. Isso vale para qualquer conta, inclusive outra, por exemplo quando a pessoa estava na conta A e entra na conta B.
  2. Apaga a sessão anterior da conta que está entrando, se houver.
  3. Cria a sessão nova, com identificador novo, e envia o `Set-Cookie`.

  Num login que falha (400 ou 401), nada disso acontece: a sessão do cookie enviado, se houver, continua como estava.
  - Verificações:
    - teste unitário: com a sessão de A no cookie, entrar em B. A sessão de A passa a dar 401 e a de B funciona;
    - teste unitário: entrar duas vezes em B. O primeiro identificador de B passa a dar 401;
    - teste unitário: com a sessão de A no cookie, um login de B com senha errada mantém a sessão de A válida.
- **Uso que renova:** toda requisição que passa pela verificação de sessão (passo 2 de D1) renova os 15 minutos sem uso, sem passar das 8 horas desde o login. Vale também quando a requisição termina depois em erro de corpo, de campos ou de negócio (400, 404, 409 ou 422). Uma requisição recusada no passo 2 (401) não renova nada, porque não há sessão válida.
  - Verificações com relógio simulado:
    - **Sucesso:** um `GET /me` aos 10 minutos renova, então a sessão ainda vale aos 24 minutos e expira aos 25 minutos, contados do último uso.
    - **Erro de negócio:** uma busca de destino aos 10 minutos que termina em 404 `DESTINATION_UNAVAILABLE`, ou uma transferência que termina em 422 `INSUFFICIENT_BALANCE`, renova da mesma forma. A sessão ainda vale aos 24 minutos.
    - **Teto:** usos a cada 10 minutos não passam das 8 horas desde o login.
- **Sem cache (`Cache-Control: no-store`):** a resposta do login (`POST /session`, em sucesso e em falha) e todas as respostas das rotas autenticadas levam esse cabeçalho, inclusive as de erro e as 401. As rotas autenticadas são `DELETE /session`, `/me`, `/me/transfers`, `/me/transfers/{transferId}`, `/me/close`, `/destination-accounts/{accountNumber}` e `POST /transfers`. Assim o navegador não guarda nem reapresenta saldo, extrato ou dados da conta depois de sair.
  - Verificação: inspecionar com curl o cabeçalho de uma resposta de sucesso e de uma de erro em cada uma dessas rotas e no login.
- **Cookie apagado:** `sb_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`. Vai em `DELETE /session` e em toda resposta 401 `UNAUTHENTICATED`.

### D3. Login com resposta única (FR3.3, NFR4)

| Caso | Hash verificado | Resposta |
|---|---|---|
| Corpo estrutural inválido: não é objeto, falta campo, tipo não é texto, campo a mais | nenhum | 400 `VALIDATION_ERROR` (erro de uso da API, não de credencial) |
| `accountNumber` fora de 8 dígitos ou `password` fora de 14 alfanuméricos | Argon2id contra um hash simulado | 401 `INVALID_CREDENTIALS` |
| Número inexistente | Argon2id contra um hash simulado | 401 `INVALID_CREDENTIALS` |
| Senha incorreta | Argon2id contra o hash real | 401 `INVALID_CREDENTIALS` |

Nos três casos de 401, o status, o código e o corpo são idênticos: `{ "error": "Número da conta ou senha inválidos.", "code": "INVALID_CREDENTIALS" }`. O hash simulado usa os mesmos parâmetros do hash real. NFR Design define como ele é gerado.

### D4. Busca do destino por caminho, sem corpo

`GET /destination-accounts/{accountNumber}`. A busca é só leitura, então usa GET sem corpo.

| Caso | Resposta |
|---|---|
| A conta da sessão está encerrada | 422 `ACCOUNT_CLOSED`: "A conta da sessão está encerrada. Ela só consulta saldo e extrato." |
| O número não tem 8 dígitos | 400 `INVALID_ACCOUNT_NUMBER`: "Informe o número da conta com 8 dígitos." |
| O número é o da própria sessão | 422 `SAME_ACCOUNT`: "A conta de destino deve ser diferente da origem." |
| O número é inexistente ou de conta encerrada | 404 `DESTINATION_UNAVAILABLE`: "Conta de destino indisponível.", com corpo idêntico nos dois casos (FR6.3) |
| O destino está ativo | 200 `{ holderName, agency, accountNumber }` |

O número na URL não é segredo: ele é escolhido pela pessoa e aparece no comprovante. A descoberta por tentativa é o risco aceito RA1.

### D5. Transferência sem campo de origem

- **Corpo:** `{ "toAccountNumber": "<8 dígitos>", "amountCents": <inteiro> }`. A origem vem só da sessão (FR4.5, FR6.1).
- **Cabeçalho:** `Idempotency-Key`, obrigatório, de 1 a 255 caracteres, como hoje.
- **Ordem do passo 5 de D1:**
  1. Cabeçalho ausente: 400 `IDEMPOTENCY_KEY_REQUIRED`. Tamanho inválido: 400 `VALIDATION_ERROR`.
  2. Chave já usada **por esta conta de origem** (A8):
     - mesmos `toAccountNumber` e `amountCents`: devolve a transferência original, 201, sem nova validação e sem mudar saldos (comportamento aprovado);
     - dados diferentes: 409 `IDEMPOTENCY_KEY_CONFLICT`.
  3. Origem encerrada: 422 `ACCOUNT_CLOSED`.
  4. Número fora de 8 dígitos: 400 `INVALID_ACCOUNT_NUMBER`.
  5. Destino inexistente ou encerrado: 404 `DESTINATION_UNAVAILABLE`, com corpo idêntico ao da busca.
  6. Destino igual à origem: 422 `SAME_ACCOUNT`.
  7. Valor fora de 1 a 9007199254740991: 400 `INVALID_AMOUNT`.
  8. Saldo insuficiente: 422 `INSUFFICIENT_BALANCE`.
  9. Destino passaria do limite: 422 `BALANCE_LIMIT_EXCEEDED`.
  10. Débito e crédito na mesma função síncrona, sem `await`, como hoje (FR6.5, memória do projeto).

  Os passos 3 a 9 rodam de novo no momento da confirmação. A busca de D4 não reserva nada.

- **Chave por conta:** a mesma chave usada por outra conta é uma chave nova para essa conta. Não devolve nem revela a transferência alheia.
- **Log de recusa:** toda recusa de `POST /transfers` continua gerando uma única linha de log (`console.warn`, `logTransferRefused`), com exatamente dois campos:
  - `code`: o código do erro;
  - `amountCents`: o valor pedido, ou `null` quando o corpo não tinha um número nesse campo.

  O log nunca grava:
  - cookies, inclusive `sb_session`, nem identificadores de sessão;
  - senhas ou confirmações;
  - hashes;
  - a `Idempotency-Key`;
  - números completos de conta, de origem ou de destino;
  - UUIDs de conta;
  - o corpo do pedido.

  O mesmo vale para recusas de cadastro e de login, se forem registradas: só `code`.
  - Verificação: teste unitário que captura a saída de `console.warn` numa recusa de transferência e confere que a linha tem só `code` e `amountCents`, sem o número de destino, a chave ou o cookie enviados.

### D6. Formato das respostas

- **Conta (`AccountView`):**
  - `accountNumber`;
  - `agency` (sempre `"000-1"`);
  - `holderName`;
  - `balanceCents`;
  - `openedOn` (`AAAA-MM-DD`, A2);
  - `status` (`active` ou `closed`);
  - `closedAt` (ISO 8601 ou `null`).

  Sem UUID, senha ou hash.
- **Transferência (`TransferView`):**
  - `id` (UUID da transferência, não da conta);
  - `direction` (`sent` ou `received`, visto da conta da sessão);
  - `amountCents`;
  - `createdAt`;
  - `counterparty`: `{ holderName, agency, accountNumber }`.
- **Erro:** `{ error, code }` em todos os casos, como hoje.

### D7. Códigos de erro

| Código | Status | Mensagem | Situação |
|---|---|---|---|
| `UNAUTHENTICATED` | 401 | Sua sessão terminou. Entre de novo. | Rota protegida sem sessão válida |
| `INVALID_CREDENTIALS` | 401 | Número da conta ou senha inválidos. | Login, nos três casos de D3 |
| `INVALID_PASSWORD` | 400 | A senha precisa ter exatamente 14 letras ou números. | Cadastro |
| `PASSWORD_MISMATCH` | 400 | A confirmação da senha é diferente da senha. | Cadastro |
| `INVALID_ACCOUNT_NUMBER` | 400 | Informe o número da conta com 8 dígitos. | Busca de destino e transferência |
| `DESTINATION_UNAVAILABLE` | 404 | Conta de destino indisponível. | Busca de destino e transferência |

Os códigos atuais continuam onde fazem sentido:
- `INVALID_JSON`, `VALIDATION_ERROR`, `IDEMPOTENCY_KEY_REQUIRED` e `IDEMPOTENCY_KEY_CONFLICT`;
- `INVALID_AMOUNT`, `SAME_ACCOUNT`, `INSUFFICIENT_BALANCE` e `BALANCE_LIMIT_EXCEEDED`;
- `BALANCE_NOT_ZERO`, `ACCOUNT_ALREADY_CLOSED` e `ACCOUNT_CLOSED`;
- `TRANSFER_NOT_FOUND`, `NOT_FOUND` e `INTERNAL_ERROR`;
- `INVALID_ID`, agora só para um `transferId` mal formado.

`ACCOUNT_NOT_FOUND` deixa de ser respondido: no login vira `INVALID_CREDENTIALS`, e no destino vira `DESTINATION_UNAVAILABLE`.

### D8. Cadastro

- **Corpo:** `{ holderName, initialBalanceCents, password, passwordConfirmation }`.
- **Validação no servidor, nesta ordem, depois de D1:**
  1. Nome, de 1 a 100 caracteres depois do `trim`: 400 `VALIDATION_ERROR`.
  2. Saldo inteiro de 0 a 9007199254740991: 400 `INVALID_AMOUNT`.
  3. Formato da senha: 400 `INVALID_PASSWORD`.
  4. Confirmação igual à senha: 400 `PASSWORD_MISMATCH`.
- **Campos recusados:** `agency`, `accountNumber`, `openedOn` ou qualquer outro campo é recusado como campo não aceito (FR2.6).
- **Resposta:** 201 `AccountView`. Não abre sessão nem envia `Set-Cookie` (FR2.8). A senha e a confirmação nunca voltam na resposta (FR2.7, FR5.2).

## Especificação (OpenAPI 3.1)

```yaml
openapi: 3.1.0
info:
  title: Star Bank API (simulação acadêmica local)
  version: 2.0.0
  description: >
    Contas e senhas fictícias, só em memória. Tudo se perde ao reiniciar.
    Sessão por cookie HttpOnly emitido pelo servidor. Toda resposta de
    POST /session e de toda rota autenticada (security sessionCookie),
    inclusive as de erro, leva Cache-Control no-store (header NoStore).
servers:
  - url: http://127.0.0.1:3000
components:
  securitySchemes:
    sessionCookie:
      type: apiKey
      in: cookie
      name: sb_session
  parameters:
    IdempotencyKey:
      name: Idempotency-Key
      in: header
      required: true
      schema: { type: string, minLength: 1, maxLength: 255 }
    AccountNumberPath:
      name: accountNumber
      in: path
      required: true
      schema: { type: string, description: "8 dígitos; formato validado pela API (INVALID_ACCOUNT_NUMBER)" }
    TransferIdPath:
      name: transferId
      in: path
      required: true
      schema: { type: string, format: uuid }
  headers:
    SetSession:
      description: "sb_session=<43 caracteres base64url>; HttpOnly; SameSite=Strict; Path=/"
      schema: { type: string }
    ClearSession:
      description: "sb_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
      schema: { type: string }
    NoStore:
      description: "Presente em toda resposta de POST /session e de toda rota autenticada, inclusive erros e 401 (D2)"
      schema: { type: string, const: no-store }
  schemas:
    Error:
      type: object
      required: [error, code]
      properties:
        error: { type: string }
        code:
          type: string
          enum: [INVALID_JSON, VALIDATION_ERROR, IDEMPOTENCY_KEY_REQUIRED, INVALID_ID,
                 INVALID_AMOUNT, INVALID_PASSWORD, PASSWORD_MISMATCH, INVALID_ACCOUNT_NUMBER,
                 UNAUTHENTICATED, INVALID_CREDENTIALS, DESTINATION_UNAVAILABLE,
                 TRANSFER_NOT_FOUND, NOT_FOUND, IDEMPOTENCY_KEY_CONFLICT, SAME_ACCOUNT,
                 INSUFFICIENT_BALANCE, BALANCE_LIMIT_EXCEEDED, BALANCE_NOT_ZERO,
                 ACCOUNT_ALREADY_CLOSED, ACCOUNT_CLOSED, INTERNAL_ERROR]
    AccountView:
      type: object
      required: [accountNumber, agency, holderName, balanceCents, openedOn, status, closedAt]
      properties:
        accountNumber: { type: string, pattern: "^[0-9]{8}$" }
        agency: { type: string, const: "000-1" }
        holderName: { type: string, minLength: 1, maxLength: 100 }
        balanceCents: { type: integer, minimum: 0, maximum: 9007199254740991 }
        openedOn: { type: string, format: date }
        status: { type: string, enum: [active, closed] }
        closedAt: { type: [string, "null"], format: date-time }
    Counterparty:
      type: object
      required: [holderName, agency, accountNumber]
      properties:
        holderName: { type: string }
        agency: { type: string, const: "000-1" }
        accountNumber: { type: string, pattern: "^[0-9]{8}$" }
    TransferView:
      type: object
      required: [id, direction, amountCents, createdAt, counterparty]
      properties:
        id: { type: string, format: uuid }
        direction: { type: string, enum: [sent, received] }
        amountCents: { type: integer, minimum: 1, maximum: 9007199254740991 }
        createdAt: { type: string, format: date-time }
        counterparty: { $ref: "#/components/schemas/Counterparty" }
    CreateAccountRequest:
      type: object
      additionalProperties: false
      required: [holderName, initialBalanceCents, password, passwordConfirmation]
      properties:
        holderName: { type: string }
        initialBalanceCents: { type: number }
        password: { type: string, description: "exatamente 14 caracteres [A-Za-z0-9]" }
        passwordConfirmation: { type: string }
    LoginRequest:
      type: object
      additionalProperties: false
      required: [accountNumber, password]
      properties:
        accountNumber: { type: string }
        password: { type: string }
    TransferRequest:
      type: object
      additionalProperties: false
      required: [toAccountNumber, amountCents]
      properties:
        toAccountNumber: { type: string }
        amountCents: { type: number }
  responses:
    Unauthenticated:
      description: Sem sessão válida (ausente, apagada, expirada ou substituída por novo login)
      headers:
        Set-Cookie: { $ref: "#/components/headers/ClearSession" }
        Cache-Control: { $ref: "#/components/headers/NoStore" }
      content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
    BadRequest:
      description: "INVALID_JSON, VALIDATION_ERROR ou erro de formato da rota"
      content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
paths:
  /accounts:
    post:
      summary: Cadastrar conta (pública; não abre sessão)
      requestBody:
        required: true
        content: { application/json: { schema: { $ref: "#/components/schemas/CreateAccountRequest" } } }
      responses:
        "201": { description: Conta criada, content: { application/json: { schema: { $ref: "#/components/schemas/AccountView" } } } }
        "400": { $ref: "#/components/responses/BadRequest" }
  /session:
    post:
      summary: Entrar (pública); substitui a sessão anterior da conta
      requestBody:
        required: true
        content: { application/json: { schema: { $ref: "#/components/schemas/LoginRequest" } } }
      responses:
        "200":
          description: "Sessão criada; antes, apagadas a sessão válida do cookie enviado e a sessão anterior desta conta (D2)"
          headers:
            Set-Cookie: { $ref: "#/components/headers/SetSession" }
            Cache-Control: { $ref: "#/components/headers/NoStore" }
          content: { application/json: { schema: { $ref: "#/components/schemas/AccountView" } } }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { description: "INVALID_CREDENTIALS, corpo idêntico em todos os casos", content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
    delete:
      summary: Sair (sem corpo)
      security: [{ sessionCookie: [] }]
      responses:
        "204": { description: Sessão apagada, headers: { Set-Cookie: { $ref: "#/components/headers/ClearSession" } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
  /me:
    get:
      summary: Conta da sessão
      security: [{ sessionCookie: [] }]
      responses:
        "200":
          description: OK
          headers: { Cache-Control: { $ref: "#/components/headers/NoStore" } }
          content: { application/json: { schema: { $ref: "#/components/schemas/AccountView" } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
  /me/transfers:
    get:
      summary: Extrato da conta da sessão, mais recente primeiro
      security: [{ sessionCookie: [] }]
      responses:
        "200":
          description: OK
          headers: { Cache-Control: { $ref: "#/components/headers/NoStore" } }
          content:
            application/json:
              schema: { type: object, required: [items], properties: { items: { type: array, items: { $ref: "#/components/schemas/TransferView" } } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
  /me/transfers/{transferId}:
    get:
      summary: Uma transferência de que a conta da sessão faz parte
      security: [{ sessionCookie: [] }]
      parameters: [{ $ref: "#/components/parameters/TransferIdPath" }]
      responses:
        "200": { description: OK, content: { application/json: { schema: { $ref: "#/components/schemas/TransferView" } } } }
        "400": { description: INVALID_ID, content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
        "404": { description: "TRANSFER_NOT_FOUND: inexistente ou de outras contas, corpo idêntico", content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
  /me/close:
    post:
      summary: Encerrar a conta da sessão (sem corpo; a sessão continua somente leitura)
      security: [{ sessionCookie: [] }]
      responses:
        "200": { description: Conta encerrada, content: { application/json: { schema: { $ref: "#/components/schemas/AccountView" } } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
        "409": { description: ACCOUNT_ALREADY_CLOSED, content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "422": { description: BALANCE_NOT_ZERO, content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
  /destination-accounts/{accountNumber}:
    get:
      summary: Titular de um destino ativo, para a revisão
      security: [{ sessionCookie: [] }]
      parameters: [{ $ref: "#/components/parameters/AccountNumberPath" }]
      responses:
        "200": { description: OK, content: { application/json: { schema: { $ref: "#/components/schemas/Counterparty" } } } }
        "400": { description: INVALID_ACCOUNT_NUMBER, content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
        "404": { description: "DESTINATION_UNAVAILABLE: inexistente ou encerrada, corpo idêntico", content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "422": { description: "SAME_ACCOUNT ou ACCOUNT_CLOSED (conta da sessão encerrada)", content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
  /transfers:
    post:
      summary: Transferir da conta da sessão (origem nunca vem do cliente)
      security: [{ sessionCookie: [] }]
      parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }]
      requestBody:
        required: true
        content: { application/json: { schema: { $ref: "#/components/schemas/TransferRequest" } } }
      responses:
        "201": { description: "Concluída, ou a original num reenvio com a mesma chave e os mesmos dados", content: { application/json: { schema: { $ref: "#/components/schemas/TransferView" } } } }
        "400": { description: "INVALID_JSON, VALIDATION_ERROR, IDEMPOTENCY_KEY_REQUIRED, INVALID_ACCOUNT_NUMBER, INVALID_AMOUNT", content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "401": { $ref: "#/components/responses/Unauthenticated" }
        "404": { description: DESTINATION_UNAVAILABLE, content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "409": { description: IDEMPOTENCY_KEY_CONFLICT, content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
        "422": { description: "ACCOUNT_CLOSED (origem), SAME_ACCOUNT, INSUFFICIENT_BALANCE, BALANCE_LIMIT_EXCEEDED", content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } } }
```

## Regras de propriedade do contrato

- A API Star Bank é dona da especificação. `docs/openapi.yaml` passa a ser a cópia oficial deste bloco, atualizada na Geração de Código (FR9.1).
- Esta mudança quebra a compatibilidade de propósito: rotas por UUID removidas, corpo novo de `POST /accounts` e `POST /transfers`. Por isso a versão do OpenAPI passa de 1.x para 2.0.0. O único consumidor interno, a interface, muda na mesma entrega. Não há versão antiga mantida.
- Mudanças futuras que só acrescentam algo continuam seguras: a interface ignora campos desconhecidos nas respostas. Os pedidos não aceitam campos desconhecidos (`validateFields`), então um campo novo de pedido é sempre uma mudança combinada.

## Rastreabilidade

| Requisito | Onde o contrato atende |
|---|---|
| FR1.1, FR1.2 | Sem rota de listagem nem conta pré-carregada. Dados só em memória, fora do contrato. |
| FR2.1 a FR2.8 | `POST /accounts`, D8 |
| FR3.1 a FR3.4 | `POST /session`, D3 |
| FR4.1, FR4.2, FR4.4, FR4.5, FR4.6 | D1 passo 2, D2, `security: sessionCookie` |
| FR4.3 | `DELETE /session` |
| FR5.1, FR5.2 | Nenhum esquema de resposta tem senha ou hash (D6, D8). O hash fica para NFR Design. |
| FR6.1 a FR6.7 | `GET /destination-accounts/{accountNumber}`, `POST /transfers`, D4, D5 |
| FR7.1 a FR7.4 | `/me`, `/me/transfers`, `/me/transfers/{transferId}`, `/me/close`, rotas removidas |
| FR8.1 a FR8.4 | A interface consome C1. As telas ficam para a Geração de Código. |
| FR9.1, FR9.5 | `docs/openapi.yaml` a partir deste bloco, tabela de D7 |
| NFR2 | D2 |
| NFR3 | D1 passo 2 em toda rota protegida e D6, que não devolve dados de outra conta |
| NFR4 | D3 |
| NFR7 | D1 passo 3, lista de rotas com e sem corpo |
| NFR5 | D5, log de recusa com só `code` e `amountCents`. O resto dos logs fica para a Geração de Código. |

Estes itens não têm contrato próprio. Ficam para as etapas seguintes:

| Requisito | Fica para | O quê |
|---|---|---|
| FR5.1, NFR1 | NFR Design | Biblioteca de Argon2id, parâmetros, salt e hash simulado de D3 |
| FR4.4, FR4.6, NFR2 (implementação) | NFR Design | Tabela de sessões em memória, gerador do identificador e relógio injetável para os testes |
| NFR5 (demais logs) | NFR Design e Geração de Código | Lista de pontos de log da aplicação, sem segredos |
| FR1.1, FR1.2 | Geração de Código | Remoção das contas de exemplo e armazenamento só em memória |
| FR8.1 a FR8.4 | Geração de Código | Telas de login e cadastro, transferência por número e visual preservado |
| FR9.1 | Geração de Código | `docs/openapi.yaml` a partir do bloco OpenAPI acima |
| FR9.2 | Geração de Código | README |
| FR9.3 | Geração de Código | Roteiro de concorrência com contas e sessões próprias |
| FR9.4 | Geração de Código | Testes criando os próprios dados fictícios |
| FR9.5 | Geração de Código | Catálogo de mensagens alinhado com D7 |
| FR9.6 | Geração de Código (testes) e Build and Test (execução e verificação manual) | Lista de verificações obrigatórias |
| NFR6 | Build and Test | Visual, acessibilidade, encerramento e idempotência preservados |

## Perguntas em aberto

| Contract | Question | Blocks |
|---|---|---|
| C1/C2 | Biblioteca de Argon2id, parâmetros exatos e forma de gerar o hash simulado de D3 | NFR Design (passo seguinte); não bloqueia este contrato |
| C1/C2 | Estrutura interna da tabela de sessões e do relógio injetável para os testes de expiração | NFR Design |
