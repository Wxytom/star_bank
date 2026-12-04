# Contratos — API de Transferências Bancárias Simulada

## Sources

- [unit-of-work](../units-generation/unit-of-work.md): U1 a U5, com as fronteiras de cada Unit
- [unit-of-work-dependency](../units-generation/unit-of-work-dependency.md): grafo de dependências e pontos de integração (U2 e U3 dependem de U1; U4 e U5 dependem de U1, U2 e U3)
- [components](../domain-design/components.md): HttpApi, Accounts, Transfers e WebUi; entidades Account, Transfer e IdempotencyRecord
- [requirements](../requirements-analysis/requirements.md): FR1 a FR8 (códigos de erro, ordem de FR2.9, idempotência FR3, ordenação das listas FR1.4 e FR4.4) e NFR1 a NFR9
- Respostas Q1 a Q4 em `contract-design-questions.md` [Q1] [Q2] [Q3] [Q4], confirmadas pela pessoa no resumo consolidado

## Visão geral

Há dois tipos de fronteira neste sistema:

- **API HTTP pública:** usada pela interface web (U4), pelo curl e pelo avaliador. É um único servidor local, e cada Unit da API é dono dos seus endpoints.
- **Fronteiras internas:** U2 e U3 usam código de U1 no mesmo processo Node.js. Os contratos internos são mínimos: só os tipos e as funções que U2 e U3 realmente usam. [Q4]

Decisões gerais:

- Campos do JSON em inglês, camelCase, com o sufixo `Cents` nos valores em dinheiro. [Q1]
- Caminhos sem prefixo de versão. Mudanças só por acréscimo; uma mudança que quebre clientes exige aprovação da pessoa. [Q2]
- Toda lista vem como `{ "items": [ ... ] }`. [Q3]
- Todo erro usa `{ error, code }` (FR5.1), com os códigos e status já fixados nos requisitos.
- As chamadas são locais e síncronas: não há tempo limite (timeout) nem nova tentativa automática dentro do servidor. Do lado do cliente, repetir uma transferência depois de falha de comunicação é seguro com a mesma `Idempotency-Key` (FR3.3, FR7.11).

Os nomes `fromAccountId`, `toAccountId` e `amount`, marcados como provisórios no roteiro do walking skeleton em [unit-of-work-dependency](../units-generation/unit-of-work-dependency.md), ficam fixados aqui como `fromAccountId`, `toAccountId` e `amountCents`, e o roteiro foi atualizado para esses nomes a pedido da pessoa. [Q1]

## Contratos

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | U1 u1-transfer-core | External: interface web (U4), curl, avaliador | HTTP REST com JSON (`GET /accounts`, `GET /accounts/{id}`, `POST /transfers`, `GET /transfers`) | U1 |
| C2 | U2 u2-accounts | External: interface web (U4), curl, avaliador | HTTP REST com JSON (`POST /accounts`) | U2 |
| C3 | U3 u3-history | External: interface web (U4), curl, avaliador | HTTP REST com JSON (`GET /transfers/{id}`, `GET /accounts/{id}/transfers`) | U3 |
| C4 | U1 u1-transfer-core | U2 u2-accounts | Contrato TypeScript no mesmo processo (shared schema) | U1 |
| C5 | U1 u1-transfer-core | U3 u3-history | Contrato TypeScript no mesmo processo (shared schema) | U1 |
| C6 | U1 u1-transfer-core | U4 u4-web-ui | Arquivos na pasta estática servida pela rota de U1 | U1 |

U5 não é dono de contrato: ele transforma C1, C2 e C3 no arquivo OpenAPI e no README do repositório, sem mudar nada.

## C1, C2 e C3 — API HTTP pública

Uma única especificação cobre os três contratos; o campo `x-owner-unit` de cada operação diz qual Unit é dono dela.

