# Resumo do código: renovação visual do Star Bank

## Arquivos criados

- `scripts/copy-vendor.ts`: copia de `node_modules/` para `public/vendor/` os 7 arquivos que a página usa. Antes confere as versões (`bootstrap` 5.3.9, `bootstrap-icons` 1.13.2) e a existência de cada origem. Se algo não bater, para com `console.error` e código de saída 1. Roda com `npm run vendor:copy`.
- `.prettierignore`: contém `public/vendor/` (suposição do plano).
- `public/vendor/`: 7 arquivos copiados.
  - `bootstrap/css/bootstrap.min.css` e `bootstrap.min.css.map`
  - `bootstrap/LICENSE`
  - `bootstrap-icons/bootstrap-icons.min.css`
  - `bootstrap-icons/fonts/bootstrap-icons.woff2` e `bootstrap-icons.woff`
  - `bootstrap-icons/LICENSE`
- `tests/web/markup-integration.test.js`: 4 testes de marcação.

## Arquivos modificados

- `package.json`: `bootstrap` 5.3.9 e `bootstrap-icons` 1.13.2 em `devDependencies`, com versão exata, e o script `vendor:copy`. As `dependencies` não mudaram.
- `package-lock.json`: atualizado pelo `npm install`, que também trouxe `@popperjs/core` como dependência par do Bootstrap. Ele não é copiado nem servido.
- `public/index.html`: reescrito.
  - Carrega o CSS do Bootstrap e do Bootstrap Icons antes de `styles.css` e não tem nenhum `<script>` do Bootstrap.
  - As 8 telas viraram cartões, os botões usam `.btn`, os campos usam `form-*`, as listas usam `list-group` e o início e o menu ficaram em grade de blocos.
  - Os ícones agora são `bi` com `aria-hidden` e texto ao lado.
  - O botão do olho ganhou texto visível, e os dois `<dialog>` ficaram com estrutura de cartão.
  - Ids, `data-*`, `tabindex="-1"`, `aria-*` e `hidden` foram mantidos.
- `public/styles.css`: reescrito.
  - Paleta Star Bank em `--sb-*`, com as variáveis do Bootstrap redefinidas a partir dela e o comentário de contrastes no topo.
  - `[hidden] { display: none !important; }`.
  - Alvos de 48 px, foco visível de 3 px e `overflow-wrap`.
  - Grade de blocos, selo "Encerrada", `.message.error`, popups e `::backdrop`.
  - Bloco `prefers-reduced-motion`.
- `public/app.js`, com três mudanças e nenhuma outra:
  - duas referências novas, `source-balance-toggle-text` e `source-balance-toggle-icon`;
  - em `renderSourceBalance`, o texto e o ícone do olho acompanham o estado;
  - `button.className = "btn btn-outline-primary"` no botão "Usar esta conta".

Não foram alterados `src/`, `docs/`, `README.md`, `public/api-client.js`, `public/money.js`, `public/transfer-attempt.js`, os demais módulos de `public/`, `public/favicon.svg`, `.gitignore` e `AGENTS.md`. O hash do `git diff` desses caminhos é o mesmo antes e depois da obra. As alterações que `README.md`, `src/` e `docs/` já tinham de antes continuam como estavam.

## Decisões de implementação

