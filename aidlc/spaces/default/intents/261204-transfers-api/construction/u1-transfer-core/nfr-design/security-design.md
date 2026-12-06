# Desenho de Segurança — U1 `u1-transfer-core`

## Sources

- [security-requirements](../nfr-requirements/security-requirements.md): NFR1.1 a NFR1.4, NFR2.1, NFR5.1 a NFR5.3, NFR8.2, NFR8.3
- [rules](../functional-design/rules.md): BR1.3, BR2.1 a BR2.5, BR4.1 a BR4.4
- [contract-summary](../../../inception/contract-design/contract-summary.md): `u1-http-shared` (`validateFields`, `parseIdParam`, `toHttpError`)
- Respostas Q1, Q2, Q3 e Q5 em `nfr-design-questions.md` [Q1] [Q2] [Q3] [Q5]

## Fronteira de confiança

Tudo que chega pela rede local é dado não confiável. A camada HTTP (HttpApi) confere o JSON, os campos, os tipos, a chave e os IDs do caminho, de modo que as regras de negócio (Accounts e Transfers) só recebem valores com o tipo certo. O formato dos IDs do corpo de uma transferência é conferido pelo serviço de transferências, no passo 5, para respeitar a ordem de FR2.9.

```mermaid
flowchart LR
  C["Cliente local: curl ou navegador"] -->|"127.0.0.1"| L["Leitura do corpo: JSON, Content-Type, 100 kB"]
  L --> V["Validação HTTP: campos, tipos, chave, IDs do caminho"]
  V --> D["Regras de negócio: chave, IDs do corpo e demais verificações"]
  L -. erro .-> E["Tratamento central de erros"]
  V -. erro .-> E
  D -. erro .-> E
  E --> R["Resposta { error, code }"]
```

Texto alternativo: o pedido do cliente local passa pela leitura do corpo e pela validação antes das regras de negócio; qualquer erro em qualquer passo vai para o tratamento central, que responde no formato `{ error, code }`.

## Decisões

| Requisito | Desenho |
|---|---|
| NFR1.2 | O servidor escuta só em `127.0.0.1`, na porta de `PORT` ou 3000. Não escuta em `0.0.0.0` nem em `::1`; os exemplos usam `http://127.0.0.1:<porta>`. [Q2] |
| NFR1.1 | Nenhum módulo abre conexão de saída; o projeto não depende de biblioteca de rede além do servidor HTTP. |
| NFR1.3 | Nenhum segredo existe; a única variável lida é `PORT`. |
| NFR1.4 | Nenhum middleware de CORS é instalado; nenhuma resposta traz `Access-Control-Allow-Origin`. |
| NFR2.1 | Nenhum middleware de autenticação; as rotas não leem cabeçalhos de autorização. |
| NFR5.1 | A resposta da API é sempre montada como JSON pelo próprio servidor, inclusive no erro, o que fixa `Content-Type: application/json`. |
| NFR5.2 | A leitura do corpo segue a tabela "Leitura do corpo" abaixo: só nas rotas `POST` da API, no máximo 100 kB, e só com `Content-Type: application/json`. Todo erro que a leitura gera é reconhecido pelo tratamento central e vira 400 `INVALID_JSON`; nenhum deles é tratado como erro inesperado. [Q1] |
| NFR5.3 | A validação fica dividida em duas fronteiras, na ordem de BR2.11. **Camada HTTP (passos 1 a 3):** `validateFields` exige um objeto com exatamente os campos esperados e os tipos certos, e a `Idempotency-Key` é conferida; `parseIdParam` valida os IDs que vêm no caminho da rota (8-4-4-4-12 em hexadecimal, maiúsculas ou minúsculas) e os devolve em minúsculas. A camada HTTP **não** valida o formato de `fromAccountId` e `toAccountId` do corpo. **Serviço de transferências (passos 4 e 5):** no passo 4, compara a chave com `fromAccountId` e `toAccountId` convertidos para minúsculas, sem validar o formato; só no passo 5, para uma chave nova, valida o formato desses IDs (`INVALID_ID`). Toda resposta traz UUIDs em minúsculas. [Q5] |

## Leitura do corpo

A leitura do JSON é instalada só nas rotas `POST /transfers` (U1) e `POST /accounts` (U2), nunca de forma global. Um `POST` em qualquer outro caminho, ou um método que nenhuma rota atende, cai no 404 `NOT_FOUND` (BR4.2) sem ler o corpo.

| Caso | Resposta |
|---|---|
| Sem cabeçalho `Content-Type`, ou com outro tipo que não `application/json` | 400 `INVALID_JSON` (passo 1) |
| Corpo vazio | 400 `INVALID_JSON` (passo 1) |
| Texto que não é JSON válido | 400 `INVALID_JSON` (passo 1) |
| Corpo acima de 100 kB | 400 `INVALID_JSON` (passo 1) |
| Qualquer outro erro da leitura (codificação não aceita, pedido interrompido) | 400 `INVALID_JSON` (passo 1) |
| JSON válido que não é objeto (`123`, `"texto"`, `null`, `[]`) | 400 `VALIDATION_ERROR` (passo 2, BR2.2) |
| Objeto com campos errados | 400 `VALIDATION_ERROR` (passo 2) |
| NFR8.2 | `toHttpError` só copia `code` e a mensagem em português de um erro de domínio; qualquer outro erro vira a mensagem fixa de `INTERNAL_ERROR`. |
| NFR8.3 | O registro de uma recusa usa a lista fechada de [observability-design](observability-design.md), com textos cortados em 100 caracteres e sem a `Idempotency-Key`; o corpo bruto nunca é registrado. [Q3] |

## Efeito da conversão para minúsculas (Q5)

- No passo 4, a comparação de reenvio usa `fromAccountId` e `toAccountId` convertidos para minúsculas; um reenvio com os mesmos IDs em outra caixa conta como os mesmos dados (BR2.4). Uma chave já usada com um ID mal formado recebe 409 `IDEMPOTENCY_KEY_CONFLICT`, porque os dados diferem dos guardados, e não `INVALID_ID`.
- No passo 5, `SAME_ACCOUNT` compara os dois IDs já em minúsculas, e a busca de contas usa a chave em minúsculas.
- O registro da `Idempotency-Key` guarda os IDs em minúsculas.

## Assumptions & Open Questions

None.
