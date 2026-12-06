# Plano de Geração de Código — U1 `u1-transfer-core` (walking skeleton)

## Summary

- Builds: o projeto Node.js com TypeScript e o skeleton da API: contas de exemplo, `GET /accounts`, `GET /accounts/{id}`, `POST /transfers` com idempotência e operação atômica, `GET /transfers`, pasta `public/`, 404 e tratamento central de erros
- Touches: `package.json`, `tsconfig.json`, `eslint.config.js`, `.vscode/settings.json`, `src/` (config, errors, models, services, http, controllers, routes, `app.ts`, `server.ts`), `public/`, `scripts/concurrency-check.ts`, e duas linhas novas no `.gitignore`
- Tests: 2 arquivos de testes unitários opcionais com `node:test` (cerca de 9 testes) para as regras centrais de contas e transferências; sem testes de integração HTTP

## Fontes

- [functional-spec](../functional-design/functional-spec.md), [rules](../functional-design/rules.md) (BR1.1 a BR4.5), [entities](../functional-design/entities.md)
- [security-design](../nfr-design/security-design.md), [scalability-design](../nfr-design/scalability-design.md), [reliability-design](../nfr-design/reliability-design.md), [observability-design](../nfr-design/observability-design.md), [performance-design](../nfr-design/performance-design.md), [logical-components](../nfr-design/logical-components.md)
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): Node.js 22, TypeScript `strict`, Express, `tsx`, `node:test`, ESLint, Prettier
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C4, C5, C6 e `u1-http-shared`
- [unit-of-work](../../../inception/units-generation/unit-of-work.md) e [unit-of-work-dependency](../../../inception/units-generation/unit-of-work-dependency.md) (roteiro curl do skeleton)
- Práticas da equipe em `memory/team.md`: testes unitários simples e opcionais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Mudança pedida na revisão do plano

A pessoa pediu: remover `app.test.ts` e os testes de integração HTTP; manter só um conjunto pequeno e opcional de testes unitários das regras centrais, sem cobertura mínima; sem CI; não alterar o restante do plano; manter `node_modules/` e `dist/` no `.gitignore`. Por isso, os testes ficam só nos Steps 6 e 8 (contas e transferências), e os demais passos não têm teste próprio.

## Pré-requisito

O comando `node` não foi encontrado nesta máquina. Antes do Step 1, o Node.js 22 LTS ou mais novo precisa estar instalado e no PATH, com o `npm` que vem com ele. O build não começa sem isso.

## Passos

### Step 1 — Estrutura do projeto e configuração (US5.1, NFR6)

- [x] Criar `package.json` (`"type": "module"`, `"engines": { "node": ">=22" }`) com os scripts `build` (`tsc`), `start` (`node dist/server.js`), `dev` (`tsx src/server.ts`), `lint` (`eslint .`), `format` (`prettier --write .`) e `check:concurrency` (`tsx scripts/concurrency-check.ts`).
- [x] Instalar com `npm install`: `express`; e, como dependências de desenvolvimento, `typescript`, `tsx`, `@types/node`, `@types/express`, `eslint`, `@eslint/js`, `typescript-eslint` e `prettier`.
- [x] Criar `tsconfig.json` com `strict: true`, `module` e `moduleResolution` `NodeNext`, `target` `ES2022`, `rootDir` `src` e `outDir` `dist`.
- [x] Criar `eslint.config.js` com `@eslint/js` recomendado e `typescript-eslint` recomendado, ignorando `dist/` e `node_modules/`.
- [x] Prettier com os defaults: nenhum arquivo de configuração de estilo.
- [x] Criar `.vscode/settings.json` com formatação ao salvar usando o Prettier (prática da equipe).
- [x] Acrescentar `node_modules/` e `dist/` ao `.gitignore`, fora do bloco do AI-DLC. É a única mudança em um arquivo que já existia: sem ela, as dependências e o código compilado entrariam no repositório.

### Step 2 — Executor dos testes opcionais (NFR7.1)

- [x] Confirmar que `node --import tsx --test` roda arquivos `.test.ts` sem configuração extra; nenhuma dependência de teste além do `tsx`.
- [x] Registrar o comando exato do Unit em [unit-test-instructions](unit-test-instructions.md).

### Step 3 — Modelos e erros de domínio: implementar (BR1.1, BR4.1; US6.1, US5.1)

