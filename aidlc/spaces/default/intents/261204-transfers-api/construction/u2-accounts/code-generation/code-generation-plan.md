# Plano de Geração de Código — U2 `u2-accounts`

## Summary

- Builds: a criação de contas, `POST /accounts`, com a ordem de C2 (JSON, campos, nome, saldo inicial), UUID novo e `createdAt` real, guardando com `addAccount` de U1
- Touches: novos `src/services/account-creation-service.ts`, `src/controllers/account-creation-controller.ts` e `src/routes/account-routes.ts`; uma linha nova em `src/app.ts` (U1) para chamar `registerAccountRoutes`
- Tests: 1 arquivo de testes unitários opcionais com `node:test` (cerca de 6 testes) das regras de criação; sem testes de integração HTTP

## Fontes

- [functional-spec](../functional-design/functional-spec.md), [rules](../functional-design/rules.md) (BR1.1 a BR1.7 de U2), [entities](../functional-design/entities.md)
- [security-design](../nfr-design/security-design.md), [scalability-design](../nfr-design/scalability-design.md), [reliability-design](../nfr-design/reliability-design.md), [logical-components](../nfr-design/logical-components.md)
- [contract-summary](../../../inception/contract-design/contract-summary.md): C2, C4 e `u1-http-shared`
- Código aprovado de U1: `src/http/shared.ts` (`jsonBody`, `validateFields`, `DomainError`), `src/services/account-service.ts` (`addAccount`, `resetAccountStore`), `src/app.ts` (ponto de registro)
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Passos

### Step 1 — Serviço de criação: implementar (BR1.3 a BR1.7; US1.1, US6.1)

- [x] `src/services/account-creation-service.ts`: `createAccount({ holderName, initialBalanceCents })` como função síncrona, sem `await`. Remove os espaços das pontas do nome; nome vazio ou com mais de 100 caracteres (`length`) lança `DomainError` `VALIDATION_ERROR` nomeando `holderName`; saldo que não é inteiro seguro ou é negativo lança `INVALID_AMOUNT` (`-0` é guardado como `0`); gera o id com `crypto.randomUUID()` e o `createdAt` com `new Date().toISOString()`; chama `addAccount` e devolve a conta.

### Step 2 — Serviço de criação: testes unitários opcionais depois da implementação

- [x] `src/services/account-creation-service.test.ts` (cerca de 6 testes): conta válida com UUID novo, saldo e `createdAt` real, e presente em `listAccounts`; nome repetido gera outra conta; nome só com espaços e nome com 101 caracteres dão `VALIDATION_ERROR`; saldo `10.5`, `-1` e acima do limite dão `INVALID_AMOUNT`; saldo `0` é aceito; uma recusa não acrescenta conta.
- [x] Rodar o comando do Unit.

### Step 3 — Camada HTTP: implementar (BR1.1, BR1.2, BR1.5; US1.1)

- [x] `src/controllers/account-creation-controller.ts`: lê `req.body` já lido por `jsonBody()`, chama `validateFields(body, { holderName: "string", initialBalanceCents: "number" })`, chama `createAccount` e responde `201` com a conta.
- [x] `src/routes/account-routes.ts`: `registerAccountRoutes(router)` registra `POST /accounts` com `jsonBody()` e o controlador.
- [x] `src/app.ts`: substituir o comentário do ponto de registro por `registerAccountRoutes(api)`. É a única mudança num arquivo de U1, prevista no contrato `u1-http-shared`.

### Step 4 — Build e documentação do Unit

- [x] Rodar `npm run build` e `npm run lint` sem erros.
- [x] Escrever `code-summary.md`, `source-manifest.json` e `traceability.json` deste Unit.

## Rastreabilidade dos passos

| Step | Histórias |
|---|---|
| 1, 2 | US1.1; AC1.2.2, AC2.1.9, AC2.1.14, AC6.1.3, AC6.1.6 |
| 3 | US1.1 |

## Verificação manual

Com `npm run dev`, em `http://127.0.0.1:3000` (no PowerShell, `curl.exe`), os passos de "Como verificar" de [functional-spec](../functional-design/functional-spec.md), incluindo o cabeçalho `Idempotency-Key` na transferência de AC2.1.9.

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
    },
    {
      "layer": "project",
      "text": "- ALWAYS seguir nos planos de código a prática de testes aprovada: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI (learned 2026-12-05)"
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
  "input_sha256": "sha256:57ed268a6dd2617247c832cc53b382da2991fcecfcbd54823fe9a1b9cdd3eca6",
  "contract_sha256": "sha256:c8fd1ca2daadcf11296513e37792231b001d3163da904b6b9580e8c6e47a63d7"
}
```
