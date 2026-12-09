# Inventário de componentes
## public/index.html
Página única em pt-BR (`<html lang="pt-BR">`), título "Caixa eletrônico Star Bank". No `<head>`: `meta viewport`, `styles.css`, `favicon.svg` e `<script type="module" src="app.js">`. Nenhum CSS, fonte ou script de terceiros. Estrutura: sprite SVG oculto (`svg.sprite` com `<symbol>` `star-mark`, `i-balance`, `i-transfer`, `i-history`, `i-create`, `i-back`, `i-eye`, `i-end`), depois `div.atm` com `header.atm-header` (logo SVG `role="img"` e `nav.steps-nav` com `ol#steps`), `main.atm-screen` com as 8 seções e `footer.atm-footer`; fora do `.atm`, dois `<dialog>`.

Indicador de etapa: `ol#steps` com 5 `li[data-step]` (`start`, `account`, `menu`, `operation`, `receipt`), cada um com `span.step-dot`, `span.step-name` e `span.step-flag` ("atual"); o JS troca `aria-current="step"`.

Telas e ids (todos buscados por `app.js`; `*` = escondido por padrão com `hidden`):

| Seção | Ids e atributos relevantes |
|---|---|
| `screen-start` (visível) | título `start-title` (`tabindex="-1"`); `start-button`, `start-create`, `start-close`; `ul.features.plain-list` com 4 `li` e ícones |
| `screen-accounts` * | `accounts-title`, `accounts-notice` * (`role="status"`), `accounts-status` (`aria-live`), `accounts-retry` *, `accounts-list` (`ul` preenchida pelo JS) |
| `screen-menu` * | `menu-title`, `menu-account`, `menu-balance`, `menu-transfer`, `menu-history`, `menu-create`, `menu-close` (tiles em `.menu-grid`), `menu-closed-note` *, botão "Encerrar sessão" com `data-nav="end"` e `data-testid="menu-end"` (sem id) |
| `screen-balance` * | `balance-title`, `balance-status`, `balance-value`, `balance-retry` *, botões `data-nav="menu"` e `data-nav="end"` |
| `screen-transfer` * | `transfer-title`; formulário `transfer-form` (`from-account`, `source-balance-value`, `source-balance-toggle`, `to-account`, `amount`, 4 botões `data-quick-amount`, `amount-clear`, `transfer-submit`); `transfer-review` * (`review-title`, `review-lines`, `transfer-confirm`, `transfer-cancel`); `transfer-receipt` * (`receipt-title`, `receipt-lines`, `transfer-again`, botão `data-nav="history"`); `transfer-message`; botões `data-nav="menu"` e `"end"` |
| `screen-history` * | `history-title`, `history-account`, `history-status`, `history-retry` *, `history-list`, `data-nav="menu"` e `"end"` |
| `screen-create` * | `create-title`; formulário `create-form` (`holder-name`, `initial-balance`, `create-submit`); `create-message`, `create-result` * (`ul.detail-list`), `create-home` *, `create-menu-back`, `create-end-button` |
| `screen-close` * | `close-title`; formulário `close-form` (`close-account`, `close-balance`, `close-empty` *, `close-submit`); `close-message`, `close-home` *, `close-menu-back`, `close-end-button` |

Popups: `insufficient-dialog` (`class="alert-dialog"`, `role="alertdialog"`; `insufficient-title`, `insufficient-text`, `insufficient-close`; bloco `.alert-icon` com SVG inline de exclamação) e `close-confirm-dialog` (`class="alert-dialog"`; `close-confirm-title`, `close-confirm-text`, `close-confirm-ok`, `close-confirm-cancel` dentro de `.actions.dialog-actions`).

Classes usadas no HTML: `atm`, `atm-header`, `logo`, `logo-text`, `steps-nav`, `steps`, `step-dot`, `step-name`, `step-flag`, `atm-screen`, `eyebrow`, `lead`, `features`, `plain-list`, `detail-list`, `card`, `session-card`, `balance-card`, `card-label`, `card-value`, `big`, `menu-grid`, `nav`, `actions`, `dialog-actions`, `quick-amounts`, `clear-row`, `source-balance`, `source-balance-value`, `receipt`, `status`, `message`, `start-create`, `alert-dialog`, `alert-icon`, `atm-footer`, `sprite`, `icon` e os botões `btn-primary`, `btn-secondary`, `btn-danger`, `btn-tile`, `btn-eye`. Esses nomes `btn-*` não são do Bootstrap e não têm `.btn` junto.

