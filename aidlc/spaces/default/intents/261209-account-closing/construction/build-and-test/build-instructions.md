# Instruções de Build — Encerrar conta

## Sources

- [code-generation-plan](../code-generation/code-generation-plan.md), [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-summary](../code-generation/code-summary.md)

## Pré-requisitos

- Node.js 22 ou mais novo e `npm install` feito. Nenhuma dependência nova nesta mudança.

## Build e verificação

No PowerShell 5.1, um comando de cada vez (`&&` não funciona):

```bash
npm run build
npm run lint
npx prettier --check src public/index.html public/app.js public/styles.css public/error-dialogs.js public/account-status.js tests/web/account-status.test.js tests/web/close-dialogs.test.js docs/openapi.yaml
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js tests/web/close-dialogs.test.js
```

Resultado esperado: 27 testes no backend e 52 na interface, todos passando.

## Executar

```bash
npm run dev        # http://127.0.0.1:3000/
```

## Conferência rápida pela API

```bash
curl -X POST http://127.0.0.1:3000/accounts/<id>/close
```

Saldo diferente de zero: 422 `BALANCE_NOT_ZERO`. Saldo zero: 200 com `status: "closed"`. De novo: 409 `ACCOUNT_ALREADY_CLOSED`. Transferência com a conta encerrada: 422 `ACCOUNT_CLOSED`.

## Problemas comuns

| Sintoma | Causa | Solução |
|---|---|---|
| `prettier --check README.md` avisa | texto solto em UTF-16 que já existia no fim do README | não é desta mudança; fica como está |
| `EADDRINUSE` ao rodar `npm run dev` | já existe uma aplicação na porta 3000 | usar a que está no ar ou pará-la antes |