```yaml
openapi: 3.0.3
info:
  title: API de Transferências Bancárias Simulada
  version: 1.0.0
  description: >
    API local, sem login, com contas e transferências fictícias em BRL.
    Todos os valores em dinheiro são inteiros em centavos. Todas as respostas
    da API usam Content-Type application/json. Todos os erros usam o corpo
    { error, code }.
    Rotas inexistentes (FR5.4): o servidor trata primeiro os caminhos da API
    descritos em paths; depois procura um arquivo da interface na pasta
    estática; qualquer outro caminho, com qualquer método, recebe HTTP 404 com
    o corpo { error, code } e code NOT_FOUND, descrito na resposta reutilizável
    RouteNotFound em components.responses.
servers:
  - url: http://localhost:{port}
    variables:
      port:
        default: "3000"
        description: Porta local configurada
paths:
  /accounts:
    get:
      operationId: listAccounts
      x-owner-unit: u1-transfer-core
      summary: Lista todas as contas com saldo (FR1.4)
      description: >
        Ordem por createdAt crescente; em empate, pelo id em ordem crescente.
        Sem paginação.
      responses:
        "200":
          description: Lista de contas
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/AccountList"
        "500":
          $ref: "#/components/responses/InternalError"
    post:
      operationId: createAccount
      x-owner-unit: u2-accounts
      summary: Cria uma conta fictícia (FR1.1 a FR1.3)
      description: >
        Ordem das verificações, devolvendo o erro da primeira que falhar:
        1 corpo JSON válido (INVALID_JSON); 2 campos obrigatórios presentes,
        tipos certos e sem campos desconhecidos, incluindo initialBalanceCents
        que não é número JSON (VALIDATION_ERROR); 3 nome do titular não vazio
        depois de remover espaços das pontas e com no máximo 100 caracteres
        (VALIDATION_ERROR); 4 saldo inicial inteiro, não negativo e no máximo
        9007199254740991 (INVALID_AMOUNT). Quando há mais de um erro, vale o
        primeiro nessa ordem.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreateAccountRequest"
      responses:
        "201":
          description: Conta criada, com UUID novo e createdAt da data real
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Account"
        "400":
          description: >
            INVALID_JSON (passo 1, corpo não é JSON válido); VALIDATION_ERROR
            (passo 2, campo ausente, tipo errado, campo desconhecido ou
            initialBalanceCents que não é número JSON; passo 3, nome vazio depois
            de remover espaços das pontas ou com mais de 100 caracteres);
            INVALID_AMOUNT (passo 4, initialBalanceCents não inteiro, negativo ou
            acima de 9007199254740991).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "500":
          $ref: "#/components/responses/InternalError"
  /accounts/{id}:
    get:
      operationId: getAccount
      x-owner-unit: u1-transfer-core
      summary: Consulta uma conta com o saldo atual (FR1.5)
      parameters:
        - $ref: "#/components/parameters/AccountId"
      responses:
        "200":
          description: Conta encontrada
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Account"
        "400":
          description: INVALID_ID (id não é um UUID)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "404":
          description: ACCOUNT_NOT_FOUND
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "500":
          $ref: "#/components/responses/InternalError"
  /accounts/{id}/transfers:
    get:
      operationId: listAccountTransfers
      x-owner-unit: u3-history
      summary: Lista as transferências concluídas de uma conta, como origem ou destino (FR4.3)
      description: >
        Da mais recente para a mais antiga; em empate de createdAt, a inserida
        por último aparece primeiro (FR4.4). Sem paginação.
      parameters:
        - $ref: "#/components/parameters/AccountId"
      responses:
        "200":
          description: Lista de transferências da conta (pode ser vazia)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/TransferList"
        "400":
          description: INVALID_ID (id não é um UUID)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "404":
          description: ACCOUNT_NOT_FOUND
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "500":
          $ref: "#/components/responses/InternalError"
  /transfers:
    get:
      operationId: listTransfers
      x-owner-unit: u1-transfer-core
      summary: Lista todas as transferências concluídas (FR4.1)
      description: >
        Da mais recente para a mais antiga; em empate de createdAt, a inserida
        por último aparece primeiro (FR4.4). Sem paginação. Transferências
        recusadas não aparecem.
      responses:
        "200":
          description: Lista de transferências
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/TransferList"
        "500":
          $ref: "#/components/responses/InternalError"
    post:
      operationId: createTransfer
      x-owner-unit: u1-transfer-core
      summary: Executa uma transferência com idempotência (FR2, FR3)
      description: >
        Ordem das verificações (FR2.9), devolvendo o erro da primeira que falhar:
        1 corpo JSON válido; 2 campos obrigatórios, tipos certos e sem campos
        desconhecidos; 3 Idempotency-Key presente e válida; 4 chave já ligada a
        uma transferência concluída (mesmos dados devolvem a resposta original,
        dados diferentes recebem 409); 5 para chave nova, ids bem formados,
        contas existentes, origem diferente do destino, valor válido, saldo
        suficiente e limite do destino; 6 operação atômica. Uma tentativa
        recusada não registra a chave.
      parameters:
        - $ref: "#/components/parameters/IdempotencyKey"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreateTransferRequest"
      responses:
        "201":
          description: >
            Transferência registrada. Um reenvio com a mesma chave e os mesmos
            dados recebe o mesmo status 201 e o mesmo corpo da original, sem nova
            transferência nem mudança de saldo (FR3.3).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Transfer"
        "400":
          description: >
            INVALID_JSON (passo 1); VALIDATION_ERROR (passo 2, incluindo
            amountCents que não é número JSON, ou passo 3 com chave vazia ou com
            mais de 255 caracteres); IDEMPOTENCY_KEY_REQUIRED (passo 3, cabeçalho
            ausente); INVALID_ID (passo 5, fromAccountId ou toAccountId não é
            UUID); INVALID_AMOUNT (passo 5, amountCents não inteiro, zero,
            negativo ou acima de 9007199254740991).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "404":
          description: ACCOUNT_NOT_FOUND (passo 5, origem ou destino não existe)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "409":
          description: IDEMPOTENCY_KEY_CONFLICT (passo 4, chave já usada com outros dados)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "422":
          description: >
            SAME_ACCOUNT (origem igual ao destino); INSUFFICIENT_BALANCE (saldo da
            origem menor que o valor); BALANCE_LIMIT_EXCEEDED (saldo do destino
            passaria de 9007199254740991).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "500":
          $ref: "#/components/responses/InternalError"
  /transfers/{id}:
    get:
      operationId: getTransfer
      x-owner-unit: u3-history
      summary: Busca uma transferência pelo id (FR4.2)
      parameters:
        - name: id
          in: path
          required: true
          description: UUID da transferência
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: Transferência encontrada
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Transfer"
        "400":
          description: INVALID_ID (id não é um UUID)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "404":
          description: TRANSFER_NOT_FOUND
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"
        "500":
          $ref: "#/components/responses/InternalError"
components:
  parameters:
    AccountId:
      name: id
      in: path
      required: true
      description: UUID da conta
      schema:
        type: string
        format: uuid
    IdempotencyKey:
      name: Idempotency-Key
      in: header
      required: true
      description: >
        Texto não vazio de até 255 caracteres. Ausente gera 400
        IDEMPOTENCY_KEY_REQUIRED; vazio ou longo demais gera 400 VALIDATION_ERROR.
      schema:
        type: string
        minLength: 1
        maxLength: 255
  schemas:
    Account:
      type: object
      additionalProperties: false
      required: [id, holderName, balanceCents, createdAt]
      properties:
        id:
          type: string
          format: uuid
        holderName:
          type: string
          maxLength: 100
        balanceCents:
          type: integer
          minimum: 0
          maximum: 9007199254740991
        createdAt:
          type: string
          format: date-time
          description: Instante em UTC no formato ISO 8601
    AccountList:
      type: object
      required: [items]
      properties:
        items:
          type: array
          items:
            $ref: "#/components/schemas/Account"
    CreateAccountRequest:
      type: object
      additionalProperties: false
      required: [holderName, initialBalanceCents]
      properties:
        holderName:
          type: string
          maxLength: 100
          description: Não vazio depois de remover espaços das pontas; nomes repetidos são permitidos
        initialBalanceCents:
          type: integer
          minimum: 0
          maximum: 9007199254740991
    Transfer:
      type: object
      additionalProperties: false
      required: [id, fromAccountId, toAccountId, amountCents, createdAt]
      properties:
        id:
          type: string
          format: uuid
        fromAccountId:
          type: string
          format: uuid
        toAccountId:
          type: string
          format: uuid
        amountCents:
          type: integer
          minimum: 1
          maximum: 9007199254740991
        createdAt:
          type: string
          format: date-time
          description: Instante em UTC no formato ISO 8601
    TransferList:
      type: object
      required: [items]
      properties:
        items:
          type: array
          items:
            $ref: "#/components/schemas/Transfer"
    CreateTransferRequest:
      type: object
      additionalProperties: false
      required: [fromAccountId, toAccountId, amountCents]
      properties:
        fromAccountId:
          type: string
          description: UUID da conta de origem; formato verificado no passo 5 (INVALID_ID)
        toAccountId:
          type: string
          description: UUID da conta de destino; formato verificado no passo 5 (INVALID_ID)
        amountCents:
          type: integer
          minimum: 1
          maximum: 9007199254740991
    Error:
      type: object
      additionalProperties: false
      required: [error, code]
      properties:
        error:
          type: string
          description: Mensagem em português; em VALIDATION_ERROR, nomeia o campo
        code:
          type: string
          enum:
            - INVALID_JSON
            - VALIDATION_ERROR
            - IDEMPOTENCY_KEY_REQUIRED
            - INVALID_ID
            - INVALID_AMOUNT
            - ACCOUNT_NOT_FOUND
            - TRANSFER_NOT_FOUND
            - NOT_FOUND
            - IDEMPOTENCY_KEY_CONFLICT
            - SAME_ACCOUNT
            - INSUFFICIENT_BALANCE
            - BALANCE_LIMIT_EXCEEDED
            - INTERNAL_ERROR
  responses:
    RouteNotFound:
      description: >
        NOT_FOUND. Resposta de qualquer caminho que não é da API nem corresponde
        a um arquivo da pasta estática (FR5.4), como explica info.description.
      content:
        application/json:
          schema:
            $ref: "#/components/schemas/Error"
    InternalError:
      description: INTERNAL_ERROR, sem stack trace nem caminho de arquivo; a causa vai para console.error
      content:
        application/json:
          schema:
            $ref: "#/components/schemas/Error"
```

