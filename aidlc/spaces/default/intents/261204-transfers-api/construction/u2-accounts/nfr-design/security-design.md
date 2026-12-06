# Desenho de Segurança — U2 `u2-accounts`

## Sources

- [security-requirements](../nfr-requirements/security-requirements.md): NFR1.6, NFR2.2, NFR5.4, NFR5.5, NFR5.6
- [rules](../functional-design/rules.md): BR1.1 a BR1.7 de U2
- [contract-summary](../../../inception/contract-design/contract-summary.md): C2 e `u1-http-shared`
- Desenho de segurança aprovado no U1 (`construction/u1-transfer-core/nfr-design/security-design.md`): fronteira de confiança, leitura do corpo, tratamento central de erros

## Fronteira de confiança

`POST /accounts` entra pela mesma fronteira de U1: o corpo é lido pelo leitor compartilhado, os campos e tipos são conferidos na camada HTTP, e só então o serviço de criação aplica as regras de nome e saldo.

```mermaid
flowchart LR
  C["Cliente local"] -->|"127.0.0.1"| L["jsonBody: Content-Type, 100 kB, corpo vazio"]
  L --> V["validateFields: holderName texto, initialBalanceCents número"]
  V --> S["Serviço de criação: nome, saldo, id, createdAt"]
  S --> A["addAccount"]
  L -. erro .-> E["Tratamento central de U1"]
  V -. erro .-> E
  S -. erro .-> E
```

Texto alternativo: o pedido passa pelo leitor compartilhado, pela validação de campos e pelo serviço de criação, que entrega a conta a `addAccount`; qualquer erro vai para o tratamento central de U1.

## Decisões

| Requisito | Desenho |
|---|---|
| NFR2.2 | A rota `POST /accounts` não usa middleware de autenticação nem lê cabeçalho de autorização. |
| NFR5.4 | A rota usa `jsonBody()` de `u1-http-shared`, sem leitor próprio: herda `Content-Type` obrigatório, limite de 100 kB e corpo vazio, JSON inválido ou corpo grande demais como 400 `INVALID_JSON`. |
| NFR5.5 | O controlador chama `validateFields(body, { holderName: "string", initialBalanceCents: "number" })`; o serviço de criação aplica BR1.3 (nome sem espaços das pontas, de 1 a 100 caracteres, contados por `length`) e BR1.4 (`Number.isSafeInteger` e maior ou igual a 0) nessa ordem. Campo a mais dá `VALIDATION_ERROR`. |
| NFR5.6 | Os erros são lançados como `DomainError`; o tratamento central de U1 monta o corpo `{ error, code }` e o `Content-Type: application/json`. A resposta 201 é montada com `res.status(201).json(...)`. |
| NFR1.6 | U2 não importa nenhum módulo de rede e não lê variável de ambiente. |

## Texto livre no nome

`holderName` é o único texto livre que a API guarda. A API o devolve como JSON, sem montar HTML, então não há risco no servidor. Quem exibir o nome numa página (U4) precisa inseri-lo como texto (`textContent`), nunca como HTML; esse ponto fica registrado para o U4.

## Assumptions & Open Questions

None.
