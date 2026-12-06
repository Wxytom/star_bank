# Resumo da Geração de Código — U4 `u4-web-ui`

## Arquivos
| Arquivo | Ação | O que faz |
|---|---|---|
| `public/money.js` | criado | `parseReaisToCents(texto, { allowZero })` (regex ancorada, `BigInt`, limite de 9007199254740991 centavos, recusa de zero sem `allowZero`) e `formatCents` (`R$ 1.234,56` sem ponto flutuante) |
| `public/transfer-attempt.js` | criado | `createTransferAttempts()`: guarda só em memória a tentativa mais recente e reutiliza a `Idempotency-Key` só após falha de comunicação com os mesmos origem, destino e valor |
| `public/api-client.js` | criado | `request(método, caminho, { body, idempotencyKey })`: só caminhos começando com `/`, JSON com `Content-Type`, tempo limite de 10 segundos (o cronômetro só é cancelado depois de ler o corpo); devolve `success`, `api-error` ou `communication-failure` |
| `public/index.html` | criado | página única em português com Contas, Criar conta, Transferência e Histórico; rótulos visíveis e áreas `aria-live` |
| `public/styles.css` | criado | estilo mínimo; o erro aparece em texto e sublinhado, não só em cor |
| `public/app.js` | criado | monta a página: lista de contas, formulários, histórico, estados, descarte de respostas antigas e controles desativados sem contas prontas |
| `tests/web/money.test.js` | criado | 8 testes unitários opcionais com `node:test` |
| `tests/web/transfer-attempt.test.js` | criado | 5 testes unitários opcionais com `node:test` |
| `eslint.config.js` | alterado (U1) | um bloco para `public/**/*.js` e `tests/web/**/*.js` só com `languageOptions.globals` (`AbortController`, `clearTimeout`, `crypto`, `document`, `fetch`, `Option`, `setTimeout`) |

## Regras cobertas
- UI1: `money.js` (regex, `BigInt`, limite, zero só com `allowZero`).
- UI2: `formatCents` com `BigInt`, separador de milhar e duas casas.
- UI3: `api-client.js` (10 segundos, `Content-Type`, três resultados; corpo que não é JSON objeto vira falha de comunicação).
- UI4: `app.js` mostra carregando, vazia e erro de comunicação, com "Tentar de novo".
- UI5: `INVALID_AMOUNT` perto do formulário sem chamar a API; erro da API em texto; campos mantidos; mensagem apagada a cada envio.
- UI6: botão desativado do envio até a resposta.
- UI7: `transfer-attempt.js` e uso em `app.js`.
- UI8: contador de requisição por lista (contas e histórico); resposta antiga é descartada.
- UI9: elementos nativos, `aria-label` "Ver histórico de [nome]", `aria-live`, foco volta ao botão de envio.
- UI10: caixas e botão desativados sem contas prontas ("Carregue as contas primeiro"); escolha que sumiu é limpa; sem escolha mostra "Escolha a conta de origem e a de destino." sem chamar a API.
- Segurança: texto da API só por `textContent`, `new Option` e `setAttribute`; ids em caminhos com `encodeURIComponent`; sem `innerHTML`, `insertAdjacentHTML`, `document.write` nem `console.*`; nada em `localStorage`, `sessionStorage` ou cookies.

## Resultados
- Testes unitários (`node --test "tests/web/*.test.js"`): 13 testes, 13 passaram, 0 falharam.
- `npm run build`: sem erros.
- `npm run lint`: sem erros.
- Prettier: arquivos novos e `eslint.config.js` conferidos.

## Como verificar manualmente
Com `npm run dev`, abrir `http://127.0.0.1:3000/` no Chrome, no Firefox e no Edge e seguir "Como verificar" de `construction/u4-web-ui/functional-design/functional-spec.md`: criar contas (`123,45`, ` 007 `), valores recusados (`,50`, `123,`, `1.000`, `R$ 10`, `1 0`, `99999999999999999`, `0` na transferência) sem pedido na aba de rede, transferir `25,00`, abrir o histórico das duas contas, limitar a rede (tempo limite de 10 segundos e mesma `Idempotency-Key` no reenvio), parar o servidor e apertar "Tentar de novo", e usar só o teclado. Os testes de navegador não foram executados nesta etapa.

## Alterações no plano depois da aprovação
- `tests/web/transfer-attempt.test.js` tem 5 testes em vez de cerca de 4: o quinto confirma que, sem falha de comunicação registrada, a chave não é reutilizada.
- `eslint.config.js` também declara o global `Option` (usado por `app.js`), além dos globais citados no plano.
