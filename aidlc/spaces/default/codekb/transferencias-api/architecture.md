# Arquitetura
## Architecture Analysis
### System Overview
Aplicação única Node.js (Express 5, TypeScript) que serve a API REST em JSON e, na mesma origem, a interface estática de `public/`. O estado fica em memória: um `Map` de contas em `src/services/account-service.ts`, e uma lista, um `Map` por id e um `Map` de chaves de idempotência em `src/services/transfer-service.ts`.
### Architectural Style
Monólito em camadas: routes, controllers, services, models (`src/`). Evidência: `src/app.ts` registra os roteadores (`registerCoreRoutes`, `registerAccountRoutes`, `registerHistoryRoutes`) e depois `express.static(public/)`. A UI é JavaScript ES modules sem build e sem bundler: o navegador carrega `app.js` com `<script type="module">` e o módulo importa os demais por caminho relativo.
### Component Relationships
```mermaid
flowchart LR
  Browser["Navegador: public/"] -->|"fetch, mesma origem"| Routes["routes/"]
  Browser -->|"GET arquivos"| Static["express.static"]
  Static --> Public["public/ (html, css, js, svg)"]
  Routes --> Controllers["controllers/"]
  Controllers --> Services["services/"]
  Services --> Models["models/ e Maps em memória"]
  Controllers --> Shared["http/shared.ts"]
  Shared --> Errors["errors/domain-error.ts"]
```
Texto: o navegador pede arquivos ao `express.static`, que lê a pasta `public/`, e chama a API pelas rotas; rotas chamam controllers, controllers chamam services, services guardam dados em Maps em memória; erros de domínio passam por `http/shared.ts`.

