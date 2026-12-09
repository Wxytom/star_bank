## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `src/` (todos os 26 arquivos; os 4 `*.test.ts` foram lidos só pelos títulos dos casos de teste)
  - `public/app.js`, `public/index.html` (estrutura de telas e ids), `public/api-client.js`, `public/account-labels.js`, `public/transfer-accounts.js`, `public/transfer-attempt.js`, `public/error-dialogs.js`, `public/atm-format.js`, `public/money.js`, `public/amount-input.js`
  - `docs/openapi.yaml`
  - `README.md`
- **Skimmed only**: `public/styles.css` e `public/favicon.svg` (só o tamanho, sem leitura); trecho do `public/index.html` depois da linha 260 (lido só por busca de seções, ids e `data-testid`); corpos dos `src/services/*.test.ts`.
- **Left out**: nada a omitir por "What to Skip" dentro do conjunto; `node_modules/` não foi aberto. Fora do snapshot e não lidos: `tests/`, `scripts/`, `package.json`, `tsconfig.json`, `eslint.config.js`.

### Packages Found
- transferencias-api — aplicação única (repo raiz) — TypeScript (backend, `src/`) e JavaScript ESM sem build (UI, `public/`) — API REST de transferências simuladas e caixa eletrônico web "Star Bank".

### Build System
- **Type**: npm; backend compilado com `tsc` (`npm run build`), `tsx` em desenvolvimento. A UI não tem build.
- **Config Files**: fora do conjunto analisado (`package.json`, `tsconfig.json`); conhecidos pelo store anterior.
- **Build Dependencies**: `src/app.ts` serve `../public` com `express.static`.

### APIs Discovered
- REST/JSON — `src/routes/core-routes.ts`, `account-routes.ts`, `history-routes.ts` — 7 operações: `GET /accounts`, `POST /accounts`, `GET /accounts/:id`, `GET /accounts/:id/transfers`, `GET /transfers`, `POST /transfers`, `GET /transfers/:id`. Contrato em `docs/openapi.yaml` (3.0.3), que lista as mesmas 7 operações.
- Não há rota de alteração ou remoção de conta (nem `PATCH`, `PUT` nem `DELETE`).

### Frameworks & Libraries
- Express 5 (`import express from "express"`; `express.text`, `express.static`, `express.Router`) — API e arquivos estáticos. Versões exatas ficam em `package.json`, fora do conjunto.
- `node:crypto` (`randomUUID`), `node:url`. A UI usa `fetch`, `AbortController`, `crypto.randomUUID`, `BigInt` e `Intl.DateTimeFormat`, sem biblioteca.

### Test Coverage
- **Test Directories**: `src/services/*.test.ts` (4 arquivos: account-service, account-creation-service, history-service, transfer-service). `tests/web/` existe segundo o README, mas está fora do conjunto.
- **Test Frameworks**: `node:test` com `describe`/`it`, executado por `node --import tsx --test` (README).
- **Coverage Config**: ausente (README: "não há cobertura mínima, testes de integração HTTP nem CI").

### Code Quality Indicators
- **Linting**: ESLint e Prettier (README cita `npm run lint` e `npx prettier --check .`); config fora do conjunto.
- **CI/CD**: ausente (README).
- **Documentation**: README completo com roteiro curl; OpenAPI com ordem das verificações. Comentários citam FR, BR e NFR.

### Technical Debt Signals
- `README.md` termina com texto UTF-16 solto (`#   s t a r _ b a n k`) após a última linha de observações.
- `README.md`, seção "Interface web": descreve "Contas, Transferência, Histórico" e entrada em reais, mas a UI real é um caixa eletrônico por telas (início, escolha da conta, menu, saldo, transferência, extrato, criar conta). A descrição está defasada.
- `docs/openapi.yaml`, `components.schemas.Error.code.enum` e a tabela do README repetem a lista de códigos de `src/errors/domain-error.ts`: um código novo precisa mudar os três lugares (mais `HTTP_STATUS_BY_CODE`).
- `src/services/account-service.ts` é a única posse do `Map` de contas; `debit` e `credit` ignoram em silêncio conta inexistente (`if (!account) return`).
- `history-service.ts` e `transfer-service.ts` comparam `fromAccountId`/`toAccountId` guardados em minúsculas; `listAccountTransfers` recebe o id já normalizado por `parseIdParam`.
- `src/http/shared.ts` e `src/services/account-creation-service.ts` têm acoplamento invertido: o serviço importa `DomainError` de `http/shared.ts` (os outros serviços importam de `errors/domain-error.ts`).

