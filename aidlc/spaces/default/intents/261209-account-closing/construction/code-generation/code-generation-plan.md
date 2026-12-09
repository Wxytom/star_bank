# Plano de Geração de Código — Encerrar conta (Star Bank)

## Summary

- Builds: Step 11: menu da sessão de conta encerrada sem "Criar conta fictícia" (só saldo, extrato e encerrar sessão) e estado vazio na tela de encerramento sem contas ativas, com "Encerrar" desativado; Steps 1 a 10 já construídos
- Touches: `public/account-status.js`, `public/app.js` e `tests/web/account-status.test.js`; backend, API, OpenAPI e README sem mudança
- Tests: cerca de 3 testes unitários novos em `account-status.test.js` (opções do menu e estado vazio); os 27 do backend e os 48 da interface continuam passando; sem testes de integração nem de navegador

## Fontes

- [requirements](../../inception/requirements-analysis/requirements.md): FR1 a FR6, NFR1 a NFR5, suposições A1 a A6 aprovadas com os requisitos
- Código atual: [codekb](../../../../codekb/transferencias-api/) e [developer-scan](../../inception/reverse-engineering/developer-scan.md)
- Regras do projeto: formato `{ error, code }`, centavos inteiros, débito e crédito atômicos, dados fictícios e locais, testes unitários opcionais ao lado do código, sem testes de integração HTTP

## O que não muda

- Rotas, formatos e regras que já existem, salvo os campos novos de `Account` e a recusa nova em `POST /transfers`. `package.json`, `eslint.config.js`, `public/api-client.js`, `public/money.js`, `public/transfer-attempt.js`, `public/favicon.svg` e os testes existentes não mudam.
- No README, só a parte de API (rotas, campos e códigos de erro) muda; a seção "Interface web" e o texto solto no fim do arquivo ficam como estão.
- Sem commit e sem push.

## Passos

### Step 1 — Executor de testes (já existe)

- [x] Confirmar que a suíte do backend (`node --import tsx --test` com os 4 arquivos de `src/services/*.test.ts`) e a da interface (`node --test` com os 7 arquivos de `tests/web/`) passam antes de mudar o código, e registrar os comandos em [unit-test-instructions](unit-test-instructions.md).

### Step 2 — Modelo e códigos de erro: implementar (FR1.1, NFR1)

- [x] `src/models/account.ts`: dois campos novos em `Account`, pedidos por FR1.1: `status: "active" | "closed"` (tipo `AccountStatus` exportado) e `closedAt: string | null` (ISO 8601 em UTC, `null` enquanto ativa).
- [x] `src/models/seed-accounts.ts` e o objeto criado em `src/services/account-creation-service.ts`: as contas começam com `status: "active"` e `closedAt: null`.
- [x] `src/errors/domain-error.ts`: códigos novos em `ErrorCode` e em `HTTP_STATUS_BY_CODE`: `BALANCE_NOT_ZERO` (422), `ACCOUNT_ALREADY_CLOSED` (409) e `ACCOUNT_CLOSED` (422).

### Step 3 — Encerramento: implementar (FR2.1 a FR2.5)

- [x] `src/services/account-service.ts`: helper interno `markClosed(id, closedAt)`, que grava `status: "closed"` e `closedAt` na conta (cópia com spread, como `debit` e `credit`).
- [x] Novo `src/services/account-closing-service.ts`: `closeAccount(id)`, síncrono, na ordem de FR2.4: id não é UUID dá `INVALID_ID` ("O id informado não é um UUID válido."); conta inexistente dá `ACCOUNT_NOT_FOUND` ("Conta não encontrada."); já encerrada dá `ACCOUNT_ALREADY_CLOSED` ("Esta conta já está encerrada."); saldo diferente de zero dá `BALANCE_NOT_ZERO` ("A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar."); senão marca com a data do servidor e devolve a conta. Verificação e marcação na mesma função, sem `await` (FR2.5). Registra `console.log("Conta encerrada", { id })`; as recusas usam `console.warn`, como as outras operações inválidas.
- [x] Novo `src/controllers/account-closing-controller.ts` e rota em `src/routes/account-routes.ts`: `POST /accounts/:id/close`, sem corpo (corpo enviado é ignorado), responde `200` com a conta; os erros passam pelo middleware central e saem como `{ error, code }`.

### Step 4 — Transferências e histórico: implementar (FR3.1, FR3.2, FR4.1)

- [x] `src/services/transfer-service.ts`: logo depois de "conta de origem existe" e "conta de destino existe", e antes de `SAME_ACCOUNT`, recusar com `ACCOUNT_CLOSED` quando `from.status === "closed"` ("A conta de origem está encerrada.") ou `to.status === "closed"` ("A conta de destino está encerrada."). A recusa não muda saldos e não registra a chave. O reenvio idempotente, que volta antes dessas verificações, continua como está (FR3.2).
- [x] `src/services/history-service.ts`: sem mudança de regra; o extrato de conta encerrada continua funcionando porque a conta não sai do mapa (FR4.1).

