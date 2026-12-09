# Plano de geração de código: renovação visual do Star Bank

## Summary

- Builds: revisão 2 da interface Star Bank já renovada (Bootstrap 5.3.9 local), agora com a origem da transferência fixa na conta da sessão e o destino só com contas ativas diferentes dela
- Touches: revisão 2 muda public/index.html, public/app.js, public/transfer-accounts.js, tests/web/transfer-accounts.test.js e tests/web/markup-integration.test.js; o resto da renovação (Passos 1 a 7) já está feito
- Tests: revisão 2 acrescenta 4 testes unitários (3 da função de destino e 1 de marcação), total de 60 na interface e 27 no backend, mais verificação no navegador real

## Dependências e como os arquivos são servidos

- **Dependências novas**, só de desenvolvimento e com versão exata: `bootstrap@5.3.9` e `bootstrap-icons@1.13.2`. Comando: `npm install --save-dev --save-exact bootstrap@5.3.9 bootstrap-icons@1.13.2`.
  - O npm também instala `@popperjs/core` em `node_modules/`, porque o Bootstrap o declara como dependência par. Ele não é copiado nem servido: a página não usa o JavaScript do Bootstrap (FR1.3).
  - Nenhuma dependência de produção muda: `dependencies` continua só com `express`.
- **Cópia local:** um script novo, `scripts/copy-vendor.ts`, roda com `npm run vendor:copy` (via `tsx`, como `scripts/concurrency-check.ts`) e copia de `node_modules/` para `public/vendor/` só o que a página usa:
  - `bootstrap/dist/css/bootstrap.min.css` e `bootstrap.min.css.map` vão para `public/vendor/bootstrap/css/`;
  - `bootstrap/LICENSE` vai para `public/vendor/bootstrap/LICENSE`;
  - `bootstrap-icons/font/bootstrap-icons.min.css` vai para `public/vendor/bootstrap-icons/`;
  - `bootstrap-icons/font/fonts/bootstrap-icons.woff2` e `bootstrap-icons.woff` vão para `public/vendor/bootstrap-icons/fonts/`;
  - `bootstrap-icons/LICENSE` vai para `public/vendor/bootstrap-icons/LICENSE`.
- **Como o navegador recebe os arquivos:** o `express.static` de `src/app.ts`, que já serve `public/`, entrega esses arquivos sem nenhuma mudança no backend. `index.html` os carrega por caminho relativo (`vendor/bootstrap/css/bootstrap.min.css`, `vendor/bootstrap-icons/bootstrap-icons.min.css`), antes de `styles.css`. O CSS dos ícones acha as fontes em `fonts/`, ao lado dele. Nada sai de `127.0.0.1:3000`.
- **Os arquivos copiados ficam no repositório**, para a interface funcionar logo depois de um clone, sem rodar o script. O script só serve para refazer a cópia.

## Assumptions

- **Arquivo novo `.prettierignore`** com a linha `public/vendor/`, criado no Passo 2. Nenhum requisito pede esse arquivo. A obra precisa dele porque `npm run format` (`prettier --write .`) reformataria o CSS minificado de terceiros. O Prettier 3 continua lendo o `.gitignore` também.

## Passos

### Passo 1: Dependências e cópia local (FR1.1, FR1.2, FR1.4)

- [x] Rodar `npm install --save-dev --save-exact bootstrap@5.3.9 bootstrap-icons@1.13.2`. Conferir que `package.json` mostra `"bootstrap": "5.3.9"` e `"bootstrap-icons": "1.13.2"` em `devDependencies`, sem `^`.
- [x] Criar `scripts/copy-vendor.ts`:
  - copia exatamente os arquivos da lista acima, criando as pastas;
  - antes de copiar, lê o `package.json` de cada pacote em `node_modules/` e para com uma mensagem clara (`console.error` e código de saída 1) se a versão não for a esperada ou se um arquivo de origem faltar;
  - no fim, lista o que copiou com `console.log`.
- [x] Acrescentar o script `"vendor:copy": "tsx scripts/copy-vendor.ts"` em `package.json`.
- [x] Rodar `npm run vendor:copy` e conferir que os 7 arquivos existem em `public/vendor/`.

### Passo 2: Configuração do formatador

- [x] Criar `.prettierignore` com `public/vendor/` (ver Assumptions).

### Passo 3: Estrutura de `public/index.html` (FR1.1, FR1.3, FR2.1 a FR2.4, FR3.2, FR4.1 a FR4.6, FR5.1, FR5.2, NFR1)