Rotas inexistentes, no contrato C1 (FR5.4): o servidor trata primeiro os caminhos da API, depois os arquivos da pasta estática; qualquer outro caminho, com qualquer método, recebe 404 `NOT_FOUND` no formato `{ error, code }`. Como uma especificação OpenAPI só descreve caminhos que existem, esse comportamento fica documentado em `info.description` e na resposta reutilizável `RouteNotFound` em `components.responses`. U5 reproduz os dois na especificação do repositório.

### Tabela de erros (resumo)

| code | HTTP | Onde aparece |
|---|---|---|
| `INVALID_JSON` | 400 | `POST /accounts`, `POST /transfers` |
| `VALIDATION_ERROR` | 400 | `POST /accounts`, `POST /transfers` |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | `POST /transfers` |
| `INVALID_ID` | 400 | caminhos com `{id}` e IDs do corpo de `POST /transfers` |
| `INVALID_AMOUNT` | 400 | `POST /accounts`, `POST /transfers` |
| `ACCOUNT_NOT_FOUND` | 404 | `GET /accounts/{id}`, `GET /accounts/{id}/transfers`, `POST /transfers` |
| `TRANSFER_NOT_FOUND` | 404 | `GET /transfers/{id}` |
| `NOT_FOUND` | 404 | rota inexistente |
| `IDEMPOTENCY_KEY_CONFLICT` | 409 | `POST /transfers` |
| `SAME_ACCOUNT` | 422 | `POST /transfers` |
| `INSUFFICIENT_BALANCE` | 422 | `POST /transfers` |
| `BALANCE_LIMIT_EXCEEDED` | 422 | `POST /transfers` |
| `INTERNAL_ERROR` | 500 | qualquer endpoint |

