# Instruções de testes unitários: renovação visual do Star Bank

## Executor e configuração

- Executor: o `node:test` nativo do Node 22 ou mais novo. Não há configuração extra, dependência de teste nova nem navegador.
- Os testes da interface ficam em `tests/web/` e importam módulos puros de `public/` ou leem arquivos de `public/` com `node:fs`.
- Antes do primeiro teste novo, o executor já está pronto: os 52 testes atuais da interface rodam com o comando abaixo.

## Como rodar os testes desta mudança

Todos os comandos rodam a partir da raiz do projeto, exatamente como estão escritos.

Teste novo de marcação e integração (4 testes):

```
node --test tests/web/markup-integration.test.js
```

Revisão 2, função de destino (os testes atuais de `destinationAccounts` mais 3 de `transferDestinations`):

```
node --test tests/web/transfer-accounts.test.js
```

Testes da interface que já existem, mais os novos (60 testes no total na revisão 2: 52 anteriores, 5 de marcação e 3 de `transferDestinations`):

```
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js tests/web/close-dialogs.test.js tests/web/markup-integration.test.js
```

Testes do backend (27 testes), para confirmar que nada mudou:

```
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts
```

## O que o teste novo cobre

Arquivo `tests/web/markup-integration.test.js`:

1. **Caminho feliz:** todo id buscado com `$("...")` em `public/app.js` existe como `id="..."` em `public/index.html` (FR2.2).
2. As oito telas (`screen-start`, `screen-accounts`, `screen-menu`, `screen-balance`, `screen-transfer`, `screen-history`, `screen-create`, `screen-close`), as visões `transfer-form`, `transfer-review` e `transfer-receipt`, e os dois `<dialog>` (`insufficient-dialog`, `close-confirm-dialog`) existem (FR2.1).
3. **Borda, recurso externo:** `index.html` e `styles.css` não têm `http://` nem `https://` em `href`, `src` ou `url(...)`, e não há `<script>` do Bootstrap (FR1.2, FR1.3).
4. **Borda, arquivo local ausente:** cada arquivo de `vendor/` que `index.html` carrega existe em `public/`, a fonte `vendor/bootstrap-icons/fonts/bootstrap-icons.woff2` existe e o cabeçalho de `bootstrap.min.css` diz `v5.3.9` (FR1.1, FR1.4).

5. **Revisão 2, borda:** `index.html` não tem `<select id="from-account">`, e o elemento `id="from-account"` existe com `tabindex="-1"` (FR6.1).

Revisão 2, `tests/web/transfer-accounts.test.js`, função `transferDestinations` (FR6.3, FR6.4):

1. **Caminho feliz:** tira a origem e as contas encerradas e mantém a ordem.
2. **Borda:** uma lista só com a origem e contas encerradas dá lista vazia.
3. **Borda:** uma lista vazia dá lista vazia.

Os dados são contas fictícias fixas, no mesmo formato de `GET /accounts` (`id`, `holderName`, `balanceCents`, `status`, `createdAt`).

## Metas de cobertura

Não há cobertura mínima (prática da equipe e do projeto). A meta é a da estratégia Minimal: um teste por requisito verificável sem navegador. Os 52 testes existentes da interface e os 27 do backend continuam passando.

## Mocks e dados de teste

Não há mocks. Os testes leem os próprios arquivos do projeto (`public/index.html`, `public/app.js`, `public/styles.css` e os arquivos de `public/vendor/`) a partir de caminhos resolvidos com `fileURLToPath(new URL("../../public/...", import.meta.url))`, sem rede e sem servidor.

## Verificação manual

Os requisitos visuais e de acessibilidade são verificados à mão, com o servidor em http://127.0.0.1:3000/ (`npm run dev`) e as ferramentas de desenvolvedor do navegador.

1. **Recursos locais (FR1.1, FR1.2):** na aba Rede, recarregar a página sem cache. `bootstrap.min.css`, `bootstrap-icons.min.css` e `bootstrap-icons.woff2` respondem 200 de `127.0.0.1:3000`, e não aparece nenhum outro domínio.
2. **Layout (NFR1):** no modo responsivo, em 320, 375, 768, 1024 e 1280 px, abrir cada tela e rodar no console `document.documentElement.scrollWidth <= window.innerWidth`, que deve dar `true`. Nenhum texto ou botão sai do cartão.
3. **Alvos (NFR2):** inspecionar um botão, um campo e um select de cada tela. A altura calculada é de pelo menos 48 px, e a largura do botão também.
4. **Foco (NFR3):** percorrer cada tela e os dois popups só com Tab e Shift+Tab. Todo controle mostra um contorno visível, e no popup o foco não sai dele.
5. **Contraste (NFR4):** com o seletor de cor das ferramentas, conferir o texto sobre o cabeçalho azul-noite, sobre o botão principal, sobre o destaque âmbar, sobre o verde-menta do comprovante e o texto de apoio dos cartões. O texto normal deve ter pelo menos 4,5:1.
6. **Movimento reduzido (NFR5):** emular `prefers-reduced-motion: reduce` em Renderização e conferir em Estilos calculados que `transition` de `.btn` fica `none` ou com duração zero.
7. **Fluxos (FR2.4):** percorrer cada fluxo:
   - criar uma conta fictícia;
   - escolher uma conta;
   - consultar o saldo;
   - transferir com revisão e comprovante, e provocar o popup de saldo insuficiente e fechá-lo com Esc;
   - ver o extrato;
   - encerrar uma conta com saldo zero, incluindo o estado vazio do encerramento;
   - abrir a sessão de uma conta encerrada, em que "Criar conta fictícia" fica escondido;
   - encerrar a sessão.
8. **Ícones e rótulos (FR5.2, FR5.3):** todo ícone está ao lado de um texto. O botão do olho mostra "Mostrar saldo" e passa a "Ocultar saldo", trocando o ícone, a cada clique.
10. **Origem fixa (FR6, revisão 2):**
    - entrar em Ana Souza e abrir a transferência: a origem mostra "Ana Souza" como texto, sem seletor, com o texto de ajuda;
    - o destino não lista Ana nem contas encerradas;
    - provocar um popup cuja chave de foco é `from` e fechá-lo: `document.activeElement.id` deve ser `from-account`;
    - encerrar a sessão, entrar em Bruno Lima: a origem passa a "Bruno Lima";
    - concluir uma transferência pequena: o comprovante aparece;
    - com uma única conta ativa, o destino mostra "Não há outra conta ativa para receber", e "Revisar" abre E1 com foco no destino.
9. **Identidade (FR3):** em cada tela, há no máximo um botão principal azul-noite, o âmbar só aparece em destaques e o verde-menta só em sucesso.