Dentro de `public/`: `index.html` carrega `styles.css`, `favicon.svg` e `app.js`; `app.js` importa `account-labels.js`, `account-status.js`, `amount-input.js`, `atm-format.js`, `api-client.js`, `money.js`, `error-dialogs.js`, `transfer-accounts.js` e `transfer-attempt.js`. Dentro de `src/services/`: `transfer-service` usa `account-service`, `logger` e `uuid`; `history-service` usa `account-service` e `transfer-service`; `account-creation-service` usa `addAccount` de `account-service`.
### Arquitetura da interface (public/)
- **Telas**: 8 `<section id="screen-...">` (`start`, `accounts`, `menu`, `balance`, `transfer`, `history`, `create`, `close`). `showScreen(name)` em `app.js` põe `hidden` em todas menos uma, atualiza o indicador de etapa (`#steps [data-step]`, `aria-current="step"`), limpa o aviso `accounts-notice` e foca o primeiro `[tabindex='-1']` da seção (o título). A tela `transfer` tem três visões que alternam por `hidden`: `transfer-form`, `transfer-review` e `transfer-receipt` (`showTransferView`).
- **Estado**: variáveis de módulo em `app.js` (`accounts`, `labels`, `accountsReady`, `accountsState`, `sessionAccount`, `pendingTransfer`, `pendingClose`, contadores de requisição). Não há estado no DOM além de `hidden`, `disabled`, `aria-*` e do valor dos campos.
- **Mapa dos pontos de integração JS e HTML** (o que a renovação visual precisa preservar): `$(id)` busca por id no carregamento, `[data-nav]` (`menu`, `end`, `history`), `[data-quick-amount]`, `#steps [data-step]`, `[tabindex='-1']` em títulos, `#screen-balance [data-nav="menu"]` como alvo de foco, `data-testid` em quase todo botão, e as classes que o JS cria ou alterna (`closed-tag`, `error`).
- **Popups**: dois `<dialog>` nativos (`insufficient-dialog` reaproveitado para todo erro com título e texto trocados por `showErrorDialog`, e `close-confirm-dialog`). `showModal()` abre, `close()` fecha; `app.js` trata `keydown` (Tab fica dentro), `close` (devolve o foco por `FOCUS_TARGETS`) e `cancel` (Esc). O estilo usa `.alert-dialog` e `::backdrop`.
- **Estilo**: um único `styles.css` com variáveis CSS em `:root`, elementos `button`, `input`, `select` estilizados diretamente (sem classe) e variantes `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-tile`, `.btn-eye`. Ícones por `<symbol>` SVG inline (`#i-*`) e a marca em `#star-mark`; fontes do sistema (`system-ui, sans-serif`), sem fonte nem CSS de terceiros.
### Entrega dos arquivos estáticos
`src/app.ts`: `PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url))` e `app.use(express.static(PUBLIC_DIR))`, depois dos roteadores da API e antes de `notFoundHandler` e `errorHandler`. Sem opções (índice `index.html` padrão), sem CSP, sem `helmet`, sem CORS, sem cabeçalhos extras; só `app.disable("x-powered-by")`. Só o que está dentro de `public/` é servido; `node_modules/` não é.
### Data Flow
Requisição, `jsonBody()` (só POST), validação de campos (`validateFields`), regra no service (síncrono, sem await), resposta JSON. Erros viram `{ error, code }` pelo `errorHandler` em `src/app.ts` (status pela tabela `HTTP_STATUS_BY_CODE`); qualquer erro que não seja `DomainError` vira 500 `INTERNAL_ERROR`; erros 4xx de bibliotecas (por exemplo caminho estático mal formado) viram `NOT_FOUND`. Toda recusa de `POST /transfers` é registrada com `console.warn` nesse handler. A conta guardada no `Map` é o mesmo objeto devolvido nas respostas (`Account` inteiro, sem DTO).
### Key Design Decisions
- Sem CORS: UI e API na mesma origem (`src/app.ts`, BR4.4).
- Transferência e criação de conta síncronas para serem atômicas em um processo Node.
- Idempotência por chave guardada em memória (`idempotencyRecords`); uma tentativa recusada não registra a chave.
- Escuta só em `127.0.0.1`.
- Validação de transferência em ordem fixa (FR2.9): ver a ordem em [api-documentation.md](api-documentation.md).
- Modelos `readonly`; `debit` e `credit` substituem o objeto no `Map` por uma cópia (`{ ...account, balanceCents }`).
- Texto vindo da API entra no DOM só por `textContent`, `new Option` ou `setAttribute`; nunca `innerHTML`.
- Visibilidade por atributo `hidden`, com `[hidden] { display: none !important; }` em `styles.css`.
### Improvement Opportunities
- Persistência (hoje tudo se perde ao reiniciar). Fora do escopo desta intenção.
- A lista de códigos de erro está repetida em `domain-error.ts`, no enum do OpenAPI e na tabela do README ([code-quality-assessment.md](code-quality-assessment.md)).
- O prose do store sobre o backend (sem status de conta, sete operações, sem código de conta encerrada) vem de uma varredura anterior e está defasado em relação ao `app.js` atual; reanalisar `src/` e `docs/` quando uma intenção tocar o backend.
## Interaction Diagrams
### Troca de tela e foco
```mermaid
sequenceDiagram
  participant P as Pessoa
  participant B as Botao data-nav ou menu
  participant A as app.js
  participant D as DOM
  P->>B: clica
  B->>A: handler de click
  A->>A: showScreen(nome)
  A->>D: hidden em todas as secoes menos uma
  A->>D: aria-current na etapa (STEP_BY_SCREEN)
  A->>D: foca o primeiro tabindex -1 da secao
```
Texto: o clique chama `showScreen`, que esconde todas as telas menos a pedida com `hidden`, marca a etapa atual no indicador e foca o título da tela para leitores de tela.
### Erro em popup
```mermaid
sequenceDiagram
  participant A as app.js
  participant E as error-dialogs.js
  participant D as insufficient-dialog
  A->>E: errorDialogFor(cenario, detalhe)
  E-->>A: titulo, mensagem e chave de foco
  A->>D: textContent e showModal
  D-->>A: evento close
  A->>A: FOCUS_TARGETS da chave, foca o elemento
```
Texto: `app.js` pede ao módulo puro o título, a mensagem e a chave de foco, preenche o `<dialog>` e abre; ao fechar, o foco volta ao elemento escolhido (`from`, `to`, `amount`, `confirm`, `holder`, `balance`, `retry-*`, `close-submit`, `close-account`, `menu-balance`).
### Transferência pela UI
```mermaid
sequenceDiagram
  participant U as app.js
  participant T as transfer-attempt.js
  participant C as api-client.js
  participant A as POST /transfers
  participant S as transfer-service
  U->>U: parseReaisToCents(valor)
  U->>T: keyFor(origem, destino, centavos)
  T-->>U: Idempotency-Key
  U->>C: request POST /transfers
  C->>A: fetch com Idempotency-Key
  A->>S: transfer(chave, origem, destino, valor)
  S-->>A: Transfer ou DomainError
  A-->>C: 201 ou erro com error e code
  C-->>U: success, api-error ou communication-failure
  U->>T: markDefinitive ou markCommunicationFailure
  U->>U: loadAccounts e loadHistory
```
Texto: a UI converte o valor, pede a chave, chama a API pelo cliente; o controller valida corpo e cabeçalho e chama `transfer()`, que verifica a chave, as contas, o valor e o saldo antes de debitar e creditar. A UI marca a tentativa como definitiva (sucesso ou erro da API) ou como falha de comunicação (a chave será reutilizada no reenvio com os mesmos dados) e recarrega contas e histórico. Erros da API viram cenários E4 a E8 e E21 no popup (`TRANSFER_ERROR_SCENARIOS` em `app.js`). Antes de chamar a API, "Revisar" mostra a visão `transfer-review` e "Confirmar" é que envia; o sucesso mostra `transfer-receipt`.
### Carga das contas
```mermaid
sequenceDiagram
  participant U as app.js
  participant C as api-client.js
  participant A as GET /accounts
  U->>C: request GET /accounts
  C->>A: fetch
  A-->>C: items (todas as contas)
  C-->>U: success
  U->>U: accountLabels, renderAccountsList, renderSelects e renderCloseSelect
```
Texto: `loadAccounts` pede a lista, valida cada item com `isAccount`, calcula os rótulos e preenche a lista "Escolha a conta", os selects de transferência e o select de encerramento; o servidor não filtra nenhuma conta, e a interface tira as encerradas das caixas por `activeAccounts`.
### Criação de conta
```mermaid
sequenceDiagram
  participant U as app.js
  participant A as POST /accounts
  participant S as account-creation-service
  participant M as account-service
  U->>U: parseReaisToCents(saldo, allowZero)
  U->>A: holderName e initialBalanceCents
  A->>S: createAccount(corpo validado)
  S->>S: valida nome e saldo
  S->>M: addAccount(conta)
  A-->>U: 201 com a conta
  U->>U: loadAccounts
```
Texto: a UI converte o saldo, o controller valida os campos, o serviço valida nome e depois saldo e guarda a conta com `addAccount`; a UI recarrega a lista.
### Encerramento de conta
```mermaid
sequenceDiagram
  participant U as app.js
  participant D as close-confirm-dialog
  participant A as POST accounts id close
  U->>U: saldo diferente de zero abre E17 sem chamar a API
  U->>D: showModal com a pergunta
  D-->>U: Confirmar encerramento
  U->>A: request POST
  A-->>U: success ou api-error
  U->>U: loadAccounts e renderCloseSelect
```
Texto: com saldo zero a interface abre a confirmação; ao confirmar chama a API e recarrega as contas; erros viram E17 a E20 no popup de erro.
