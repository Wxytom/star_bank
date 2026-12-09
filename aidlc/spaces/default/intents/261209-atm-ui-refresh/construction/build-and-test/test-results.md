# Resultados de build e testes: renovação visual do Star Bank

Data: 2026-12-09. Rodada da revisão 2 (FR6, origem fixa na conta da sessão), que substitui a rodada anterior. Ambiente: Windows, Node 22 ou mais novo, Microsoft Edge 158 headless (motor Chromium) para as verificações no navegador. O servidor de desenvolvimento estava em http://127.0.0.1:3000/, reiniciado antes da revisão, com as três contas de exemplo.

## Build

| Comando | Saída | Resultado |
|---|---|---|
| `npm run build` | `tsc` sem mensagens | Sucesso (código 0) |
| `npx eslint public tests/web scripts` | sem mensagens | Sucesso, 0 erros |
| `npx prettier --check` (8 arquivos: `index.html`, `styles.css`, `app.js`, `transfer-accounts.js`, os dois testes alterados, `copy-vendor.ts`, `package.json`) | "All matched files use Prettier code style!" | Sucesso |

## Testes automatizados

| Comando | Total | Passaram | Falharam | Ignorados |
|---|---|---|---|---|
| `node --test` nos 10 arquivos de `tests/web/` | 60 | 60 | 0 | 0 |
| `node --import tsx --test` nos 5 arquivos de `src/services/*.test.ts` | 27 | 27 | 0 | 0 |

Os comandos com escopo menor das instruções de teste (`markup-integration.test.js`, `transfer-accounts.test.js`) já estão dentro do primeiro comando e não foram contados duas vezes.

Testes novos da revisão 2, todos passaram:
- três de `transferDestinations`:
  - tira a origem e as contas encerradas, mantendo a ordem;
  - só com a origem e contas encerradas, devolve lista vazia;
  - com lista vazia, devolve lista vazia;
- um de marcação: não há `<select id="from-account">`, e o texto da origem tem `tabindex="-1"`.

Os 5 testes de `transfer-attempt.test.js` (idempotência) passaram sem mudança.

Cobertura: não há cobertura mínima no projeto.

## Verificação num navegador real (Edge 158 headless, via DevTools Protocol)

Um script temporário dirigiu o Edge headless contra http://127.0.0.1:3000/. Ele usou só módulos do Node e foi apagado depois. Os fluxos foram feitos com cliques e teclas de verdade.

| Verificação | Resultado |
|---|---|
| Requisições (FR1.1, FR1.2) | Nenhuma requisição para fora de `127.0.0.1:3000`. |
| Rolagem horizontal (NFR1) | Em 320, 375, 768, 1024 e 1280 px, nas 8 telas e nas 3 visões da transferência: nenhuma rolagem horizontal. A tela de transferência já tem o novo texto de origem. |
| Alvos (NFR2) | Nenhum botão, campo ou select visível abaixo de 48 px. |
| Contraste de texto (NFR4) | O menor contraste encontrado foi 6,57:1, sem nenhum texto abaixo do mínimo. |
| Foco (NFR3) e movimento reduzido (NFR5) | O CSS do foco e do movimento reduzido não mudou nesta revisão, só entrou a regra `.from-account`. Valem as medições da rodada anterior: anel âmbar de 3 px com halos azul-noite (cerca de 9,2:1 e 15:1) e durações em 0 com `prefers-reduced-motion: reduce`. |
| Fluxo A: origem fixa e transferência que dá certo (FR6.1, FR6.3, FR6.5) | Entrando em Ana Souza e abrindo a transferência, a origem é um `<p>` com "Ana Souza" e `tabindex="-1"`. O texto de ajuda aparece e não há `select#from-account`. O destino lista só Bruno Lima e Carla Dias. `focus()` no texto da origem funciona. Com R$ 1,00 para Bruno, a revisão mostra "Origem: Ana Souza / Destino: Bruno Lima / Valor: R$ 1,00", e Confirmar envia `POST /transfers` com o corpo `{"fromAccountId":"…5e01","toAccountId":"…5e02","amountCents":100}` (o id de Ana) e o cabeçalho `Idempotency-Key`. O comprovante aparece, com "Novo saldo da origem: R$ 999,00". |
| Fluxo B: trocar de origem (FR6.2) | "Encerrar sessão" volta à tela inicial. Entrando em Bruno Lima, a origem passa a "Bruno Lima", e o destino lista Ana Souza e Carla Dias. |
| Fluxo C: foco devolvido à origem (FR6.1) | Foi criada pela API a conta "Conta Foco Origem", com saldo 0. A sessão entrou nela, e a transferência foi preenchida e revisada. A conta foi então encerrada pela API (200) e o Confirmar foi clicado. O popup diz "A conta de origem está encerrada." (E21, chave de foco `from`). Com Esc, `document.activeElement.id` é `from-account`, sem contorno visível, como os outros alvos de foco programático. |
| Fluxo D: sem destino possível (FR6.4) | A resposta de `GET /accounts` foi interceptada no navegador para deixar só Bruno ativo; o servidor não mudou. A origem é "Bruno Lima", e o destino tem só a opção "Não há outra conta ativa para receber", com valor vazio. Com R$ 1,00, Revisar abre o popup E1 ("Escolha a conta de origem e a de destino."), sem nenhum `POST /transfers`. Com Esc, o foco vai para `to-account`. |
| Erros no console | Só o 422 esperado do Fluxo C. Nenhuma exceção de JavaScript. |

