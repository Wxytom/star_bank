# Rastreabilidade entre Units — verificação final

## Sources

- Saída de `aidlc engine sensor-traceability --stage build-and-test` (2026-12-05T19:00:12Z)
- `traceability.json`, [code-summary](../u1-transfer-core/code-generation/code-summary.md) e [code-generation-plan](../u1-transfer-core/code-generation/code-generation-plan.md) de cada Unit, com suas [unit-test-instructions](../u1-transfer-core/code-generation/unit-test-instructions.md)
- [test-results](test-results.md)

## Veredito

**PASS.** Nenhum requisito ou critério de aceitação sem cobertura e nenhum critério repassado de uma Unit para outra sem ser construído (`uncovered` e `handed_off` vazios).

## Requisitos funcionais

| ID | Coberto | Critérios | Units |
|---|---|---|---|
| FR1.1 a FR1.3, FR1.6 | Sim | AC1.1.1 a AC1.1.9 | U2 |
| FR1.4 | Sim | AC1.2.1 a AC1.2.3 | U1, U2 |
| FR1.5 | Sim | AC1.3.1 a AC1.3.3 | U1 |
| FR1.7 | Sim | AC1.3.x, AC2.1.x, AC4.2.x | U1, U3 |
| FR2.1 a FR2.9 | Sim | AC2.1.1 a AC2.1.17 (FR2.7 também AC5.2.1 a AC5.2.3) | U1, U2 |
| FR3.1 a FR3.5 | Sim | AC3.1.1 a AC3.1.8 | U1 |
| FR4.1 | Sim | AC4.1.1 a AC4.1.3 | U1 |
| FR4.2 | Sim | AC4.2.1 a AC4.2.3 | U3 |
| FR4.3 | Sim | AC4.3.1 a AC4.3.4 | U3 |
| FR4.4 | Sim | AC4.1.x, AC4.3.x | U1, U3 |
| FR5.1 a FR5.5 | Sim | AC5.1.1 a AC5.1.6 | U1 |
| FR6.1 a FR6.3 | Sim | AC6.1.1 a AC6.1.6 | U1, U2 |
| FR7.1 a FR7.11 | Sim | AC7.1.x, AC7.2.x, AC7.3.x, AC7.4.x | U4 |
| FR8.1 | Sim | AC8.1.1 a AC8.1.3 | U5 |
| FR8.2 | Sim | AC8.2.1 a AC8.2.3 | U5 |

## Requisitos não funcionais

| ID | Coberto | Detalhado em |
|---|---|---|
| NFR1 | Sim | U1 (NFR1.1 a NFR1.4), U2 (NFR1.6, NFR1.7), U3 (NFR1.8 a NFR1.10), U4 (NFR1.11 a NFR1.15), U5 (NFR1.16) |
| NFR2 | Sim | NFR2.1 (U1) a NFR2.5 (U5) |
| NFR3 | Sim | NFR3.1, NFR3.2 (U1), NFR3.3 (U2), NFR3.4 (U3), NFR3.5 (U4), NFR3.6 (U5) |
| NFR4 | Sim | NFR4.1 a NFR4.5 (U1), NFR4.6, NFR4.7 (U2), NFR4.8 a NFR4.10 (U3), NFR4.11 (U4), NFR4.12 (U5) |
| NFR5 | Sim | NFR5.1 a NFR5.3 (U1), NFR5.4 a NFR5.6 (U2), NFR5.7, NFR5.8 (U3), NFR5.9, NFR5.10 (U4), NFR5.11 (U5) |
| NFR6 | Sim | NFR6.10, NFR6.11 (U3), NFR6.12, NFR6.13 (U4), NFR6.14, NFR6.15 (U5) |
| NFR7 | Sim | NFR7.3 (U3), NFR7.4 (U4), NFR7.5 (U5) |
| NFR8 | Sim | NFR8.2, NFR8.3 (U1), NFR8.7 (U3), NFR8.8 (U4), NFR8.9 (U5) |
| NFR9 | Sim | NFR9.1, NFR9.2 (U4), NFR9.3 (U5) |

## Critérios de aceitação por arquivo

| Critérios | Unit | Arquivo |
|---|---|---|
| AC1.1.1, AC1.1.2, AC1.1.3, AC1.1.4, AC1.1.6 a AC1.1.9, AC6.1.6 | U2 | `src/services/account-creation-service.ts` |
| AC1.1.5 | U2 | `src/controllers/account-creation-controller.ts` |
| AC1.2.1, AC1.2.2, AC6.1.3 | U1 (e U2 em AC1.2.2 e AC6.1.3) | `src/services/account-service.ts` |
| AC1.2.3 | U1 | `src/services/account-service.test.ts` |
| AC1.3.1, AC1.3.2 | U1 | `src/controllers/account-controller.ts` |
| AC1.3.3, AC2.1.2, AC5.1.3, AC5.1.4, AC5.1.6 | U1 | `src/http/shared.ts` |
| AC2.1.1, AC2.1.3 a AC2.1.7, AC2.1.9, AC2.1.11, AC2.1.13 a AC2.1.17, AC3.1.4, AC3.1.6 a AC3.1.8, AC4.1.1 a AC4.1.3 | U1 (e U2 em AC2.1.9 e AC2.1.14) | `src/services/transfer-service.ts` |
| AC2.1.8, AC2.1.10, AC2.1.12, AC3.1.3, AC3.1.5 | U1 | `src/services/transfer-service.test.ts` |
| AC3.1.1, AC3.1.2 | U1 | `src/controllers/transfer-controller.ts` |
| AC4.2.1, AC4.2.2, AC4.3.1 a AC4.3.3 | U3 | `src/services/history-service.ts` |
| AC4.2.3, AC4.3.4 | U3 | `src/controllers/history-controller.ts` |
| AC5.1.1, AC5.1.2, AC5.1.5 | U1 | `src/app.ts` |
| AC5.2.1 a AC5.2.3 | U1 | `scripts/concurrency-check.ts` |
| AC6.1.1, AC6.1.2, AC6.1.5 | U1 | `src/models/seed-accounts.ts` |
| AC6.1.4 | U1 | `src/server.ts` |
| AC7.1.1, AC7.1.2, AC7.1.4, AC7.2.1, AC7.3.1, AC7.4.1, AC7.4.8 | U4 | `public/money.js` |
| AC7.1.3, AC7.1.5, AC7.2.2, AC7.3.2, AC7.3.3, AC7.4.2, AC7.4.7 | U4 | `public/app.js` |
| AC7.2.3, AC7.2.4, AC7.3.4, AC7.4.3 | U4 | `public/api-client.js` |
| AC7.4.4 a AC7.4.6 | U4 | `public/transfer-attempt.js` |
| AC7.1.6, AC7.4.9 | U4 | `public/index.html` |
| AC8.1.1 a AC8.1.3 | U5 | `README.md` |
| AC8.2.1 a AC8.2.3 | U5 | `docs/openapi.yaml` |

## Onde cada critério foi verificado

- Os critérios da API (AC1.x a AC6.x) foram verificados contra a aplicação real nas 42 verificações de integração e no roteiro do README; AC5.2.x pelo `npm run check:concurrency`.
- Os critérios da interface (AC7.x) estão construídos nos arquivos acima. Só AC7.1.1, AC7.1.4, AC7.2.1, AC7.3.1, AC7.4.1, AC7.4.4 a AC7.4.6 e AC7.4.8 têm testes, que rodam no Node.js. O comportamento na página não foi verificado num navegador real.
- AC8.x: documentação conferida pelo Prettier e pelo roteiro do README em PowerShell.

## Elementos sem cobertura

Nenhum.