## C4 e C5 — Contratos TypeScript internos

Divisão de responsabilidades, como a pessoa definiu [Q4]:

- **U1** oferece a consulta de contas, a execução de transferências e a listagem geral.
- **U2** é responsável por criar contas: aplica as regras de FR1.2 e FR1.3 (dentro do componente Accounts), gera o UUID e o `createdAt` e só então guarda a conta.
- **U3** é responsável por buscar uma transferência por ID e por consultar o histórico de uma conta.

Para guardar a conta que U2 criou, U1 oferece só uma operação de armazenamento, `addAccount`, que não valida, não gera ID nem data e não aplica regra nenhuma. A criação continua sendo de U2. Nenhuma camada nova é acrescentada: os contratos são tipos e funções dos componentes que já existem (Accounts, Transfers e HttpApi).

### Parte HTTP comum a C4 e C5 (oferecida por U1 em HttpApi)

O framework web ainda está em aberto. Por isso, os tipos concretos do roteador, do pedido e da resposta não são fixados aqui: U1 define o framework no seu Functional Design e publica esses tipos neste contrato antes do início de U2 e U3. O que fica fixado agora não depende do framework:

```yaml
shared-schema: u1-http-shared
provider: u1-transfer-core
consumers: [u2-accounts, u3-history]
mechanism: chamada síncrona de funções TypeScript no mesmo processo
route-registration:
  rule: >
    Cada Unit exporta uma única função de registro. O arquivo de montagem do
    servidor de U1 chama cada função uma vez, antes da rota estática e do 404
    NOT_FOUND. Ao ser construído, U2 ou U3 acrescenta só a chamada da sua
    função nesse arquivo.
  u2: |
    registerAccountRoutes(router: Router): void
    // Registra POST /accounts.
  u3: |
    registerHistoryRoutes(router: Router): void
    // Registra GET /transfers/{id} e GET /accounts/{id}/transfers.
  Router: >
    Tipo do roteador do framework que U1 escolher; definido e publicado por U1
    no Functional Design, junto com a forma do handler de rota.
body-and-errors:
  json-body: >
    U1 lê o corpo JSON antes de chamar o handler. Corpo inválido já recebe
    INVALID_JSON, então o handler recebe o corpo como unknown, já lido.
  ErrorCode: |
    type ErrorCode =
      | "INVALID_JSON" | "VALIDATION_ERROR" | "IDEMPOTENCY_KEY_REQUIRED"
      | "INVALID_ID" | "INVALID_AMOUNT" | "ACCOUNT_NOT_FOUND"
      | "TRANSFER_NOT_FOUND" | "NOT_FOUND" | "IDEMPOTENCY_KEY_CONFLICT"
      | "SAME_ACCOUNT" | "INSUFFICIENT_BALANCE" | "BALANCE_LIMIT_EXCEEDED"
      | "INTERNAL_ERROR";
  DomainError: o mesmo tipo de C4
functions:
  validateFields: |
    type FieldType = "string" | "number";
    validateFields<T extends Record<string, FieldType>>(
      body: unknown,
      fields: T
    ): { [K in keyof T]: T[K] extends "string" ? string : number }
    // Exige um objeto JSON com exatamente os campos listados e os tipos
    // indicados. Campo ausente, tipo errado ou campo desconhecido lança
    // DomainError VALIDATION_ERROR com a mensagem nomeando o campo (FR5.3).
  parseIdParam: |
    parseIdParam(value: string): string
    // Devolve o valor quando é UUID; senão lança DomainError INVALID_ID (FR1.7).
  toHttpError: |
    toHttpError(error: unknown): {
      status: number;
      body: { error: string; code: ErrorCode };
    }
    // DomainError vira o status da tabela de erros e o corpo { error, code }.
    // Qualquer outro erro vira 500 INTERNAL_ERROR sem stack trace, e a causa
    // vai para console.error (FR5.5).
rules:
  - Os handlers de U2 e U3 só lançam DomainError; nunca montam o corpo de erro.
  - O tratamento de erros do servidor de U1 chama toHttpError para toda falha,
    inclusive as das rotas de U2 e U3.
```