- [x] `src/errors/domain-error.ts`: tipo `ErrorCode` (os 13 códigos de `u1-http-shared`), classe `DomainError` com `code` e mensagem em português, e a tabela de código para status HTTP do contrato.
- [x] `src/models/account.ts`: interface `Account` (`id`, `holderName`, `balanceCents`, `createdAt`), como em [entities](../functional-design/entities.md) e C4.
- [x] `src/models/transfer.ts`: interface `Transfer` (`id`, `fromAccountId`, `toAccountId`, `amountCents`, `createdAt`) e o registro interno com `insertionOrder`, que nunca sai na resposta.
- [x] `src/models/idempotency-record.ts`: `IdempotencyRecord` (`key`, `fromAccountId`, `toAccountId`, `amountCents`, `transferId`).
- [x] `src/models/seed-accounts.ts`: as três contas de exemplo com os UUIDs e o `createdAt` fixos de [entities](../functional-design/entities.md).

### Step 4 — Armazenamento e contas: implementar (BR1.1 a BR1.4; US1.2, US1.3, US6.1)

- [x] `src/services/uuid.ts`: `isUuid` (8-4-4-4-12 em hexadecimal, maiúsculas ou minúsculas) e `normalizeId` (minúsculas). [security-design]
- [x] `src/services/account-service.ts`: mapa em memória indexado pelo UUID em minúsculas, carregado com as contas de exemplo; `findAccountById`, `listAccounts` (por `createdAt` crescente e UUID crescente), `addAccount` (só guarda, contrato C4) e os helpers internos `debit` e `credit`, usados só pelo serviço de transferências.

### Step 5 — Contas: testes unitários opcionais depois da implementação

- [x] `src/services/account-service.test.ts` (3 a 4 testes): contas de exemplo carregadas; ordem da listagem com desempate pelo UUID; busca com UUID em maiúsculas; conta inexistente.
- [x] Rodar o comando do Unit.

### Step 6 — Transferências: implementar (BR2.4 a BR2.13, BR3.1, BR3.2, BR4.5; US2.1, US3.1, US4.1, US5.2)

- [x] `src/services/logger.ts`: `logTransferCompleted` (`console.log`) e `logTransferRefused` (`console.warn`) com a lista fechada de [observability-design](../nfr-design/observability-design.md), textos cortados em 100 caracteres, sem a `Idempotency-Key`.
- [x] `src/services/transfer-service.ts`: `transfer(input)` como uma única função síncrona, sem `await`, que faz os passos 4 a 6 de FR2.9: consulta a chave e compara os dados com os IDs em minúsculas (resposta original ou `IDEMPOTENCY_KEY_CONFLICT`); valida o formato dos IDs do corpo (`INVALID_ID`), contas (`ACCOUNT_NOT_FOUND`), mesma conta (`SAME_ACCOUNT`), valor (`INVALID_AMOUNT`), saldo (`INSUFFICIENT_BALANCE`) e limite do destino com `BigInt` (`BALANCE_LIMIT_EXCEEDED`); gera UUID com `crypto.randomUUID`, `createdAt` e o próximo `insertionOrder`; só então debita, credita, grava a transferência e registra a chave. Também `findTransferById` e `listTransfers` (por `createdAt` decrescente e `insertionOrder` decrescente), do contrato C5.

### Step 7 — Transferências: testes unitários opcionais depois da implementação

- [x] `src/services/transfer-service.test.ts` (5 a 6 testes): transferência concluída muda os dois saldos e aparece no histórico; reenvio com os mesmos dados devolve a original sem mudar saldos; reenvio com outros dados dá conflito; ordem de FR2.9 (`SAME_ACCOUNT` antes de `INSUFFICIENT_BALANCE`); recusa não muda saldos nem registra a chave; limite do destino com valores perto de `Number.MAX_SAFE_INTEGER`.
- [x] Rodar o comando do Unit.

### Step 8 — Camada HTTP: implementar (BR2.1 a BR2.3, BR1.3, BR4.1 a BR4.4; US1.2, US1.3, US2.1, US3.1, US4.1, US5.1)

