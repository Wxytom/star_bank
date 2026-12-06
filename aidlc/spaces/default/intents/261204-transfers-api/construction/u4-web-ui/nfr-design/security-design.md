# Desenho de Segurança — U4 `u4-web-ui`

## Sources

- [security-requirements](../nfr-requirements/security-requirements.md): NFR1.14, NFR1.15, NFR2.4, NFR3.5, NFR4.11, NFR5.9, NFR5.10
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): NFR6.12, NFR6.13, NFR7.4, NFR8.8, NFR9.1, NFR9.2
- [functional-spec](../functional-design/functional-spec.md): UI1 a UI10
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2, C3 e C6
- Código aprovado de U1: `src/app.ts` serve `public/` com `express.static`, sem CORS; `src/http/shared.ts` exige `Content-Type: application/json` nos `POST`

## Fronteira de confiança

A página roda no navegador da pessoa e não é confiável para a API: tudo o que ela envia é validado de novo pelo servidor (FR7.10). O que a página recebe da API é tratado como dado, nunca como código ou marcação.

```mermaid
flowchart LR
  U["Pessoa no navegador"] --> P["Página em public/"]
  P -->|"fetch na mesma origem, JSON"| A["API de U1, U2 e U3"]
  A -->|"JSON conferido por api-client.js"| P
  P -->|"textContent"| D["Página exibida"]
```

Texto alternativo: a pessoa usa a página, que chama a API na mesma origem com JSON; a resposta é conferida pelo cliente da API e exibida como texto.

## Decisões

| Requisito | Desenho |
|---|---|
| NFR2.4 | Nenhum código de login, token ou cabeçalho `Authorization`. |
| NFR1.14 | `api-client.js` só aceita caminhos que começam com `/` e chama `fetch` sem host, na mesma origem da página; o servidor continua sem CORS. |
| NFR1.15 | A tentativa de transferência (chave e dados) vive numa variável do módulo `transfer-attempt.js`; nada vai para `localStorage`, `sessionStorage` ou cookies. Recarregar a página descarta a tentativa. |
| NFR5.9 | Todo texto vindo da API entra na página por `textContent`, ou pelo texto de um `option` criado com `new Option(texto, valor)`. Atributos com texto da API, como o nome acessível "Ver histórico de Ana Souza", são definidos por `setAttribute` ou pela propriedade do elemento. O código não usa `innerHTML`, `insertAdjacentHTML` nem `document.write`. Ids de conta só entram em `value` de `option` e em caminhos montados com `encodeURIComponent`. |
| NFR5.10 | `api-client.js` envia `Content-Type: application/json` e o corpo com `JSON.stringify` em todo pedido com corpo. Na resposta, lê o corpo como texto e tenta `JSON.parse`; só usa um objeto. Um 2xx vira sucesso; um 4xx ou 5xx com `error` e `code` em texto vira erro da API; qualquer outra resposta vira falha de comunicação. |
| NFR3.5 | `money.js` faz a conversão com uma expressão regular ancorada (`^[0-9]+(,[0-9]{1,2})?$`) sobre o texto sem os espaços das pontas e calcula os centavos em `BigInt`, comparando com `9007199254740991n` antes de converter para `Number`. A recusa do zero fica no próprio `money.js`, pela opção `allowZero` (falsa na transferência, verdadeira na criação de conta), para os testes opcionais cobrirem a regra inteira. A formatação divide o inteiro por 100 com `BigInt` e monta o texto com separador de milhar, sem `toFixed` nem divisão com ponto flutuante. |
| NFR4.11 | O botão de envio fica com `disabled` do envio até o fim da chamada. `transfer-attempt.js` compara origem, destino e centavos da nova tentativa com a guardada e só reutiliza a chave se forem iguais e a anterior tiver terminado em falha de comunicação. |

## Assumptions & Open Questions

None.