## Handoff Summary
- **Intent-relevant finding**: não existe status de conta. O modelo `Account` (`src/models/account.ts`) tem só `id`, `holderName`, `balanceCents` e `createdAt`, todos `readonly`; o `Account` inteiro é também o corpo das respostas (`res.status(200).json(account)` em `account-controller.ts`, `res.status(201).json(account)` em `account-creation-controller.ts`) e o schema `Account` do OpenAPI tem `additionalProperties: false` com `required: [id, holderName, balanceCents, createdAt]`. Um campo de situação (por exemplo `status` ou `closedAt`) entraria em `models/account.ts`, em `seed-accounts.ts` (3 contas), em `account-creation-service.ts` (objeto criado) e no schema `Account` do OpenAPI. A única posse dos dados é o `Map` `accounts` em `src/services/account-service.ts`, que também tem `findAccountById`, `listAccounts`, `addAccount`, `debit` e `credit`. `debit` e `credit` já criam um novo objeto por spread (`{ ...account, balanceCents }`), então um campo novo é preservado. O README e a ordem dos testes assumem as contas de exemplo (Ana 100000, Bruno 50000, Carla 0).
- **Ordem das validações de `POST /transfers`** (`src/controllers/transfer-controller.ts` e `src/services/transfer-service.ts`; OpenAPI chama de FR2.9):
  1. corpo JSON válido (`jsonBody()` em `http/shared.ts`) → `INVALID_JSON` 400
  2. campos `fromAccountId`, `toAccountId` (string) e `amountCents` (number), sem campos extras (`validateFields`) → `VALIDATION_ERROR` 400
  3. cabeçalho `Idempotency-Key`: ausente → `IDEMPOTENCY_KEY_REQUIRED` 400; vazio ou com mais de 255 caracteres → `VALIDATION_ERROR` 400
  4. no serviço, `transfer()`: chave já usada → mesmos dados devolvem a transferência original, dados diferentes → `IDEMPOTENCY_KEY_CONFLICT` 409
  5. `fromAccountId` e `toAccountId` são UUID (`INVALID_ID` 400), origem existe e depois destino existe (`ACCOUNT_NOT_FOUND` 404), origem diferente do destino (`SAME_ACCOUNT` 422), `amountCents` inteiro seguro maior que zero (`INVALID_AMOUNT` 400), saldo da origem suficiente (`INSUFFICIENT_BALANCE` 422), destino não passa de 9007199254740991 (`BALANCE_LIMIT_EXCEEDED` 422, com BigInt)
  6. débito, crédito, gravação da transferência e do registro de idempotência, sem `await`.
  A checagem de conta encerrada caberia logo depois de `findAccountById` de origem e de destino (antes de `SAME_ACCOUNT`) ou logo antes de `INSUFFICIENT_BALANCE`; essa decisão é de design. Um reenvio idempotente (passo 4) volta antes de olhar o estado das contas, portanto reenviar uma transferência já concluída continua devolvendo 201 mesmo se a conta tiver sido encerrada depois.