## public/app.js
Orquestra a UI como um único módulo (1135 linhas). Busca no carregamento 50 elementos por id em constantes (`$ = document.getElementById`) e usa outros ids sob demanda (65 ids distintos citados por `$("...")`); se um id faltar, o `addEventListener` seguinte quebra o módulo. Guarda estado de módulo (`accounts`, `labels`, `accountsReady`, `accountsState`, contadores de requisição contra respostas fora de ordem, `creating`, `transferring`, `closing`, `sessionAccount` só em memória, `pendingTransfer`, `pendingClose`, `sourceBalanceVisible`, `dialogFocus`, `dialogBackToForm`).

Como usa o DOM (o que a renovação visual precisa manter):
- **`hidden`**: `showScreen` alterna `screen-*`; `showTransferView` alterna `transfer-form`, `transfer-review` e `transfer-receipt`; `updateMenuMode` alterna `menu-balance`, `menu-transfer`, `menu-history`, `menu-create`, `menu-close` e `menu-closed-note` (conta encerrada só tem saldo e extrato); `updateCreateNav` e `updateCloseNav` alternam `create-home`/`create-menu-back`/`create-end-button` e `close-home`/`close-menu-back`/`close-end-button`; também `accounts-notice`, `accounts-retry`, `balance-retry`, `history-retry`, `create-result` e `close-empty`.
- **`disabled`**: `updateBusy` desabilita todo `[data-nav]`, `create-home` e `close-home` durante criação, transferência ou encerramento; `updateTransferControls` desabilita `from-account`, `to-account`, `transfer-submit`, `transfer-confirm` e `transfer-cancel`; `renderCloseSelect` desabilita `close-account` e `close-submit`; `create-submit` é desabilitado durante a criação.
- **Atributos de estado e ARIA**: `aria-current="step"` nos `li[data-step]`; `aria-pressed` e `aria-label` ("Mostrar saldo" ou "Ocultar saldo") em `source-balance-toggle`; `aria-label` em cada botão "Usar esta conta".
- **Classes mexidas pelo JS**: `closed-tag` (span "Encerrada" criado em `renderAccountsList`) e `error` (`showMessage` faz `classList.toggle("error", isError)`; hoje não há regra `.error` em `styles.css`).
- **Elementos criados pelo JS**: `li` (listas de contas, extrato, linhas de revisão e comprovante), `span`, `br`, `button` sem classe (com `data-testid="use-account-N"`) e `Option` nos selects. O texto vem sempre por `textContent`.
- **Foco**: `showScreen` foca o primeiro `[tabindex='-1']` da seção; `review-title` e `receipt-title` também são focados; `FOCUS_TARGETS` devolve o foco ao fechar o popup de erro, inclusive `document.querySelector('#screen-balance [data-nav="menu"]')`.
- **Dialogs**: `showModal()`, `close()`, eventos `close`, `cancel` e `keydown` (Tab fica dentro). Usa a propriedade `open` para saber se um popup está aberto.
- **Navegação por dados**: `[data-nav]` com `menu`, `end` ou `history`; `[data-quick-amount]` com o valor em reais.

`TRANSFER_ERROR_SCENARIOS` mapeia `INSUFFICIENT_BALANCE`, `SAME_ACCOUNT`, `ACCOUNT_NOT_FOUND`, `BALANCE_LIMIT_EXCEEDED` e `ACCOUNT_CLOSED` para E4, E5, E6, E7 e E21; os outros códigos viram E8.

## public/api-client.js
`request(method, path, {body, idempotencyKey})` devolve `success`, `api-error` ou `communication-failure`; tempo limite de 10 s; aceita só caminhos que começam com uma barra. Não pode ser alterado nesta intenção.

## public/money.js
`parseReaisToCents(texto, {allowZero})` e `formatCents(centavos)`, com BigInt, sem ponto flutuante (padrão `^[0-9]+(,[0-9]{1,2})?$`). Não pode ser alterado nesta intenção.

## public/transfer-attempt.js
`createTransferAttempts()` com `keyFor`, `markDefinitive`, `markCommunicationFailure`; decide se a `Idempotency-Key` é nova ou reutilizada (usa `crypto.randomUUID`). Não pode ser alterado nesta intenção.