- [x] No `<head>`, carregar nesta ordem `vendor/bootstrap/css/bootstrap.min.css`, `vendor/bootstrap-icons/bootstrap-icons.min.css` e `styles.css`. Não há nenhum `<script>` do Bootstrap e nenhum endereço `http://` ou `https://`.
- [x] **Moldura:** o conteúdo fica num contêiner centralizado com largura máxima. O cabeçalho mantém o SVG da marca (`#star-mark` e "Star Bank") e o indicador `#steps`, com os mesmos `data-step` e `aria-current`.
- [x] **Cartões:** em cada uma das oito `<section id="screen-...">`, o conteúdo vai num `card`, com título, `card-body` e uma área de ações no fim. Se a tela já tiver um elemento `.card` ou um `<form class="card">` (`create-form`, `close-form`), ele recebe as classes do Bootstrap no lugar de ganhar um novo invólucro.
  - Ficam iguais: o id da seção, `aria-labelledby`, o atributo `hidden` e o título com `tabindex="-1"`.
  - As três visões da transferência (`transfer-form`, `transfer-review`, `transfer-receipt`) seguem a mesma regra.
- [x] **Botões:** todo botão ganha `.btn` mais um papel.
  - `btn-primary`: uma ação de avanço por tela, por exemplo "Revisar", "Confirmar", "Criar conta" e a primeira ação do início.
  - `btn-outline-primary` ou `btn-secondary`: voltar, sair e ações neutras.
  - `btn-danger` ou `btn-outline-danger`: encerrar conta e confirmar encerramento.
  - As classes antigas (`btn-primary`, `btn-secondary`, `btn-danger`, `btn-tile`, `btn-eye`) são trocadas ou mantidas só quando o CSS ainda precisar delas.
  - Continuam: o `id`, o `data-testid`, o `data-nav`, o `data-quick-amount`, o `type`, `aria-*` e `hidden`.
- [x] **Grade de blocos do início e do menu:** os botões de opção ficam como filhos diretos de um contêiner com classe própria (`tile-grid`). Essa classe usa CSS grid em `styles.css`: 1 coluna até 575 px, 2 colunas a partir de 576 px e 3 a partir de 992 px no menu.
  - Os botões que o JavaScript esconde (por exemplo "Criar conta fictícia" e "Encerrar conta" na sessão de conta encerrada) não ganham classe `d-*` nem coluna própria. Assim um botão escondido não deixa um buraco (FR2.3).
- [x] **Campos:** os rótulos usam `form-label`, os inputs `form-control` e os selects `form-select`. Os valores rápidos (`data-quick-amount`) ficam numa linha de botões que quebra em telas estreitas.
- [x] **Listas:** `accounts-list`, `history-list`, as linhas da revisão e `receipt-list` usam `list-group` no `<ul>` ou no `<ol>`. Os `li` que o JavaScript cria são estilizados por um seletor no pai em `styles.css`, sem mexer em `app.js`.
- [x] **Ícones:** os `<svg class="icon"><use href="#i-..."/></svg>` dão lugar a `<i class="bi bi-..." aria-hidden="true"></i>`, sempre ao lado do texto que já existe. Os `<symbol id="i-...">` do sprite saem, e `#star-mark` fica. Ícones:
  - saldo: `bi-wallet2`;
  - transferência: `bi-arrow-left-right`;
  - extrato: `bi-receipt`;
  - nova conta: `bi-person-plus`;
  - encerrar conta: `bi-x-circle`;
  - sair ou encerrar sessão: `bi-box-arrow-right`;
  - voltar: `bi-arrow-left`;
  - mostrar ou ocultar: `bi-eye` ou `bi-eye-slash`.
- [x] **Botão do olho (`source-balance-toggle`):** ganha `<i id="source-balance-toggle-icon" class="bi bi-eye" aria-hidden="true"></i>` e `<span id="source-balance-toggle-text">Mostrar saldo</span>` como texto visível (FR5.3). O id, o `aria-controls`, o `aria-pressed` e o `data-testid` ficam.
- [x] **Popups:** os dois `<dialog>` mantêm ids, `aria-labelledby`, `aria-describedby` e botões, e ganham a estrutura e as classes de cartão (título, texto, área de botões com `.btn`). O componente modal do Bootstrap não é usado.