- Cada `<section id="screen-*">` é o próprio cartão da tela. Os antigos `.card` internos (formulários, sessão, saldo, revisão e comprovante) viraram `.panel`, para não haver cartão dentro de cartão.
- A classe `.nav` dos botões de navegação virou `.screen-nav`, porque a `.nav` do Bootstrap tem estilos próprios. O `data-nav` ficou igual.
- O foco é um anel âmbar (`--sb-amber`, #ffb703) de 3 px entre dois halos azul-noite de 2 px, feito com `outline` (deslocamento de 2 px) e `box-shadow`. O âmbar tem cerca de 9:1 contra os halos dos dois lados e também sobre fundos azul-noite. O halo externo tem cerca de 15:1 sobre os fundos claros. A primeira versão usava um contorno azul-noite e foi ajustada a pedido da pessoa na aprovação da Geração de Código, para seguir a identidade âmbar. Nada mais da interface mudou nesse ajuste. Os contrastes estão no comentário do topo de `styles.css`.
- O ícone de alerta do popup é `bi-exclamation-lg`. O botão "Fechar" do popup de saldo insuficiente ganhou um contêiner `.actions`.
- Nenhum elemento alternado pelo JavaScript recebe classe `d-*` do Bootstrap. A busca por `d-flex`, `d-grid`, `d-block` e `d-inline` em `index.html` não encontra nada.

## Testes

- `node --test tests/web/markup-integration.test.js`: 4 de 4 passam.
- Os 10 arquivos de `tests/web/`: 56 de 56 passam (52 existentes e 4 novos).
- Backend: 27 de 27 passam.
- `npx eslint public tests/web scripts`: 0 erros.
- `npx prettier --check` nos arquivos do plano: sem diferenças. Em `.prettierignore` aparece só o aviso "No parser could be inferred", porque o Prettier não formata esse tipo de arquivo.
- HTTP: `/`, `/styles.css`, os dois CSS de `vendor/`, a fonte `.woff2` e a licença responderam 200. Foi num servidor temporário na porta 3101, encerrado em seguida, porque o servidor de desenvolvimento da porta 3000 não estava rodando.

## Revisão 2: origem fixa na conta da sessão (FR6)

Pedido da pessoa na aprovação de Build and Test, com o plano revisado e aprovado (Passos 8 a 10).

- `public/transfer-accounts.js`: nova função pura `transferDestinations(accounts, originId)`, que devolve as contas ativas diferentes da origem, na ordem da lista. `destinationAccounts` continua exportada e igual.
- `public/index.html`: o `<select id="from-account">` virou um texto somente leitura, `<p id="from-account" class="from-account" tabindex="-1" aria-labelledby="from-account-label">`. Foram acrescentados o rótulo "Conta de origem" e o texto de ajuda `#from-account-help`: "Para usar outra conta de origem, encerre a sessão e entre na conta desejada."
- `public/app.js`:
  - `fromSelect` aponta para o texto da origem, que mostra `labelOf(chosenFrom)` ou, antes de as contas carregarem, "Carregue as contas primeiro".
  - O destino usa `transferDestinations`. Sem destino possível, ele mostra só "Não há outra conta ativa para receber", com valor vazio, e "Revisar" abre E1 com foco no destino.
  - O envio usa `chosenFrom` como `fromAccountId`.
  - Saíram o ouvinte `change` e o `disabled` da origem.
  - O comentário FR6.6 está logo antes do `request("POST", "/transfers")`.
  - `FOCUS_TARGETS.from` continua apontando para `#from-account`, que agora recebe foco programático por `tabindex="-1"`.
- `public/styles.css`: só a regra `.from-account`. O foco programático sem contorno vem da regra `[tabindex="-1"]:focus`, que já existia.
- Se a conta da sessão deixar de estar ativa na lista carregada, `renderSelects` zera `chosenFrom`, como antes, e o envio abre E1 pela origem vazia.
- Testes: 3 de `transferDestinations` em `tests/web/transfer-accounts.test.js` e 1 de marcação, que confere que não há `<select id="from-account">` e que o texto tem `tabindex="-1"`. São 60 testes na interface e 27 no backend, todos passando. ESLint e Prettier estão sem erros.
- Revisão, confirmação, cancelamento, comprovante, botão do olho, popups e a chave de `attempts.keyFor` não mudaram. Nesta revisão não foram tocados `transfer-attempt.js`, `api-client.js`, `money.js`, `src/`, `docs/` e `README.md`.
- O salto de volta para a Análise de Requisitos desmarcou as caixas dos Passos 1 a 7 do plano. Elas foram marcadas de novo, porque esses passos já estavam feitos e verificados em Build and Test.
- **Limitação (FR6.6):** a origem fixa é só regra da interface. Sem autenticação, `POST /transfers` aceita qualquer `fromAccountId` numa chamada direta (curl, Postman).

## Testes escritos e não executados

Nenhum. A verificação manual no navegador (NFR1 a NFR5, FR2.4, FR3, FR5.3) não é um teste automatizado. Ela é feita na etapa Build and Test e pela pessoa, seguindo `unit-test-instructions.md`, seção "Verificação manual".

## Desvios do plano

- O foco ficou como anel âmbar com dois halos azul-noite (ver Decisões). O plano previa âmbar com um anel azul-noite. Essa é a forma pedida pela pessoa na aprovação.
- Os `.card` internos viraram `.panel`, e não ganharam classes do Bootstrap.
- O teste importa `URL` de `node:url`, sem mexer em `eslint.config.js`.
- A verificação HTTP rodou na porta 3101, num servidor temporário.
