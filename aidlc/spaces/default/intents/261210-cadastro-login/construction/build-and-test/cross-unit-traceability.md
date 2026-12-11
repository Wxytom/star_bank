# Rastreabilidade final

**Veredito:** passa, com dois IDs fora da conta da ferramenta.

A ferramenta de rastreabilidade contou 48 dos 50 IDs construídos, cada um com o arquivo de código ou de teste que o atende (`construction/code-generation/traceability.json`). Ela marcou dois IDs como não cobertos: FR9.6 e NFR6.

- Os dois são verificações, não código.
- A Geração de Código os deixou como `Deferred` para esta etapa.
- Esta etapa os verificou, como mostra a tabela abaixo.
- A ferramenta só conta arquivos de código, então eles continuam aparecendo como não cobertos. Isto é um achado para a aprovação.

| ID | Etapa | Evidência | Situação |
|---|---|---|---|
| FR9.6 | Build and Test | `test-results.md`: 170 testes unitários, 80 verificações por HTTP, 51 no Edge headless, roteiro de concorrência, reinício e falha de inicialização | verificado |
| NFR6 | Build and Test | `test-results.md`, seção do navegador: rolagem de 320 a 1280 px, alvos de 48 px, anel de foco, movimento reduzido, contraste, encerramento e idempotência | verificado |

## Cobertura por grupo

Todos os IDs abaixo foram construídos na Geração de Código. Não há Units, só a aplicação inteira.

| Grupo | IDs | Onde |
|---|---|---|
| Armazenamento | FR1.1, FR1.2 | `src/services/account-service.ts` |
| Cadastro | FR2.1 a FR2.8 | `src/services/account-creation-service.ts`, `src/services/account-service.ts`, `src/controllers/account-creation-controller.ts`, `public/index.html`, `public/app.js` |
| Login | FR3.1 a FR3.4 | `src/services/auth-service.ts`, `public/index.html` |
| Sessão | FR4.1 a FR4.6 | `src/services/session-service.ts`, `src/http/session-middleware.ts`, `src/controllers/session-controller.ts`, `src/controllers/me-controller.ts` |
| Senhas | FR5.1, FR5.2 | `src/services/password-hasher.ts`, `src/services/logger.ts` |
| Transferência | FR6.1 a FR6.7 | `src/services/transfer-service.ts`, `src/controllers/transfer-controller.ts`, `public/app.js`, `public/error-dialogs.js` |
| Conta e extrato | FR7.1 a FR7.4 | `src/controllers/me-controller.ts`, `src/services/history-service.ts`, `src/services/account-closing-service.ts`, `src/app.test.ts` |
| Interface | FR8.1 a FR8.4 | `public/index.html`, `public/styles.css`, `public/error-dialogs.js`, `tests/web/markup-integration.test.js` |
| Documentação | FR9.1 a FR9.5 | `docs/openapi.yaml`, `README.md`, `scripts/concurrency-check.ts`, testes |
| NFR | NFR1 a NFR5, NFR7 | `src/services/password-hasher.test.ts`, `src/services/session-service.ts`, `src/http/session-middleware.ts`, `src/services/auth-service.test.ts`, `src/http/shared.ts`, `src/app.test.ts` |

## Não cobertos pela ferramenta

FR9.6 e NFR6, explicados acima.
