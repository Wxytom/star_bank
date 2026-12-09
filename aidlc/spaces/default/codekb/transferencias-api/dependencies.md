# Dependências
## Externas
- Runtime: `express` ^5.3.0 (única).
- Desenvolvimento: `@eslint/js`, `@types/express`, `@types/node`, `eslint`, `prettier`, `tsx`, `typescript`, `typescript-eslint` (versões em [technology-stack.md](technology-stack.md)). Travadas em `package-lock.json`.
- A UI não usa nenhuma biblioteca de terceiros nem CDN: `index.html` só referencia `styles.css`, `favicon.svg` e `app.js`, todos de `public/`.
- Não há `bootstrap` nem `bootstrap-icons` em `package.json`.
## Internas
- `public/index.html` carrega `styles.css`, `favicon.svg` e `app.js` (módulo).
- `public/app.js` importa `account-labels.js`, `account-status.js`, `amount-input.js`, `atm-format.js`, `api-client.js`, `money.js`, `error-dialogs.js`, `transfer-accounts.js` e `transfer-attempt.js`. Entre os módulos, só `atm-format.js` e `amount-input.js` importam outro (`money.js`).
- Acoplamento `app.js` e `index.html`: ids, `data-nav`, `data-quick-amount`, `data-step`, `tabindex="-1"` e `<dialog>` (ver [component-inventory.md](component-inventory.md)). Acoplamento `app.js` e `styles.css`: só a classe `closed-tag` criada pelo JS e o atributo `hidden`.
- `tests/web/*.test.js` (9 arquivos) importam módulos puros de `public/` (`account-labels`, `account-status`, `amount-input`, `atm-format`, `error-dialogs`, `money`, `transfer-accounts`, `transfer-attempt`; `close-dialogs.test.js` usa `error-dialogs.js`). Nenhum depende de `index.html` nem de `styles.css`.
- Backend: routes → controllers → `http/shared.ts` e services → models; `http/shared.ts` usa `errors/domain-error.ts` e `services/uuid.ts` (varredura anterior).
- Services: `transfer-service` usa `account-service`, `logger` e `uuid`; `history-service` usa `account-service` e `transfer-service`; `account-creation-service` usa `addAccount` de `account-service` e importa `DomainError` de `http/shared.ts` (os demais serviços importam de `errors/domain-error.ts`); `account-service` usa `seed-accounts` e `uuid` (varredura anterior).
- `src/app.ts` depende de `public/` pelo caminho `../public` (relativo ao arquivo compilado ou fonte). `public/` é a única pasta estática; qualquer arquivo novo da UI precisa estar dentro dela para ser entregue.
- Contrato repetido em três lugares: códigos de erro em `src/errors/domain-error.ts`, `docs/openapi.yaml` (enum `Error.code`) e README (tabela de erros). Na UI, os mesmos códigos aparecem em `TRANSFER_ERROR_SCENARIOS` (`app.js`) e nos cenários de `error-dialogs.js`.
