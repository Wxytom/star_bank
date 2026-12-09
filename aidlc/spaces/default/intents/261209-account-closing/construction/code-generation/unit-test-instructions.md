# Instruções de Teste — Encerrar conta

## Postura

Testes unitários, simples e opcionais, das regras novas: o encerramento no backend, a recusa de transferência com conta encerrada e as funções puras da interface. Sem testes de integração HTTP nem de navegador, sem cobertura mínima e sem CI (regra do projeto). A validação principal é manual, com curl e no navegador.

## Ferramenta

- Backend: executor do Node.js (`node:test`) com `tsx`, como os testes atuais de `src/services/`.
- Interface: `node --test`, como os testes atuais de `tests/web/`.
- Nenhuma dependência nova.

## Como rodar os testes desta etapa

Backend, os arquivos atuais e o novo:

```bash
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts
```

Interface, os arquivos atuais e os novos:

```bash
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js
```

Se o arquivo opcional `tests/web/close-dialogs.test.js` for criado (Step 9 do plano):

```bash
node --test tests/web/close-dialogs.test.js
```

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| `src/services/account-closing-service.test.ts` | FR2.1, FR2.2, FR2.3, FR4.1 | cerca de 4 |
| `src/services/transfer-service.test.ts` (um teste novo no fim) | FR3.1 | 1 |
| `tests/web/account-status.test.js` | FR4.2, FR6.1, FR6.3; e no Step 11, FR5.6 e FR6.2 (`sessionMenu`, `closeScreenState`) | cerca de 4, mais cerca de 3 no Step 11 |
| `tests/web/close-dialogs.test.js` (opcional) | FR5.3, FR6.4 | cerca de 2 |
| Arquivos existentes | sem mudança | 22 (backend) e 42 (interface) |

## Metas de cobertura

Nenhuma. A regra do projeto não define cobertura mínima.

## Dublês e dados de teste

- Nada a simular: os serviços usam o mapa em memória, e cada teste chama `resetAccountStore()` antes, como os atuais.
- Dados fixos: as contas de exemplo (Ana Souza com saldo, Carla Dias com saldo zero, Bruno Lima) e contas em JSON simples nos testes da interface, com `status` `active` ou `closed`.