### Step 5 — Backend: testes depois da implementação (NFR4)

- [x] Novo `src/services/account-closing-service.test.ts` (cerca de 4 testes): encerra conta com saldo zero (Carla Dias) e devolve `status: "closed"` com `closedAt`; recusa conta com saldo (Ana Souza) com `BALANCE_NOT_ZERO` sem mudar nada; recusa conta já encerrada com `ACCOUNT_ALREADY_CLOSED` mantendo o `closedAt` original; o extrato da conta encerrada continua listando as transferências antigas.
- [x] Em `src/services/transfer-service.test.ts`, um teste novo no fim, sem mudar os existentes: transferência com destino encerrado é recusada com `ACCOUNT_CLOSED` e nenhum saldo muda. Cada teste chama `resetAccountStore()` antes, como os atuais.
- [x] Rodar os comandos de [unit-test-instructions](unit-test-instructions.md).

### Step 6 — Documentação da API (NFR2)

- [x] `docs/openapi.yaml`: schema `Account` com `status` (enum `active`, `closed`) e `closedAt` (string date-time, nullable); nova operação `POST /accounts/{id}/close` com respostas 200 (`Account`), 400 `INVALID_ID`, 404 `ACCOUNT_NOT_FOUND`, 409 `ACCOUNT_ALREADY_CLOSED` e 422 `BALANCE_NOT_ZERO`, todas no schema `Error`; `POST /transfers` ganha a resposta 422 `ACCOUNT_CLOSED`; o enum `Error.code` ganha os três códigos novos.
- [x] `README.md`: na parte da API, a rota nova com um exemplo `curl`, os campos `status` e `closedAt`, a regra do saldo zero, o comportamento de conta já encerrada e as três linhas novas na tabela de erros. O resto do README não muda.

### Step 7 — Interface: estado das contas, implementar (FR4.2, FR6.1, FR6.3)

- [x] Novo `public/account-status.js`, funções puras: `isClosed(account)`; `activeAccounts(accounts)` (só as ativas, na ordem); `displayLabel(label, account)` (acrescenta " (encerrada)" ao rótulo de conta encerrada).
- [x] `public/app.js`: os rótulos de todas as telas passam por `displayLabel`, então no extrato a contraparte encerrada aparece como "Nome (encerrada)" e nunca como "Conta não encontrada" (FR4.2). As caixas de origem e destino da transferência usam `activeAccounts` antes de `destinationAccounts` (FR6.3). Na escolha de conta, cada encerrada ganha a etiqueta de texto "Encerrada" ao lado do rótulo; o botão continua "Usar esta conta" (FR6.1).

### Step 8 — Interface: encerrar conta, implementar (FR5.1 a FR5.5, FR6.2, FR6.4)

- [x] `public/index.html`: botão "Encerrar conta" na tela inicial (abaixo de "Criar conta") e no menu; nova tela `screen-close` com título "Encerrar conta", caixa `close-account` (só contas ativas), o saldo da conta escolhida, o botão "Encerrar" e os botões de navegação ("Voltar ao início" sem sessão; "Voltar ao menu" e "Encerrar sessão" com sessão), como na tela de criar conta. Novo `<dialog id="close-confirm-dialog">` com `role="alertdialog"`, o texto de FR5.2 e os botões "Confirmar encerramento" e "Cancelar". Todos com `data-testid`.
- [x] `public/app.js`: abrir a tela sem sessão ou com a conta da sessão já escolhida (FR5.1); "Encerrar" com saldo diferente de zero abre o popup de erro com a mensagem de saldo e não envia nada (FR5.3); com saldo zero abre a confirmação, e só "Confirmar encerramento" envia `POST /accounts/{id}/close`; "Cancelar" e Esc fecham sem enviar. A confirmação prende Tab e Shift+Tab e devolve o foco ao botão "Encerrar" (FR5.5). No sucesso, a tela mostra "Conta encerrada: <nome>." em `role="status"` e recarrega as contas (FR5.4). Erros da API e falha de comunicação vão para o popup de erro, com a lista recarregada (FR5.3).
- [x] `public/app.js`, sessão com conta encerrada (FR6.2): o menu esconde "Fazer transferência" e "Encerrar conta" e mostra "Conta encerrada: só consulta de saldo e extrato."; "Consultar saldo" e "Ver extrato" continuam. Se a conta da sessão for encerrada na tela de encerramento, a sessão continua nesse modo.
- [x] `public/error-dialogs.js`: cenários novos no mapa, com título "Não foi possível encerrar a conta": E17 saldo diferente de zero (verificação da interface ou `BALANCE_NOT_ZERO`), E18 `ACCOUNT_ALREADY_CLOSED`, E19 outro erro da API (texto da API), E20 falha de comunicação ("Não foi possível confirmar o encerramento. Confira a lista de contas antes de tentar de novo."); foco no botão "Encerrar". `ACCOUNT_CLOSED` numa transferência entra como E21 ("Não foi possível transferir", texto da API, foco na caixa de origem ou de destino, pela mensagem), e a lista de contas recarrega (FR6.4).
- [x] `public/styles.css`: etiqueta "Encerrada" em texto, com contraste de pelo menos 4,5:1; a tela nova e a confirmação no estilo das telas e do popup atuais; botões de 48 px; sem rolagem horizontal de 320 a 1280 px (NFR5).

