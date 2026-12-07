## Developer Code Scan Results

Repositório: `transferencias-api` (raiz do projeto, repo não registrado). Intenção: `261207-atm-ui-simulation`. Profundidade: Minimal. Amplitude: varredura completa (`./`). Commit do snapshot: `85de6fdc97da5b325511e5aa1c8da64cbc0e3365`.

### Scan Coverage
- **Analyzed deeply**:
  - `public/` (api-client.js, app.js, index.html, money.js, styles.css, transfer-attempt.js)
  - `src/` (app.ts, server.ts, config/, controllers/, errors/, http/, models/, routes/, services/ com os testes `*.test.ts`)
  - `tests/web/` (money.test.js, transfer-attempt.test.js)
  - `scripts/concurrency-check.ts`
  - `docs/openapi.yaml` (lista de caminhos e operações)
  - `package.json`, `tsconfig.json`, `eslint.config.js`, `.vscode/settings.json`, `.gitignore` (parte do projeto)
  - `README.md` (início)
- **Skimmed only**: `README.md` (restante), `docs/openapi.yaml` (esquemas e exemplos), `public/styles.css` (primeiras linhas), `package-lock.json` (não aberto além da existência).
- **Left out**: `.kiro/`, `aidlc/` (instalação e workspace do AI-DLC), seções marcadas do `AGENTS.md` e do `.gitignore`, `node_modules/`, `dist/` (ignorados e/ou não presentes), `.git/`.

### Packages Found
- transferencias-api (raiz) — aplicação única (monólito) — TypeScript (ESM, Node 22) — API REST Express 5 em memória.
- `public/` — interface web estática — JavaScript ES modules, sem build — página que consome a API na mesma origem.
- `scripts/` — apoio manual — TypeScript — verificação de concorrência (100 POST /transfers).
- `tests/web/` — testes da UI — JavaScript — `node:test` sobre `money.js` e `transfer-attempt.js`.

### Build System
- **Type**: npm + `tsc` (build para `dist/`), `tsx` no desenvolvimento.
- **Config Files**: `package.json`, `tsconfig.json` (strict, NodeNext, `rootDir: src`, inclui só `src/**/*.ts`), `eslint.config.js`, `.vscode/settings.json` (Prettier ao salvar).
- **Build Dependencies**: `npm run build` compila `src/` para `dist/`; `npm start` roda `dist/server.js`; `npm run dev` roda `src/server.ts` via tsx. `public/` não passa por build: é servido como está.

### APIs Discovered
- REST/JSON (Express 5) — `src/routes/*.ts` — 7 operações: GET /accounts, POST /accounts, GET /accounts/:id, GET /accounts/:id/transfers, GET /transfers, POST /transfers, GET /transfers/:id.
- Arquivos estáticos — `express.static(public/)` montado depois das rotas da API, mesma origem, sem CORS.
- Contrato documentado em `docs/openapi.yaml`.

### Frameworks & Libraries
- express — ^5.3.0 — servidor HTTP e arquivos estáticos (única dependência de runtime).
- typescript ^6.0.3, tsx ^4.23.15, eslint ^10.16.0, typescript-eslint ^8.74.0, @eslint/js ^10.0.1, prettier ^3.10.2, @types/express ^5.0.6, @types/node ^26.6.11 — desenvolvimento.
- Navegador: `fetch`, `AbortController`, `crypto.randomUUID`, `Intl.DateTimeFormat`, `BigInt`; sem framework de UI.

### Test Coverage
- **Test Directories**: `src/services/*.test.ts` (4 arquivos), `tests/web/` (2 arquivos).
- **Test Frameworks**: `node:test` e `node:assert/strict` (importados nos testes); não há script `test` no `package.json`.
- **Coverage Config**: ausente.

