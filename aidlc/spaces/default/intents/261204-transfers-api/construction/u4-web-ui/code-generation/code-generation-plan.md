# Plano de Geração de Código — U4 `u4-web-ui`

## Summary

- Builds: a interface web de página única em `public/` (contas, transferência e histórico), com conversão de reais para centavos sem ponto flutuante, `Idempotency-Key` reutilizada só após falha de comunicação, tempo limite de 10 segundos e estados de carregando, vazio e erro
- Touches: novos `public/index.html`, `public/styles.css`, `public/app.js`, `public/api-client.js`, `public/money.js` e `public/transfer-attempt.js`; novos testes em `tests/web/`; em `eslint.config.js` (U1), um bloco de globais para `public/` e `tests/web/`
- Tests: 2 arquivos de testes unitários opcionais com `node:test` (cerca de 12 testes) da conversão de valores e da regra da chave; sem testes de integração HTTP nem de navegador

## Fontes

- [functional-spec](../functional-design/functional-spec.md) (regras UI1 a UI10 e fluxos), [frontend-components](../functional-design/frontend-components.md)
- [security-design](../nfr-design/security-design.md), [performance-design](../nfr-design/performance-design.md), [logical-components](../nfr-design/logical-components.md)
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): NFR6.12, NFR6.13, NFR7.4
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2, C3 e C6
- Código aprovado de U1 a U3: `src/app.ts` serve `public/` no mesmo endereço; `src/http/shared.ts` exige `Content-Type: application/json` nos `POST`; `eslint.config.js`
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Passos

### Step 1 — Regras sem página: implementar (UI1, UI2, UI7; US7.1, US7.4)

- [x] `public/money.js`: `parseReaisToCents(texto, { allowZero })` remove os espaços das pontas, confere `^[0-9]+(,[0-9]{1,2})?$`, calcula os centavos em `BigInt`, recusa acima de `9007199254740991n` e, com `allowZero` falso, recusa zero; devolve `{ ok: true, cents }` (número) ou `{ ok: false, code: "INVALID_AMOUNT" }`. `formatCents(centavos)` devolve `R$ 1.234,56` a partir do inteiro, com `BigInt`, sem ponto flutuante.
- [x] `public/transfer-attempt.js`: `createTransferAttempts()` devolve um objeto com `keyFor({ fromAccountId, toAccountId, amountCents })`, que reutiliza a chave só se os três dados forem iguais aos da tentativa guardada e ela tiver terminado em falha de comunicação, senão gera outra com `crypto.randomUUID()`; `markDefinitive()` e `markCommunicationFailure()` registram o fim da tentativa. Tudo só em memória.

### Step 2 — Regras sem página: testes unitários opcionais depois da implementação

- [x] `tests/web/money.test.js` (cerca de 8 testes): aceitos `123`, `123,4`, `123,45`, ` 007 ` (700) e `0,50`; recusados vazio, `,50`, `123,`, `1,234`, `1.000`, `R$ 10`, `1 0`, `-5` e acima do limite; zero aceito com `allowZero` e recusado sem ele (`0`, `00`, `0,0`); `formatCents` de `0`, `5`, `12345`, `100000` e `9007199254740991`.
- [x] `tests/web/transfer-attempt.test.js` (cerca de 4 testes): primeira chave nova; mesma chave após falha de comunicação com os mesmos dados; chave nova se um dado muda; chave nova após resposta definitiva.
- [x] Rodar o comando do Unit.

### Step 3 — Cliente da API: implementar (UI3; US7.1 a US7.4)

- [x] `public/api-client.js`: `request(método, caminho, { body, idempotencyKey })` aceita só caminhos que começam com `/`; envia `Content-Type: application/json` e `JSON.stringify(body)` quando há corpo e `Idempotency-Key` quando informada; usa `AbortController` com 10 segundos, cancelando o cronômetro só depois de ler o corpo; devolve `{ kind: "success", status, data }`, `{ kind: "api-error", status, error, code }` ou `{ kind: "communication-failure" }`, conforme UI3.

### Step 4 — Página: implementar (UI4 a UI6, UI8 a UI10; US7.1 a US7.4)

- [x] `public/index.html`: página única em português com as seções Contas (lista e formulário Criar conta), Transferência (duas caixas de seleção, valor e botão) e Histórico; rótulos visíveis, áreas de mensagem com `aria-live` e `<script type="module" src="app.js">`.
- [x] `public/styles.css`: estilo mínimo e legível, sem depender de cor para informar estado.
- [x] `public/app.js`: carrega as contas e monta a lista (nome, início do UUID, saldo em reais, botão "Ver histórico de [nome]"); liga os formulários de criação e transferência com UI1, UI5, UI6, UI7 e UI10; abre o histórico com "Enviada para" ou "Recebida de", o nome da outra conta, o valor e a data no fuso do navegador; descarta respostas antigas (UI8); recarrega lista e histórico depois de sucesso; insere todo texto da API com `textContent`, `new Option` ou `setAttribute`, nunca com `innerHTML`.

### Step 5 — Configuração e build

- [x] `eslint.config.js`: acrescentar um bloco para `public/**/*.js` e `tests/web/**/*.js` só com `languageOptions.globals` dos globais do navegador e do Node que o código usar, sem pacote novo. É a única mudança num arquivo de U1.
- [x] Rodar o Prettier só nos arquivos novos e no `eslint.config.js`, e depois `npm run build`, `npm run lint` e o comando do Unit, sem erros.
- [x] Escrever `code-summary.md`, `source-manifest.json` e `traceability.json` deste Unit.

## Rastreabilidade dos passos

| Step | Histórias |
|---|---|
| 1, 2 | US7.1 (AC7.1.1 a AC7.1.4); US7.2 (AC7.2.1); US7.3 (AC7.3.1); US7.4 (AC7.4.1, AC7.4.3 a AC7.4.6, AC7.4.8) |
| 3 | US7.2 (AC7.2.3, AC7.2.4); US7.3 (AC7.3.4); US7.4 (AC7.4.3, AC7.4.4) |
| 4 | US7.1 (AC7.1.5, AC7.1.6); US7.2 (AC7.2.2); US7.3 (AC7.3.2, AC7.3.3); US7.4 (AC7.4.2, AC7.4.7, AC7.4.9) |

## Verificação manual

Com `npm run dev`, abrir `http://127.0.0.1:3000/` no Chrome, no Firefox e no Edge e seguir "Como verificar" de [functional-spec](../functional-design/functional-spec.md), incluindo o tempo limite com a limitação de rede e o uso só pelo teclado.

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
