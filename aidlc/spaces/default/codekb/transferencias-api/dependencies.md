# Dependências

## Externas
- Runtime: `express` ^5.3.0 (única).
- Desenvolvimento: `@eslint/js`, `@types/express`, `@types/node`, `eslint`, `prettier`, `tsx`, `typescript`, `typescript-eslint` (versões em [technology-stack.md](technology-stack.md)). Travadas em `package-lock.json`.
- A UI não usa nenhuma biblioteca de terceiros nem CDN.

## Internas
- `public/index.html` carrega `app.js`.
- `public/app.js` importa `api-client.js`, `money.js` e `transfer-attempt.js`. Os três módulos não importam nada entre si.
- `tests/web/*.test.js` importam `public/money.js` e `public/transfer-attempt.js`.
- Backend: routes, controllers, `http/shared.ts`, services, models e `errors/`; `transfer-service` usa `account-service`, `logger` e `uuid`; `history-service` usa `account-service` e `transfer-service`; `account-creation-service` importa `DomainError` de `http/shared.ts`.
- `src/app.ts` depende de `public/` pelo caminho `../public` (relativo ao arquivo compilado ou fonte).