### Passo 4: Estilo em `public/styles.css` (FR3.1, FR3.3, FR4.1 a FR4.6, NFR1 a NFR5)

- [x] Reescrever `styles.css` para ser carregado depois do Bootstrap:
  - **Cores da marca:** `--sb-night` (azul-noite), `--sb-amber` (âmbar), `--sb-mint` (verde-menta) e tons de apoio. Um comentário no topo registra os contrastes calculados (NFR4).
  - **Variáveis do Bootstrap redefinidas** a partir dessas cores: `--bs-primary` e `--bs-primary-rgb` (azul-noite), `--bs-body-bg` (claro neutro), `--bs-body-color`, `--bs-border-radius`, `--bs-link-color`, `--bs-focus-ring-color`. Também as variáveis dos botões `.btn-primary`, `.btn-outline-primary` e `.btn-danger` (`--bs-btn-bg`, `--bs-btn-hover-bg` e parecidas), para que o primário seja azul-noite e não o azul padrão do Bootstrap.
  - **Cabeçalho:** fundo azul-noite com a marca. O passo atual do indicador fica em âmbar. O fundo da página e os cartões são neutros e claros. O verde-menta aparece só em sucesso: o comprovante e as mensagens de sucesso (FR3.3).
  - **`[hidden] { display: none !important; }`** continua (FR2.3).
  - **Alvos de toque:** `.btn`, `.form-control` e `.form-select` com `min-height: 48px`, e `.btn` com `min-width: 48px` (NFR2).
  - **Foco:** `:focus-visible` com contorno de 3 px em âmbar escuro e um anel interno azul-noite, para ter pelo menos 3:1 tanto sobre fundo claro quanto sobre o cabeçalho escuro. Os títulos `[tabindex="-1"]` continuam sem contorno (NFR3).
  - **Largura:** `overflow-wrap: anywhere` em valores, nomes e linhas de lista, e nada de `min-width` fixo maior que 288 px, para não haver rolagem horizontal em 320 px (NFR1).
  - **Elementos já existentes:** estilos para `.tile-grid`, os blocos, `.closed-tag` (etiqueta "Encerrada" como selo), `.message` e `.message.error` (hoje sem regra), os `<dialog>` e `::backdrop`.
  - **Movimento reduzido:** `@media (prefers-reduced-motion: reduce)` zera `transition`, `animation` e `scroll-behavior`, incluindo as transições de `.btn`, `.form-control` e `.form-select` do Bootstrap (NFR5).

### Passo 5: Ajustes mínimos em `public/app.js` (FR2.5, FR4.2, FR5.3)

- [x] Em `renderAccountsList`, o botão "Usar esta conta" ganha `button.className = "btn btn-outline-primary"`. O texto, o `aria-label`, o `data-testid` e o clique ficam iguais.
- [x] Em `renderSourceBalance`, junto do `aria-label` que já existe, atualizar o texto de `#source-balance-toggle-text` ("Mostrar saldo" ou "Ocultar saldo") e trocar a classe de `#source-balance-toggle-icon` entre `bi-eye` e `bi-eye-slash`. As duas novas referências por id são declaradas no início, com os demais `$(...)`.
- [x] Nenhuma outra linha de `app.js` muda.

### Passo 6: Testes da interface, depois da implementação (FR1.1 a FR1.3, FR2.1, FR2.2, FR2.6)

- [x] Verificar que o executor de testes atual funciona: `node --test` com os arquivos de `tests/web/`.
- [x] Criar `tests/web/markup-integration.test.js` (node:test, só `node:fs`, `node:path` e `node:url`, sem dependência nova), com 4 testes:
  1. Todo id buscado com `$("...")` em `public/app.js` existe como `id="..."` em `public/index.html` (FR2.2). Esse é o caminho feliz.
  2. As oito seções `screen-*`, as três visões da transferência e os dois `<dialog>` existem com seus ids (FR2.1).
  3. `index.html` e `styles.css` não têm `http://` nem `https://` em `href`, `src` ou `url(...)`, e `index.html` não tem `<script>` que aponte para `vendor/` (FR1.2, FR1.3). Esse é um caso de borda.
  4. Os arquivos que `index.html` carrega de `vendor/` existem em `public/`, a fonte `bootstrap-icons.woff2` existe em `vendor/bootstrap-icons/fonts/`, e o cabeçalho de `bootstrap.min.css` diz `v5.3.9` (FR1.1, FR1.4). Esse é outro caso de borda.