## public/ módulos auxiliares
Funções puras, sem página e sem rede:
- `account-labels.js`: `accountLabels` (rótulo por titular, com " — Conta n" quando o nome se repete).
- `account-status.js`: `isClosed`, `activeAccounts`, `displayLabel` (acrescenta " (encerrada)"), `sessionMenu` (chaves do menu: `balance`, `transfer`, `history`, `create`, `close`, `end` para conta ativa; `balance`, `history`, `end` para encerrada) e `closeScreenState`.
- `transfer-accounts.js`: `destinationAccounts` (tira a origem das opções de destino).
- `error-dialogs.js`: `errorDialogFor` (cenários E1 a E21 com título, mensagem e chave de foco: `from`, `to`, `amount`, `confirm`, `holder`, `balance`, `retry-accounts`, `retry-balance`, `retry-history`, `close-submit`, `close-account`, `menu-balance`).
- `atm-format.js`: `receiptLines` e `statementLine` (textos "Valor:", "Origem:", "Destino:", "Data:", "Enviada para", "Recebida de").
- `amount-input.js`: `addToAmountText` (valores rápidos, BigInt).
Só `atm-format.js` e `amount-input.js` importam outro módulo (`money.js`). As frases de `error-dialogs.js` e `atm-format.js` são comparadas pelos testes.

## public/styles.css
Folha única de 792 linhas, sem `@import`, sem `@font-face` e sem `url()`; fontes `system-ui, sans-serif`. Ordem das regras:
1. Comentário de contrastes WCAG e `:root` com 21 variáveis: `--night #070d1f`, `--frame-top`, `--frame-bottom`, `--screen-top`, `--screen-bottom`, `--card #1b3270`, `--card-line #4a69b8`, `--text #f4f7ff`, `--muted #c3cff0`, `--amber #ffb703`, `--amber-hover #ffd166`, `--on-amber`, `--mint #5eead4`, `--on-mint`, `--secondary #2a4690`, `--secondary-line`, `--danger #4a1830`, `--danger-line`, `--danger-text`, `--error-text`, `--footer-text`. Tema escuro único (azul-noite, âmbar e menta), sem modo claro.
2. `[hidden] { display: none !important; }`, `box-sizing: border-box` global, `body` (fundo com `radial-gradient`, `min-height: 100vh`, `padding: 1rem`, fonte `1.0625rem`), `.sprite` e `.icon` (traço em `currentColor`, 1,5 rem).
3. Layout: `.atm` (moldura com borda de 6 px, `max-width: 44rem`), `.atm-header`, `.logo`, `.logo-text`, `.steps` e `.step-*` (a etapa atual tem texto "atual" visível, para não depender só da cor), `.atm-screen` (`min-height: 22rem`, `overflow-wrap: anywhere`).
4. Tipografia: `h1`, `h2` (`display: inline-block` com sublinhado âmbar de 3 px), `h3`, `.eyebrow`, `.card-label`, `.lead`, `.status`, `.big`, `.message`.
5. Componentes: `.card` (e `.session-card`, `.balance-card`, `.receipt`), formulários (`label` em bloco, `input` e `select` brancos de 48 px), botões (seletor global `button` âmbar e largura 100% com `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-tile`, `.btn-eye`), `.plain-list` e `.detail-list`, `.features`, `.quick-amounts`, `.clear-row`, `.closed-tag`, `.source-balance`, `.alert-dialog` e `::backdrop`, `.alert-icon`, `.atm-footer`.
6. Estados: `button:hover:not(:disabled)`, `button:active:not(:disabled)`, `button:disabled, select:disabled` (opacidade 0,55, `cursor: not-allowed`), `.btn-eye[aria-pressed="true"]`, `.steps li[aria-current="step"]`.
7. Foco: `button, input, select :focus-visible` com `outline: 3px solid #fff`, `outline-offset: 3px` e `box-shadow: 0 0 0 3px #1a4fd6`; `[tabindex="-1"]:focus` sem contorno nem sombra (títulos focados por código).
8. Responsivo (sem `prefers-reduced-motion`, sem `prefers-color-scheme`, sem `transition` nem `animation`): `min-width: 40rem` (duas colunas em `.menu-grid`, `.nav`, `.actions`), `min-width: 481px` (`.features` em 2 colunas e `.quick-amounts` em 4), `min-width: 1025px` (`.atm` até 56 rem e `.features` em 4), `max-width: 39.99rem` (nomes de etapa não atuais só para leitores de tela, `h1` e `.big` menores), `max-width: 400px` (paddings menores e `.source-balance` reorganizada) e `max-width: 360px` (`.source-balance-value` menor).
Estilos globais de elemento (`button`, `input`, `select`, `label`, `h2`, `form p`) são a base de quase tudo; as classes `btn-*` só variam a cor.