### C4 — U1 oferece a U2

```yaml
shared-schema: u1-to-u2
provider: u1-transfer-core
consumer: u2-accounts
mechanism: chamada síncrona de funções TypeScript no mesmo processo
types:
  Account: |
    interface Account {
      readonly id: string;          // UUID
      readonly holderName: string;
      readonly balanceCents: number; // inteiro, 0 a Number.MAX_SAFE_INTEGER
      readonly createdAt: string;    // ISO 8601 em UTC
    }
  DomainError: |
    class DomainError extends Error {
      constructor(readonly code: ErrorCode, message: string);
    }
    // ErrorCode é a união dos códigos da tabela de erros.
    // HttpApi (U1) converte o code no status HTTP e no corpo { error, code }.
functions:
  findAccountById: |
    findAccountById(id: string): Account | undefined
    // Leitura; não lança erro quando não encontra.
  listAccounts: |
    listAccounts(): readonly Account[]
    // Já ordenada por createdAt crescente e id crescente (FR1.4).
  addAccount: |
    addAccount(account: Account): void
    // Só guarda em memória a conta já criada e validada por U2.
    // Não valida, não gera id nem createdAt.
  isUuid: |
    isUuid(value: string): boolean
    // Mesmo critério de formato de UUID usado em todo o sistema (FR1.7).
http-integration: >
  U2 registra POST /accounts com registerAccountRoutes e usa validateFields e
  toHttpError, da parte HTTP comum (u1-http-shared). A ordem das verificações
  de POST /accounts está em C2.
```

### C5 — U1 oferece a U3