- [x] `src/http/shared.ts` (contrato `u1-http-shared`): `validateFields`, `parseIdParam`, `toHttpError`, `jsonBody()` (leitor do Express só para as rotas `POST`, limite de 100 kB, `strict: false` para que `123` e `null` caiam em `VALIDATION_ERROR`, e exigência de `Content-Type: application/json`), e a reexportação do tipo `Router` do Express para U2 e U3.
- [x] `src/controllers/account-controller.ts` e `src/controllers/transfer-controller.ts`: leem e validam a entrada (passos 1 a 3, `Idempotency-Key` de 1 a 255 caracteres) e chamam os serviços.
- [x] `src/routes/core-routes.ts`: `registerCoreRoutes(router)` com `GET /accounts`, `GET /accounts/:id`, `POST /transfers` e `GET /transfers`.
- [x] `src/app.ts`: `createApp()` monta, nesta ordem, as rotas da API de U1, o ponto onde U2 e U3 vão chamar `registerAccountRoutes` e `registerHistoryRoutes`, a pasta `public/`, o 404 `NOT_FOUND` e o tratamento central de erros. O tratamento central converte os erros da leitura em `INVALID_JSON`, os erros de domínio no corpo `{ error, code }`, o resto em 500 `INTERNAL_ERROR` com a causa em `console.error`, e escreve a linha de recusa de `POST /transfers` com os campos do corpo já lido. Nenhum cabeçalho CORS.
- [x] `src/config/port.ts`: `parsePort` (inteiro de 1 a 65535; senão erro).
- [x] `src/server.ts`: lê `PORT` (ou 3000), escuta em `127.0.0.1`, registra a linha de servidor no ar; com `PORT` inválida ou porta em uso, `console.error` e saída com código 1.
- [x] `public/.gitkeep`: a pasta estática começa vazia, até o U4.

### Step 9 — Roteiro de envios simultâneos (US5.2, NFR4.2, NFR4.4)

- [x] `scripts/concurrency-check.ts`: contra a API rodando em `127.0.0.1`, lê as contas e soma os saldos com `BigInt`, dispara 100 `POST /transfers` ao mesmo tempo entre as contas de exemplo, cada um com uma chave diferente, conta as respostas 201, lê as contas e o histórico de novo e mostra: soma antes e depois, nenhum saldo negativo, transferências novas igual a respostas 201, e o tempo total. É um apoio de verificação manual, não um teste automatizado.

### Step 10 — Build e documentação do Unit

- [x] Rodar `npm run build` e `npm run lint` sem erros.
- [x] Escrever `code-summary.md`, `source-manifest.json` e `traceability.json` deste Unit. O README e o OpenAPI do repositório são do U5.

## Rastreabilidade dos passos

| Step | Histórias |
|---|---|
| 1, 2 | US5.1 (base), NFR6, NFR7 |
| 3 | US6.1, US5.1 |
| 4, 5 | US1.2, US1.3, US6.1 |
| 6, 7 | US2.1, US3.1, US4.1, US5.2 |
| 8 | US1.2, US1.3, US2.1, US3.1, US4.1, US5.1 |
| 9 | US5.2 |

## Verificação manual do skeleton

Depois do build, com `npm run dev`, os 6 passos curl de [unit-of-work-dependency](../../../inception/units-generation/unit-of-work-dependency.md) em `http://127.0.0.1:3000`, seguidos de `npm run check:concurrency`. É a validação principal do U1; os testes unitários são opcionais.

## Ponto para a sua decisão

- **Cobertura mínima e CI.** O escopo `feature` acrescenta um piso de 80% de cobertura de linhas e testes em CI antes do merge. A prática da equipe diz que não há cobertura mínima nem CI. Este plano não muda nenhum desses dois: a decisão sobre o piso e o CI fica com você no Build and Test e no CI Pipeline.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.",
  "scope": "feature",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: o desenvolvedor escolheu test-after \"pela simplicidade\" na entrevista (Q1, opção A). Não há código nem testes anteriores no repositório que indiquem outra metodologia.\n- **Ordering**: Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.\n- Testes são unitários, simples e opcionais, e servem de exemplo das regras de negócio. Testes de integração HTTP ficam fora do escopo inicial.\n- Não há cobertura mínima. Testes e cobertura são desejáveis, mas não condicionam a conclusão da entrega.\n- Não há CI nem GitHub Actions. Rodar testes localmente é opcional.\n- Nenhuma ferramenta de testes é obrigatória. Jest é apenas uma sugestão, a ser decidida na etapa de arquitetura ou em Construction.\n- Os arquivos de teste, quando existirem, ficam ao lado do código (por exemplo, `transfer-service.test.ts`).\n- Os dados de teste são fixtures fixas, em JSON simples e determinístico.\n- A validação principal é manual, com Postman ou curl."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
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
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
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
  "input_sha256": "sha256:54bbf327e750672b55d2a48e3cf4bb55a8789e2c2c6d2723656c87d296f86e34",
  "contract_sha256": "sha256:beb089d3101495b8e9eb788fd76259f386a01705d00a1986e6600b893f63b597"
}
```
