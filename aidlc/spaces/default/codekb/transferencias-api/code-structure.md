# Estrutura do código

## Organização
```
src/
  app.ts, server.ts            montagem do Express e início do servidor
  config/port.ts               leitura de PORT
  routes/                      core, account, history
  controllers/                 account, account-creation, history, transfer
  services/                    account, account-creation, history, transfer, logger, uuid (+ *.test.ts)
  models/                      account, transfer, idempotency-record, seed-accounts
  errors/domain-error.ts       códigos e status HTTP
  http/shared.ts               validação, jsonBody, toHttpError
public/                        UI estática (html, css, 4 módulos js)
tests/web/                     testes de money.js e transfer-attempt.js
scripts/concurrency-check.ts   verificação manual de concorrência
docs/openapi.yaml, README.md   documentação
```

## Padrões
- ESM em todo o projeto (`"type": "module"`); imports do backend terminam em `.js`.
- Erros de domínio via `DomainError` com código; handler central.
- Comentários citam rastreabilidade (FR, BR, NFR, UI).
- Em `public/`, mensagens e identificadores em português; texto da API entra no DOM só por `textContent`, `new Option` ou `setAttribute`.
- Não há `index` de pacotes nem monorepo.

Componentes em [component-inventory.md](component-inventory.md).