### Ajuste pedido na aprovação: texto do E1

A pessoa pediu na aprovação de Build and Test: "“Escolha uma conta de destino.” e repetir a verificação desse caso."

- **`public/error-dialogs.js`:** nova constante `MSG_CHOOSE_DESTINATION = "Escolha uma conta de destino."`. O E1 a usa quando só o destino falta (`fromEmpty` diferente de `true`). Quando a origem também falta, o texto continua "Escolha a conta de origem e a de destino.". Isso só acontece se a conta da sessão deixar de estar ativa na lista carregada. O foco não mudou: `from` se a origem falta, `to` nos outros casos.
- **`tests/web/error-dialogs.test.js`:** o teste do E1 agora confere também o novo texto. O total continua 60 testes na interface, todos passando. ESLint e Prettier sem erros.
- **Verificação repetida no navegador real (Edge 158 headless):**
  - **Sem destino possível:** a lista de contas foi interceptada para deixar só Bruno ativo. A origem é "Bruno Lima" e o destino tem só "Não há outra conta ativa para receber". Revisar abre o popup "Confira os dados / Escolha uma conta de destino.", sem nenhum `POST /transfers`. Com Esc, o popup fecha e o foco vai para `to-account`.
  - **Destinos disponíveis, nenhum escolhido:** com a lista real, o destino tem "Escolha uma conta", Ana Souza e Carla Dias. O resultado é o mesmo texto, sem chamada à API, e o foco vai para `to-account` depois do Esc.
  - Nenhum erro no console.

### Observações

- Os fluxos deixaram dados de teste no servidor em memória: Ana Souza com R$ 999,00, Bruno Lima com R$ 501,00 e a conta "Conta Foco Origem", já encerrada. Reiniciar o servidor apaga tudo.
- Não foram percorridos com cliques nesta rodada: criar conta, extrato e encerrar conta pela interface. A lógica dessas telas não mudou, e as medições de layout, alvos e contraste as incluem.
- Firefox e Safari não foram testados.

## Arquivos que não deviam mudar (FR2.5)

`git status` não mostra mudança em `public/api-client.js`, `public/money.js` e `public/transfer-attempt.js`. As alterações que aparecem em `README.md`, `docs/`, `src/` e `public/error-dialogs.js` são da mudança anterior (encerramento de conta), ainda sem commit. Esta obra não tocou nesses arquivos.

## Limitação registrada (FR6.6)

A origem fixa é regra da interface. Sem autenticação, `POST /transfers` aceita qualquer `fromAccountId` de conta ativa numa chamada direta (curl, Postman). O comentário está em `public/app.js`, logo antes da chamada `request("POST", "/transfers")`.

## Falhas

Nenhuma.