### Step 9 — Interface: testes depois da implementação (NFR4)

- [x] Novo `tests/web/account-status.test.js` (cerca de 4 testes): `isClosed` para ativa e encerrada; `activeAccounts` tira as encerradas e mantém a ordem; `displayLabel` acrescenta " (encerrada)" só à encerrada. Em `tests/web/error-dialogs.test.js`, nenhum teste existente muda; se os cenários novos precisarem de teste, ficam num arquivo novo `tests/web/close-dialogs.test.js` (cerca de 2 testes: E17 com a mensagem de saldo e foco no "Encerrar"; E21 de destino com foco no destino).
- [x] Rodar os comandos de [unit-test-instructions](unit-test-instructions.md).

### Step 10 — Formatação, lint, build e conferência

- [x] Rodar `npx prettier --write` nos arquivos alterados e criados, `npm run lint`, `npm run build` e todos os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Atualizar `code-summary.md` e `traceability.json`.

### Step 11 — Correções pedidas no Build and Test (FR5.6, FR6.2)

Os Steps 1 a 10 continuam valendo; só a interface muda, e o backend, a API, o OpenAPI e o README ficam como estão.

- [x] `public/account-status.js`: duas funções puras novas. `sessionMenu(account)` devolve quais opções do menu aparecem: para conta ativa, todas; para conta encerrada, só `balance`, `history` e `end` (sem `transfer`, `close` e `create`). `closeScreenState(accounts)` devolve `{ empty: true }` quando não há conta ativa e `{ empty: false }` caso contrário.
- [x] `public/app.js`: o menu usa `sessionMenu`, então com conta encerrada na sessão também some "Criar conta fictícia" e ficam só "Consultar saldo", "Ver extrato" e "Encerrar sessão", com o aviso de FR6.2 (FR6.2). A tela de encerramento usa `closeScreenState`: sem contas ativas, a caixa fica vazia e desativada, "Encerrar" fica desativado e a tela mostra "Não há contas ativas para encerrar." em `role="status"`, sem popup; a mensagem some quando a lista recarrega com alguma conta ativa (FR5.6).
- [x] Testes depois da implementação, em `tests/web/account-status.test.js` (arquivo desta tarefa): `sessionMenu` de conta ativa traz as 6 opções; de conta encerrada traz só `balance`, `history` e `end`; `closeScreenState` com só encerradas ou lista vazia dá `empty: true`, e com uma ativa dá `empty: false` (cerca de 3 testes novos). Rodar os comandos de [unit-test-instructions](unit-test-instructions.md).
- [x] Rodar `npx prettier --write` nos arquivos alterados, `npm run lint`, `npm run build` e os comandos de [unit-test-instructions](unit-test-instructions.md), sem erros.
- [x] Atualizar `code-summary.md` e `traceability.json`.

## Rastreabilidade dos passos

| Step | Requisitos |
|---|---|
| 1 | NFR4 |
| 2 | FR1.1, NFR1 |
| 3 | FR1.2, FR2.1, FR2.2, FR2.3, FR2.4, FR2.5 |
| 4 | FR3.1, FR3.2, FR4.1 |
| 5 | NFR4 |
| 6 | NFR2 |
| 7 | FR4.2, FR6.1, FR6.3 |
| 8 | FR5.1, FR5.2, FR5.3, FR5.4, FR5.5, FR6.2, FR6.4, NFR5 |
| 9 | NFR4 |
| 10 | NFR3, NFR4 |
| 11 | FR5.6, FR6.2, NFR4 |

## Verificação manual

Com a aplicação local no ar: na tela inicial, "Encerrar conta"; escolher Ana Souza e ver a mensagem de saldo; escolher Carla Dias (saldo zero), confirmar e ver "Conta encerrada"; na escolha de conta, Carla com a etiqueta "Encerrada"; transferência sem Carla nas caixas; o extrato de Carla e o de Bruno mostrando "Carla Dias (encerrada)". Com curl: `POST /accounts/{id}/close` com saldo dá 422, de novo na encerrada dá 409, e `POST /transfers` para Carla dá 422 `ACCOUNT_CLOSED`.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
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
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
  "input_sha256": "sha256:b7d5d6bef76b0241e65c7db323c7c4080d9a42027312996e7bc3282f36c42ed1",
  "contract_sha256": "sha256:2d0a61796c6d8b42d556a2b0ce9a71dedafbdbd309ef4cca9df79ac9a9b92cb4"
}
```
