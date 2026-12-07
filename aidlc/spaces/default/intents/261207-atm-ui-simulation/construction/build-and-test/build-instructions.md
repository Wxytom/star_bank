# Instruções de Build — Caixa eletrônico simulado

## Sources

- [code-generation-plan](../code-generation/code-generation-plan.md), [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-summary](../code-generation/code-summary.md)

## Pré-requisitos

- Node.js 22 ou mais novo e `npm install` feito. Nenhuma dependência nova nesta mudança.

## Build e verificação

```bash
npm run build      # tsc: o backend continua compilando (nada mudou em src/)
npm run lint       # eslint ., incluindo public/ e tests/web/
npx prettier --check public/index.html public/styles.css public/app.js public/atm-format.js public/account-labels.js public/amount-input.js public/transfer-accounts.js public/error-dialogs.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js
```

A interface em `public/` é JavaScript simples em módulos ES e não passa por build: o servidor a serve como está.

## Executar

```bash
npm run dev        # http://127.0.0.1:3000/
```

No PowerShell 5.1, rode um comando de cada vez (`&&` não funciona).

## Problemas comuns

| Sintoma | Causa | Solução |
|---|---|---|
| Página em branco e erro "null" no console do navegador | um id que `app.js` procura foi removido de `index.html` | manter os ids listados em `code-summary.md` |
| `npm run lint` com `no-undef` em `public/` | uso de um global do navegador fora da lista do `eslint.config.js` | usar só `document`, `fetch`, `setTimeout`, `clearTimeout`, `crypto`, `AbortController`, `Option` |