### Code Quality Indicators
- **Linting**: ESLint flat config com `typescript-eslint` recommended; globais do navegador declarados para `public/**` e `tests/web/**`; ignora `dist/`, `node_modules/`, `.kiro/`, `aidlc/`.
- **CI/CD**: ausente (nenhum pipeline).
- **Documentation**: `README.md` (286 linhas), `docs/openapi.yaml` (403 linhas), comentários de rastreabilidade (FR/BR/NFR/UI) no código.

### Technical Debt Signals
- Não há script `npm test`: os testes só rodam chamando `node --test` à mão (`package.json`).
- `tsconfig.json` não inclui `public/` nem `tests/`; a UI em JS não tem checagem de tipos.
- Estado só em memória (`src/services/account-service.ts`, `transfer-service.ts`): reiniciar apaga contas criadas e transferências.
- Sem testes de integração HTTP nem testes do DOM de `public/app.js` (decisão da equipe, `team.md`).
- Textos de mensagens de erro da API em português são exibidos como estão pela UI (`result.error`), então mudar o texto no backend muda a tela.

## Handoff Summary
- **Intent-relevant finding**: a UI é 100% estática e sem build: `public/index.html` carrega `app.js` como `type="module"`; `app.js` importa `request` de `api-client.js`, `formatCents`/`parseReaisToCents` de `money.js` e `createTransferAttempts` de `transfer-attempt.js`. O servidor serve `public/` por `express.static` na mesma origem (`src/app.ts`), então os caminhos da API na UI são relativos (`/accounts`, `/transfers`, `/accounts/:id/transfers`).
- **Risks / follow-up**:
  - `app.js` liga a lógica aos ids do DOM por `document.getElementById` no carregamento do módulo (`accounts-status`, `accounts-retry`, `accounts-list`, `create-form`, `create-submit`, `create-message`, `transfer-form`, `from-account`, `to-account`, `amount`, `transfer-submit`, `transfer-message`, `history-account`, `history-status`, `history-retry`, `history-list`, `holder-name`, `initial-balance`). Um id removido ou renomeado no HTML quebra o módulo inteiro (erro de null no carregamento).
  - `transfer-attempt.js` guarda a `Idempotency-Key` (via `crypto.randomUUID`) e só a reutiliza quando a tentativa anterior terminou em falha de comunicação com os mesmos origem, destino e valor. `app.js` chama `markDefinitive()` em sucesso e em `api-error`, e `markCommunicationFailure()` em falha de comunicação. O fluxo ATM precisa manter essa chamada em torno do POST /transfers.
  - `api-client.js` devolve `{kind: "success"|"api-error"|"communication-failure"}`, tem tempo limite de 10 s e trata resposta não JSON como falha de comunicação; envia `Idempotency-Key` só quando recebe `idempotencyKey`.
  - `money.js` aceita só `^[0-9]+(,[0-9]{1,2})?$` (vírgula decimal, sem ponto de milhar) e converte com BigInt; `formatCents` devolve `R$ 1.234,56`. Um teclado de ATM deve montar o texto nesse formato (ou chamar `parseReaisToCents`), nunca usar ponto flutuante.
  - O backend só aceita contas por UUID; não há conceito de cartão, PIN ou saque. Qualquer tela de ATM (cartão, senha, saque, extrato) é só apresentação sobre `GET /accounts`, `POST /transfers` e `GET /accounts/:id/transfers`, sem novos endpoints.
  - Conteúdo vindo da API deve entrar no DOM só por `textContent`, `new Option` ou `setAttribute` (comentário no topo de `app.js`).
  - `tests/web/*.test.js` importam `public/money.js` e `public/transfer-attempt.js`: mudar as assinaturas exportadas quebra esses testes.
  - `eslint.config.js` só declara os globais `AbortController, clearTimeout, crypto, document, fetch, Option, setTimeout` para `public/`; usar outro global do navegador (por exemplo `window`, `Audio`, `requestAnimationFrame`, `localStorage`, `Intl`) faz o lint acusar `no-undef`, a menos que a lista cresça.