- [x] Rodar o arquivo novo e os 52 testes existentes da interface. Rodar também os 27 do backend, que não devem mudar (FR2.6).

### Passo 7: Verificação no servidor local e formatação (FR1.1, FR1.2, FR2.4)

- [x] Rodar `npx prettier --check public/index.html public/styles.css public/app.js tests/web/markup-integration.test.js scripts/copy-vendor.ts package.json .prettierignore` e `npx eslint public tests/web scripts`.
- [x] Com o servidor de desenvolvimento em http://127.0.0.1:3000/, conferir que `/`, `/styles.css`, `/vendor/bootstrap/css/bootstrap.min.css`, `/vendor/bootstrap-icons/bootstrap-icons.min.css` e `/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2` respondem 200.
- [x] Conferir que `src/`, `docs/`, `README.md`, `public/api-client.js`, `public/money.js` e `public/transfer-attempt.js` continuam sem diferença (FR2.5).

## Revisão 2: origem fixa na conta da sessão (FR6)

Pedido da pessoa na aprovação de Build and Test, convertido em FR6.1 a FR6.6 em `requirements.md`. Os Passos 1 a 7 continuam feitos e não são refeitos. Os Passos 8 a 10 só mudam a escolha de origem e destino da transferência.

### Passo 8: Função pura do destino, depois da implementação (FR6.3, FR6.4)

- [x] Em `public/transfer-accounts.js`, acrescentar `transferDestinations(accounts, originId)`, uma função pura exportada. Ela devolve as contas com `status` diferente de `closed` e `id` diferente de `originId`, na ordem da lista. A função `destinationAccounts` continua exportada e igual.
- [x] Em `tests/web/transfer-accounts.test.js`, acrescentar 3 testes:
  1. tira a origem e as contas encerradas e mantém a ordem (caminho feliz);
  2. lista só com a origem e contas encerradas dá lista vazia (FR6.4, borda);
  3. lista vazia dá lista vazia (borda).
- [x] Rodar `node --test tests/web/transfer-accounts.test.js`.

### Passo 9: Origem somente leitura em `public/index.html` e `public/app.js` (FR6.1, FR6.2, FR6.4, FR6.5, FR6.6)

- [x] Em `index.html`, no lugar de `<select id="from-account">` e do seu `<label for="from-account">`:
  - um rótulo visível "Conta de origem" (`<span class="form-label" id="from-account-label">`);
  - o texto somente leitura `<p id="from-account" class="from-account" tabindex="-1" aria-labelledby="from-account-label">`, sem `<select>`;
  - o texto de ajuda `<p id="from-account-help" class="form-text">Para usar outra conta de origem, encerre a sessão e entre na conta desejada.</p>`.

  O `tabindex="-1"` faz o texto receber o foco programático dos popups com chave `from`, sem entrar na ordem do Tab (FR6.1). O resto do formulário (saldo, olho, destino, valor, valores rápidos, Limpar, Revisar) fica igual.
- [x] Em `app.js`:
  - `fromSelect` vira a referência ao texto `#from-account`, com o mesmo `$("from-account")`;
  - `FOCUS_TARGETS.from` continua apontando para ele;
  - `openTransfer` continua definindo `chosenFrom` como o id da conta da sessão;
  - `renderSelects` escreve o rótulo da conta da sessão no texto (`textContent`, com `displayLabel` ou `labelOf` como hoje) e preenche o destino com `transferDestinations(accounts, chosenFrom)`.
- [x] Também em `app.js`:
  - quando a lista de destinos está vazia, o destino mostra só a opção "Não há outra conta ativa para receber", com valor vazio (FR6.4);
  - o envio do formulário usa `chosenFrom` como `fromAccountId` (no lugar de `fromSelect.value`);
  - o ouvinte `change` do antigo seletor de origem sai;
  - `updateTransferControls` deixa de desabilitar a origem, que não é mais controle.

  A regra de E1 fica igual: com destino vazio, o popup foca o destino.
- [x] Junto da montagem do pedido de transferência em `app.js`, acrescentar o comentário: "FR6.6: a origem fixa na conta da sessão é só regra da interface. A API não tem autenticação nesta versão e aceita qualquer fromAccountId numa chamada direta."
- [x] Ficam iguais: revisão, confirmação, cancelamento, comprovante, saldo com o olho, popups e a chamada `attempts.keyFor({ fromAccountId, toAccountId, amountCents })`. `transfer-attempt.js` e `api-client.js` não mudam (FR6.5).
- [x] Em `styles.css`, só se for preciso: um estilo para `.from-account` (texto em destaque, `overflow-wrap: anywhere`) e para o foco programático dele, sem contorno, como os títulos com `tabindex="-1"`. Nada mais do CSS muda.