```yaml
shared-schema: u1-to-u3
provider: u1-transfer-core
consumer: u3-history
mechanism: chamada síncrona de funções TypeScript no mesmo processo
types:
  Transfer: |
    interface Transfer {
      readonly id: string;            // UUID
      readonly fromAccountId: string; // UUID
      readonly toAccountId: string;   // UUID
      readonly amountCents: number;   // inteiro, 1 a Number.MAX_SAFE_INTEGER
      readonly createdAt: string;     // ISO 8601 em UTC
    }
    // insertionOrder fica interno de Transfers e não sai no contrato.
  Account: o mesmo tipo de C4
  DomainError: o mesmo tipo de C4
functions:
  findTransferById: |
    findTransferById(id: string): Transfer | undefined
    // Leitura; não lança erro quando não encontra.
  listTransfers: |
    listTransfers(): readonly Transfer[]
    // Só concluídas, já na ordem de FR4.4: mais recente primeiro e,
    // em empate, a inserida por último primeiro.
  findAccountById: o mesmo de C4, usado para responder ACCOUNT_NOT_FOUND
  isUuid: o mesmo de C4
rules:
  - U3 só lê; não altera saldos, transferências nem chaves.
  - O histórico de uma conta é listTransfers() filtrada por origem ou destino,
    mantendo a mesma ordem.
http-integration: >
  U3 registra GET /transfers/{id} e GET /accounts/{id}/transfers com
  registerHistoryRoutes e usa parseIdParam e toHttpError, da parte HTTP comum
  (u1-http-shared).
```

A execução de transferências (`POST /transfers`) fica toda dentro de U1. Nenhum outro Unit a chama por código; a interface (U4) a usa por HTTP, pelo contrato C1.

## C6 — Pasta estática (U1 para U4)

- U1 serve os arquivos de uma pasta do projeto no mesmo endereço da API, sem CORS (FR7.1).
- Os caminhos da API (`/accounts`, `/transfers` e o que vem abaixo deles) são tratados antes dos arquivos.
- U4 só coloca HTML, CSS e JavaScript nessa pasta e chama a API pelo contrato C1, C2 e C3. U4 não altera o servidor.
- O nome da pasta é definido no Functional Design de U1 (ver Questões em aberto).

## Regras de propriedade dos contratos

- **Dono de cada contrato:** U1 é dono de C1, C4, C5 e C6; U2 é dono de C2; U3 é dono de C3. Só o Unit dono muda o seu contrato.
- **Mudanças que quebram clientes** (remover ou renomear campo, mudar tipo, mudar status ou código de erro, mudar a ordem das listas, mudar o formato `{ error, code }`) exigem a aprovação da pessoa antes de qualquer código. [Q2]
- **Mudanças por acréscimo** (novo campo de resposta, novo endpoint, novo campo ao lado de `items`) são seguras: os clientes ignoram campos de resposta que não conhecem. [Q3]
- **Pedidos são estritos:** campos desconhecidos no corpo recebem `VALIDATION_ERROR` (FR5.3). Um novo campo de pedido entra só como opcional, para não quebrar quem não o envia.
- **Contratos internos (C4, C5):** U1 pode mudar o código por dentro, desde que as assinaturas, os tipos e as ordens prometidas acima continuem iguais. Mudar uma assinatura exige ajustar U2 e U3 junto e passa pela aprovação da pessoa.
- **Documentação (U5):** o OpenAPI do repositório é cópia fiel de C1, C2 e C3; quando um contrato muda, a documentação muda junto.

## Questões em aberto

| Contract | Question | Blocks |
|---|---|---|
| C1 | Quais são os UUIDs fixos e o `createdAt` fixo das contas de exemplo (FR6.3), e quantas contas de exemplo existem com que nomes e saldos? | U1 (Functional Design) |
| C1, C2 | Um `POST` sem o cabeçalho `Content-Type: application/json` é lido como JSON mesmo assim ou recebe `INVALID_JSON`? Os requisitos não dizem. | U1 (Functional Design) |
| C4, C5 | Qual é o framework web (a prática cita Express, ainda como proposta)? U1 o define no Functional Design e publica no contrato `u1-http-shared` os tipos concretos de `Router`, do pedido, da resposta e a forma do handler antes do início de U2 e U3. | U1 (Functional Design), U2, U3 |
| C6 | Qual é o nome da pasta estática que U4 preenche? | U1 (Functional Design), U4 |

## Assumptions & Open Questions

- Os pontos em aberto estão na tabela Questões em aberto e são decididos no Functional Design de U1, antes de U2, U3 e U4.
- Este documento não cria suposições novas. Ele segue as suposições já registradas nos requisitos: o reenvio idempotente devolve o mesmo status 201 e o mesmo corpo, e as datas são instantes em UTC no formato ISO 8601.
