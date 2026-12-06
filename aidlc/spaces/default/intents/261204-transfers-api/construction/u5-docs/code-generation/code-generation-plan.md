# Plano de Geração de Código — U5 `u5-docs`

## Summary

- Builds: a documentação da API: `docs/openapi.yaml` (cópia fiel do contrato C1 a C3 com a nota sobre codificação percentual inválida) e o `README.md` em português, com instalação, endpoints, roteiro de curl em Bash e PowerShell, idempotência, interface web e testes opcionais
- Touches: novos `docs/openapi.yaml` e `README.md`; nenhum código de execução muda
- Tests: nenhum teste automatizado; a verificação é rodar o roteiro de curl do README contra a aplicação recém-iniciada e comparar a especificação com o contrato

## Fontes

- [functional-spec](../functional-design/functional-spec.md), [rules](../functional-design/rules.md) (BR1.1 a BR1.8 de U5), [entities](../functional-design/entities.md)
- [security-design](../nfr-design/security-design.md): exemplos em dois shells, centavos com valor em reais, idempotência, aviso de simulação
- [contract-summary](../../../inception/contract-design/contract-summary.md): bloco OpenAPI de C1, C2 e C3
- Código de U1 a U4: `package.json`, `src/server.ts`, `src/config/port.ts`, contas de exemplo em `src/services/account-service.ts`, linhas de console em `src/services/logger.ts`, `scripts/concurrency-check.ts`, comandos de teste em `construction/*/code-generation/unit-test-instructions.md`
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Passos

### Step 1 — Especificação OpenAPI (BR1.1 a BR1.4; US8.2)

- [x] `docs/openapi.yaml`: copiar o bloco YAML OpenAPI de C1, C2 e C3 de `contract-summary.md` sem mudar caminhos, operationId, x-owner-unit, parâmetros, corpos, esquemas, status nem códigos de erro, e acrescentar a `info.description` uma frase dizendo que um id com codificação percentual inválida no caminho (por exemplo `/transfers/%zz`) recebe 404 `NOT_FOUND`, como as rotas inexistentes.

### Step 2 — README (BR1.4 a BR1.8; US8.1)

- [x] `README.md`, em português, na estrutura de "Estrutura do README" do Design Funcional: aviso de simulação acadêmica local; requisitos (Node.js 22 ou mais novo); instalar e rodar (`npm install`, `npm run dev`, `npm run build` e `npm start`, `PORT` em Bash e em PowerShell, só `127.0.0.1`, dados em memória); contas de exemplo com UUID e saldo; tabela das sete operações com link para `docs/openapi.yaml`; formato de erro `{ error, code }`.
- [x] Roteiro numerado de curl, a partir da aplicação recém-iniciada, cada passo em Bash (`curl` com `-H "Content-Type: application/json" -d '...'`) e em PowerShell (`'...' | curl.exe ... -H "Content-Type: application/json" --data-binary '@-'`), com o status e um trecho do corpo esperados: listar contas, consultar Ana, criar a conta `Teste Docs`, transferir 2500 de Ana para Bruno, buscar essa transferência pelo id, ver o histórico de Bruno, listar todas as transferências, transferir de Carla (saldo 0) e receber 422 `INSUFFICIENT_BALANCE`. JSON só com caracteres ASCII.
- [x] Seção de idempotência: transferência com uma chave fixa de exemplo, reenvio idêntico (mesmo 201 e mesmo corpo), mesma chave com outro valor (409 `IDEMPOTENCY_KEY_CONFLICT`) e `GET /transfers` com uma só transferência dessa chave.
- [x] Seções de interface web (abrir `http://127.0.0.1:3000/`, seções Contas, Transferência e Histórico, valores em reais `123,45`, Chrome, Firefox e Edge, uso pelo teclado), de console do servidor (exemplo da linha `Transferência concluída`), de testes opcionais (comandos de U1 a U4 e `npm run check:concurrency` com a aplicação no ar, sem cobertura mínima nem CI) e de observações (a nota sobre codificação percentual inválida).

### Step 3 — Formatação e verificação

- [x] Rodar `npx prettier --write README.md docs/openapi.yaml` e `npm run lint`, sem erros.
- [x] Com a aplicação recém-iniciada (`npm run dev`), executar o roteiro de curl do README em ordem, no PowerShell com `curl.exe`, e conferir cada status e trecho de corpo; parar a aplicação ao final.
- [x] Comparar `docs/openapi.yaml` com o bloco do contrato: só a frase de `info.description` pode diferir.
- [x] Escrever `code-summary.md`, `source-manifest.json` e `traceability.json` deste Unit.

## Rastreabilidade dos passos

| Step | Histórias |
|---|---|
| 1 | US8.2 (AC8.2.1, AC8.2.2, AC8.2.3) |
| 2 | US8.1 (AC8.1.1, AC8.1.2, AC8.1.3) |
| 3 | US8.1 (AC8.1.2), US8.2 (AC8.2.1) |

## Verificação manual

Seguir "Como verificar" de [functional-spec](../functional-design/functional-spec.md): num clone novo, seguir só o README; rodar o roteiro de curl em Bash e em PowerShell; abrir `docs/openapi.yaml` num visualizador OpenAPI.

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