### Passo 10: Testes de marcação e verificação (FR6.1, FR2.2, FR2.6)

- [x] Em `tests/web/markup-integration.test.js`, acrescentar 1 teste: `index.html` não tem `<select id="from-account">`, e o elemento `id="from-account"` existe com `tabindex="-1"` (FR6.1, borda). Os 4 testes atuais continuam.
- [x] Rodar os 10 arquivos de `tests/web/` (esperado: 60) e os 27 do backend. Rodar também `npx eslint public tests/web scripts` e `npx prettier --check public/index.html public/app.js public/styles.css public/transfer-accounts.js tests/web/transfer-accounts.test.js tests/web/markup-integration.test.js`.
- [x] Conferir que `src/`, `docs/`, `README.md`, `public/api-client.js`, `public/money.js` e `public/transfer-attempt.js` continuam sem diferença causada por esta obra.

## Verificação manual no navegador (Build and Test e a pessoa)

Para NFR1 a NFR5, FR2.4, FR3 e FR5.3, a lista de passos fica em `unit-test-instructions.md`, seção "Verificação manual":

- as cinco larguras, cada uma com a expressão de rolagem horizontal no console;
- navegação só por teclado;
- emulação de movimento reduzido;
- contraste;
- cada fluxo, com um erro em popup e a tecla Esc.

## Rastreabilidade

| Passo | Requisitos |
|---|---|
| 1 | FR1.1, FR1.2, FR1.4 |
| 2 | (configuração, ver Assumptions) |
| 3 | FR1.1, FR1.3, FR2.1 a FR2.4, FR3.2, FR4.1 a FR4.6, FR5.1, FR5.2, FR5.3, NFR1 |
| 4 | FR3.1, FR3.3, FR4.1 a FR4.6, NFR1 a NFR5 |
| 5 | FR2.5, FR4.2, FR5.3 |
| 6 | FR1.1 a FR1.4, FR2.1, FR2.2, FR2.6 |
| 7 | FR1.1, FR1.2, FR2.4, FR2.5 |
| 8 | FR6.3, FR6.4 |
| 9 | FR6.1, FR6.2, FR6.4, FR6.5, FR6.6, FR2.5 |
| 10 | FR6.1, FR2.2, FR2.6 |

## O que não muda

`src/` (inclusive `src/app.ts`), `docs/`, `README.md`, `public/api-client.js`, `public/money.js`, `public/transfer-attempt.js`, os módulos puros de `public/` exceto `transfer-accounts.js` (`account-status.js`, `error-dialogs.js` e os demais), `public/favicon.svg`, `.gitignore` e `AGENTS.md`. Nada de commit nem push.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: o desenvolvedor escolheu test-after \"pela simplicidade\" na entrevista (Q1, opção A). Não há código nem testes anteriores no repositório que indiquem outra metodologia.\n- **Ordering**: Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.\n- Testes são unitários, simples e opcionais, e servem de exemplo das regras de negócio. Testes de integração HTTP ficam fora do escopo inicial.\n- Não há cobertura mínima. Testes e cobertura são desejáveis, mas não condicionam a conclusão da entrega.\n- Não há CI nem GitHub Actions. Rodar testes localmente é opcional.\n- Nenhuma ferramenta de testes é obrigatória. Jest é apenas uma sugestão, a ser decidida na etapa de arquitetura ou em Construction.\n- Os arquivos de teste, quando existirem, ficam ao lado do código (por exemplo, `transfer-service.test.ts`).\n- Os dados de teste são fixtures fixas, em JSON simples e determinístico.\n- A validação principal é manual, com Postman ou curl."
    },
    {
      "layer": "project",
      "text": "- ALWAYS seguir nos planos de código a prática de testes aprovada: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI (learned 2026-12-05)"
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:b7d5d6bef76b0241e65c7db323c7c4080d9a42027312996e7bc3282f36c42ed1",
  "contract_sha256": "sha256:2d0a61796c6d8b42d556a2b0ce9a71dedafbdbd309ef4cca9df79ac9a9b92cb4"
}
```
