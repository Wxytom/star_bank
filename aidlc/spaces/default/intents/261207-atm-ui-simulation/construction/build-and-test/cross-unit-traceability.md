# Rastreabilidade — verificação final

## Sources

- Saída de `aidlc engine sensor-traceability --stage build-and-test`
- [traceability](../code-generation/traceability.json), [code-generation-plan](../code-generation/code-generation-plan.md), [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-summary](../code-generation/code-summary.md), [test-results](test-results.md)

## Veredito

**PASS.** Todos os 40 requisitos (FR1.1 a FR8.5, com FR5.7 a FR5.13 e FR7.3, e NFR1 a NFR9) estão construídos; nada sem cobertura nem repassado.

| Requisitos | Arquivo |
|---|---|
| FR1.1, FR1.2, FR2.2, FR3.1, NFR3 | `public/index.html` |
| FR2.1, FR2.3, FR3.2, FR4.1, FR5.1 a FR5.4, FR5.6 a FR5.13, FR6.2, FR7.1 a FR7.3, FR8.1, FR8.3, FR8.4, NFR1, NFR5 | `public/app.js` (a soma de FR5.7 em `public/amount-input.js`; o destino de FR5.1 em `public/transfer-accounts.js`) |
| FR8.2, FR8.5 | `public/error-dialogs.js` |
| FR5.5, FR6.1 | `public/atm-format.js` |
| NFR8 | `public/account-labels.js` |
| NFR2 | `public/api-client.js` (sem mudança) |
| NFR4, NFR7, NFR9 | `public/styles.css` (o favicon de NFR7 em `public/favicon.svg`) |
| NFR6 | `tests/web/atm-format.test.js` |

## Onde foi verificado

- FR5.5, FR6.1, FR5.7, FR5.1, NFR8, FR8.2 e FR8.5 (mapa de erros): testes unitários no Node.js.
- Conteúdo da página, ligação dos erros em `app.js` e as respostas `INSUFFICIENT_BALANCE`, `SAME_ACCOUNT`, `ACCOUNT_NOT_FOUND` e `VALIDATION_ERROR` da API: script contra a aplicação no ar.
- Comportamento e aparência no navegador: não verificados num navegador real; é a conferência manual pendente.

## Elementos sem cobertura

Nenhum.
