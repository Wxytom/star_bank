# Estrutura do código
## Organização
```
src/
  app.ts, server.ts            montagem do Express (inclui express.static de public/) e início do servidor
  config/port.ts               leitura de PORT
  routes/                      core (U1), account (U2), history (U3)
  controllers/                 account, account-creation, history, transfer
  services/                    account, account-creation, history, transfer, logger, uuid (+ 4 *.test.ts)
  models/                      account, transfer, idempotency-record, seed-accounts
  errors/domain-error.ts       códigos e status HTTP
  http/shared.ts               validação, jsonBody, toHttpError
public/                        UI estática: index.html, styles.css, favicon.svg, .gitkeep e 10 arquivos js
                               (app, api-client, money, transfer-attempt, account-labels, account-status,
                               amount-input, atm-format, error-dialogs, transfer-accounts)
tests/web/                     9 testes node:test de módulos puros de public/
scripts/concurrency-check.ts   verificação manual de concorrência
docs/openapi.yaml, README.md   documentação
```
Em `public/` não há subpastas, nem pasta de terceiros (`vendor/`, `lib/`, `fonts/`) hoje.
## Padrões
- ESM em todo o projeto (`"type": "module"`); imports do backend terminam em `.js`; os de `public/` usam `./nome.js`.
- Erros de domínio via `DomainError` com código; handler central em `src/app.ts`.
- Comentários citam rastreabilidade (FR, BR, NFR, UI, E1 a E21, contratos C1 a C4, Units U1 a U3).
- Modelos são interfaces `readonly`; ids em minúsculas (`normalizeId`).
- Em `public/`, mensagens e identificadores em português; texto da API entra no DOM só por `textContent`, `new Option` ou `setAttribute`.
- Módulos puros em `public/` (`account-labels`, `account-status`, `transfer-accounts`, `error-dialogs`, `atm-format`, `money`, `amount-input`) sem acesso à página; só `app.js` e `api-client.js` tocam DOM e rede (`transfer-attempt.js` usa só `crypto.randomUUID`).
- Cada tela da UI é uma `<section id="screen-...">`; `SCREENS` e `STEP_BY_SCREEN` em `app.js` listam as telas. Convenção de ids: `<tela>-<elemento>` (`menu-balance`, `close-submit`, `history-retry`); o `data-testid` repete o id em quase todo botão.
- Convenção de classes em `styles.css`: nomes em inglês e em kebab-case (`.atm`, `.card`, `.btn-primary`, `.plain-list`, `.detail-list`, `.closed-tag`), variáveis CSS em `:root`.
- Prettier formata `index.html`, `styles.css` e `.js` (quebras de linha de atributos, aspas duplas).
- Não há `index` de pacotes nem monorepo.
Componentes em [component-inventory.md](component-inventory.md).