- **Códigos de erro hoje** (`src/errors/domain-error.ts`, tipo `ErrorCode` e tabela `HTTP_STATUS_BY_CODE`): `INVALID_JSON` 400, `VALIDATION_ERROR` 400, `IDEMPOTENCY_KEY_REQUIRED` 400, `INVALID_ID` 400, `INVALID_AMOUNT` 400, `ACCOUNT_NOT_FOUND` 404, `TRANSFER_NOT_FOUND` 404, `NOT_FOUND` 404, `IDEMPOTENCY_KEY_CONFLICT` 409, `SAME_ACCOUNT` 422, `INSUFFICIENT_BALANCE` 422, `BALANCE_LIMIT_EXCEEDED` 422, `INTERNAL_ERROR` 500. Não existe código para conta encerrada nem para encerramento com saldo diferente de zero; a tabela é `Record<ErrorCode, number>`, então o compilador obriga a entrada de status de qualquer código novo. O mesmo conjunto está repetido no enum do schema `Error` do OpenAPI e na tabela de erros do README. Erros 422 já são usados para regras de negócio.
- **Criar conta e histórico**: `createAccount` valida nome (1 a 100 caracteres após `trim`, `VALIDATION_ERROR`) e depois saldo inicial inteiro seguro e não negativo (`INVALID_AMOUNT`); chama `addAccount`. `listAccountTransfers` (histórico) só exige que a conta exista (`ACCOUNT_NOT_FOUND`), logo funciona para conta encerrada se ela continuar no `Map`; o histórico depende de `listTransfers()` e não é afetado por contas. `GET /accounts` devolve todas as contas (`listAccounts`, sem filtro) e `GET /accounts/:id` devolve qualquer conta existente.
- **Como a UI usa as contas** (`public/app.js`): `loadAccounts()` faz `GET /accounts`, valida cada item com `isAccount` (exige `id`, `holderName` e `balanceCents` inteiro seguro; campos a mais passam), monta rótulos por `accountLabels` e preenche (a) a lista "Escolha a conta" com o botão "Usar esta conta" (`renderAccountsList`, que mostra todas as contas devolvidas), (b) os selects de origem e de destino (`renderSelects`, com `destinationAccounts` tirando só a origem do destino) e (c) o saldo. O saldo da origem e o "novo saldo" vêm da lista recarregada. O extrato usa `GET /accounts/:id/transfers` e mostra o nome do outro lado por `labelOf(otherId)`, que cai em "Conta não encontrada" quando o id não está na lista carregada: se a lista passar a esconder contas encerradas, o extrato de uma conta ativa que recebeu ou enviou para uma conta encerrada mostrará "Conta não encontrada". A UI já tem "sessão" em memória (`sessionAccount`, botão "Encerrar sessão", `data-nav="end"`), então o rótulo "Encerrar conta" fica próximo de "Encerrar sessão" no menu. Sem sessão, a tela inicial (`screen-start`) tem só "Iniciar" (`start-button`) e "Criar conta" (`start-create`); a tela "Criar conta" já trata o modo sem sessão (`updateCreateNav`, `createHome`), que é o modelo para uma opção sem sessão. Erros de transferência mapeiam por `TRANSFER_ERROR_SCENARIOS` (`INSUFFICIENT_BALANCE`→E4, `SAME_ACCOUNT`→E5, `ACCOUNT_NOT_FOUND`→E6, `BALANCE_LIMIT_EXCEEDED`→E7, qualquer outro código→E8 com a mensagem da API em `apiText`); um código novo de conta encerrada cairia em E8 com a mensagem da API, a menos que ganhe cenário próprio em `error-dialogs.js`.
- **Risks / follow-up**:
  - Os 3 pontos que repetem a lista de códigos (`domain-error.ts`, enum do OpenAPI, tabela do README) e o schema `Account` com `additionalProperties: false` precisam andar juntos.
  - A UI não filtra contas: sem mudança, contas encerradas apareceriam na escolha de conta e nos selects.
  - `resetAccountStore()` e os testes de serviço dependem de `SEED_ACCOUNTS`; um campo novo obrigatório em `Account` exige atualizar as 3 contas de exemplo e o `Account` criado em `account-creation-service.ts`.
  - Concorrência: `transfer()` e `createAccount` são síncronos, sem `await`; um serviço de encerramento síncrono que confira o saldo e marque a conta na mesma função mantém a atomicidade sem lock.
  - `README.md`: a seção "Interface web" está defasada e há lixo de codificação no fim; ao documentar o encerramento, avaliar corrigir os dois.
  - Esta varredura não leu `tests/web/`, `scripts/` e as configs; as conclusões sobre testes da UI e scripts vêm do store anterior.
