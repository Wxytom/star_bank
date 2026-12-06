# Desenho de Segurança — U3 `u3-history`

## Sources

- [security-requirements](../nfr-requirements/security-requirements.md): NFR1.10, NFR2.3, NFR4.8, NFR5.7, NFR5.8
- [rules](../functional-design/rules.md): BR1.1 a BR1.8 de U3
- [contract-summary](../../../inception/contract-design/contract-summary.md): C3, C5 e `u1-http-shared`
- Desenho de segurança aprovado no U1 (`construction/u1-transfer-core/nfr-design/security-design.md`): fronteira de confiança e tratamento central de erros
- Código aprovado de U1: `src/app.ts` (erros 4xx de bibliotecas viram 404 `NOT_FOUND`) e `src/http/shared.ts` (`parseIdParam`)

## Fronteira de confiança

As duas rotas de U3 entram pela mesma fronteira de U1. A única entrada é o id do caminho; ele é conferido na camada HTTP antes de chegar ao serviço de consultas, que só lê pelo contrato C5.

```mermaid
flowchart LR
  C["Cliente local"] -->|"127.0.0.1"| R["Roteador de U1: decodifica o caminho"]
  R --> P["parseIdParam: UUID, devolvido em minúsculas"]
  P --> S["Serviço de consultas: só leituras de C5"]
  R -. erro .-> E["Tratamento central de U1"]
  P -. erro .-> E
  S -. erro .-> E
```

Texto alternativo: o pedido passa pelo roteador de U1, pela verificação do id e pelo serviço de consultas, que só lê; qualquer erro vai para o tratamento central de U1.

## Decisões

| Requisito | Desenho |
|---|---|
| NFR2.3 | As rotas não usam middleware de autenticação nem leem cabeçalho de autorização. |
| NFR5.7 | O controlador de cada rota chama `parseIdParam(req.params.id)` como primeiro passo; só o valor devolvido, já em minúsculas, segue para as buscas. Um id que chega ao controlador e não é UUID recebe 400 `INVALID_ID`. A exceção é o id com codificação percentual inválida, que o roteador recusa antes (ver abaixo). As rotas não leem corpo nem parâmetros de consulta. |
| NFR5.8 | Os erros são lançados como `DomainError`; o tratamento central de U1 monta o corpo `{ error, code }` e o `Content-Type: application/json`. As respostas 200 são montadas com `res.status(200).json(...)`. |
| NFR4.8 | O serviço de consultas importa só `findTransferById`, `listTransfers` e `findAccountById`; não importa `transfer`, `debit`, `credit` nem `addAccount`. |
| NFR1.10 | U3 não importa nenhum módulo de rede e não lê variável de ambiente. |

## Caminho com codificação inválida

Um id com codificação percentual inválida no caminho, como `GET /transfers/%zz`, falha no roteador do Express antes de `parseIdParam`, com um erro de status 400 da própria biblioteca. O tratamento central de U1 já converte erros 4xx de bibliotecas em 404 `NOT_FOUND`, sem detalhes internos, e é o que essas rotas respondem, igual a `GET /accounts/%zz` de U1. U3 não muda esse comportamento: mudar para 400 `INVALID_ID` exigiria alterar o tratamento central de U1, que é dono do contrato.

## Assumptions & Open Questions

- [assumption] Um id com codificação percentual inválida (`%zz`) recebe 404 `NOT_FOUND`, e não o 400 `INVALID_ID` que C3 descreve para ids mal formados. É o comportamento atual de U1 em `GET /accounts/{id}`, mantido em U3 por coerência. Mudar isso é uma alteração no tratamento central de U1 e precisa da decisão da pessoa.