## tests/web/
Nove testes `node:test`, um por módulo puro: `account-labels`, `account-status`, `amount-input`, `atm-format`, `close-dialogs`, `error-dialogs`, `money`, `transfer-accounts`, `transfer-attempt` (`*.test.js`). Todos importam de `../../public/*.js`. Nenhum lê `index.html` ou `styles.css`, nenhum usa DOM, ids ou classes (busca por `document`, `querySelector`, `classList`, `getElementById`, `data-testid`, `jsdom` e `hidden` sem resultados). Dependem só de textos de mensagens e de valores de retorno das funções puras. Não rodados nesta varredura.

## package.json
`transferencias-api` 1.0.0, `private`, `"type": "module"`, `engines.node >= 22`. Scripts: `build`, `start`, `dev`, `lint`, `format`, `check:concurrency`; sem `test`. Dependência de runtime: `express`. Sem `bootstrap` nem `bootstrap-icons` (nem nas dependências de desenvolvimento). Versões em [technology-stack.md](technology-stack.md).

## src/app.ts
`createApp()` monta, nesta ordem: `app.disable("x-powered-by")`, roteador da API (`registerCoreRoutes`, `registerAccountRoutes`, `registerHistoryRoutes`), `express.static(PUBLIC_DIR)`, `notFoundHandler` e `errorHandler`. `PUBLIC_DIR` é `../public` relativo ao arquivo (`src/` ou `dist/`). Sem CSP, `helmet` ou CORS. Não pode ser alterado nesta intenção (backend).

## routes
`core-routes` (U1: `GET /accounts`, `GET /accounts/:id`, `POST /transfers`, `GET /transfers`), `account-routes` (U2: `POST /accounts`) e `history-routes` (U3: `GET /transfers/:id`, `GET /accounts/:id/transfers`) registram as rotas ([api-documentation.md](api-documentation.md)). Só os POST usam `jsonBody()`. Não reanalisado nesta varredura.

## controllers
`account-controller`, `account-creation-controller`, `history-controller`, `transfer-controller`: validam entrada (`validateFields`, `parseIdParam`, cabeçalho `Idempotency-Key`) e chamam os services. Não reanalisado nesta varredura.

## services
`account-service` (dono do `Map` de contas: `findAccountById`, `listAccounts`, `addAccount`, `resetAccountStore`, `debit`, `credit`), `account-creation-service` (`createAccount`), `transfer-service` (`transfer` com idempotência e atomicidade, `listTransfers`, `findTransferById`, `resetTransferStore`), `history-service` (`getTransfer`, `listAccountTransfers`), `logger` (linhas de transferência concluída e recusada) e `uuid` (`isUuid`, `normalizeId`). Não reanalisado nesta varredura.

## models, errors, http, config
`models/*` (`Account`, `Transfer`, `StoredTransfer`, `IdempotencyRecord`; `SEED_ACCOUNTS` com 3 contas e `createdAt` fixo), `errors/domain-error.ts` (`ErrorCode`, `HTTP_STATUS_BY_CODE`, `DomainError`), `http/shared.ts` (`validateFields`, `parseIdParam`, `jsonBody`, `toHttpError`), `config/port.ts` (`parsePort`). Não reanalisado nesta varredura; o modelo `Account` atual deve ter o campo `status`, que o prose anterior não registrava.

## docs/openapi.yaml
Contrato OpenAPI 3.0.3 das operações, com `x-owner-unit` por operação, schemas `Account`, `AccountList`, `CreateAccountRequest`, `Transfer`, `TransferList`, `CreateTransferRequest`, `Error` (enum de códigos) e respostas reutilizáveis `RouteNotFound` e `InternalError`. Não reanalisado nesta varredura.

## README.md
Guia do projeto: requisitos, como rodar, contas de exemplo, tabela de endpoints e de erros, roteiro de curl, idempotência, interface web, console, testes opcionais. O store anterior notou que a seção "Interface web" estava defasada e que o arquivo terminava com texto UTF-16 solto. Não reanalisado nesta varredura.
