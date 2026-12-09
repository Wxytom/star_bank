# Rastreabilidade — verificação final

## Sources

- Saída de `aidlc engine sensor-traceability --stage build-and-test`
- [traceability](../code-generation/traceability.json), [code-generation-plan](../code-generation/code-generation-plan.md), [code-summary](../code-generation/code-summary.md), [test-results](test-results.md)

## Veredito

**PASS.** Os 26 requisitos (FR1.1 a FR6.4, com FR5.6, e NFR1 a NFR5) estão construídos; nada sem cobertura.

| Requisitos | Arquivo |
|---|---|
| FR1.1 | `src/models/account.ts` |
| FR1.2 | `src/services/account-service.ts` |
| FR2.1 a FR2.5, NFR3 | `src/services/account-closing-service.ts` |
| FR3.1, FR3.2 | `src/services/transfer-service.ts` |
| FR4.1, NFR4 | `src/services/account-closing-service.test.ts` |
| FR4.2, FR6.3 | `public/account-status.js` |
| FR5.1 | `public/index.html` |
| FR5.2, FR5.4, FR5.5, FR6.1, FR6.2 | `public/app.js` |
| FR5.3, FR6.4 | `public/error-dialogs.js` |
| FR5.6 | `public/app.js` (com `closeScreenState` de `public/account-status.js`) |
| NFR1 | `src/errors/domain-error.ts` |
| NFR2 | `docs/openapi.yaml` (e `README.md`) |
| NFR5 | `public/styles.css` |

## Onde foi verificado

- Backend: testes unitários e chamadas à API no ar.
- Interface: testes unitários das funções puras e conteúdo da página servida.
- Comportamento no navegador: não verificado num navegador real.

## Elementos sem cobertura

Nenhum.
