# Regras de Negócio — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.7, FR4.2, FR4.3, FR4.4, FR5.1
- [stories](../../../inception/user-stories/stories.md): US4.2 e US4.3
- [contract-summary](../../../inception/contract-design/contract-summary.md): C3 (`GET /transfers/{id}` e `GET /accounts/{id}/transfers`), C5 (`findTransferById`, `listTransfers`, `findAccountById`) e `u1-http-shared` (`parseIdParam`, `toHttpError`, `registerHistoryRoutes`)
- [components](../../../inception/domain-design/components.md): consultas em Transfers, formato de erro em HttpApi
- Código aprovado de U1: `parseIdParam` aceita o UUID em maiúsculas ou minúsculas e o devolve em minúsculas; `listTransfers` já vem na ordem de FR4.4

## Regras (fonte de verdade)

```yaml
rules:
  - id: BR1.1
    statement: O id do caminho de GET /transfers/{id} precisa ser um UUID.
    category: validation
    applies_to: parâmetro id de GET /transfers/{id}
    trigger: primeiro passo de GET /transfers/{id}
    logic: >
      Usar parseIdParam de u1-http-shared. SE o id não é um UUID ENTÃO 400 INVALID_ID.
      Um UUID em maiúsculas é aceito e procurado em minúsculas, como em GET /accounts/{id} de U1.
    violation: 400 INVALID_ID
    source: FR1.7
  - id: BR1.2
    statement: Um UUID bem formado que não corresponde a nenhuma transferência concluída recebe 404.
    category: constraint
    applies_to: Transfer
    trigger: depois de BR1.1
    logic: SE findTransferById (C5) não encontra a transferência ENTÃO 404 TRANSFER_NOT_FOUND.
    violation: 404 TRANSFER_NOT_FOUND
    source: FR4.2, FR1.7
  - id: BR1.3
    statement: Uma transferência encontrada é devolvida com 200 e os cinco campos do contrato.
    category: policy
    applies_to: Transfer
    trigger: depois de BR1.2
    logic: >
      Responder 200 com { id, fromAccountId, toAccountId, amountCents, createdAt }, o esquema
      Transfer de C3. A ordem interna de inserção de U1 não sai na resposta.
    violation: não se aplica
    source: FR4.2
  - id: BR1.4
    statement: O id do caminho de GET /accounts/{id}/transfers precisa ser um UUID.
    category: validation
    applies_to: parâmetro id de GET /accounts/{id}/transfers
    trigger: primeiro passo de GET /accounts/{id}/transfers
    logic: >
      Usar parseIdParam. SE o id não é um UUID ENTÃO 400 INVALID_ID. Um UUID em maiúsculas é
      aceito e procurado em minúsculas.
    violation: 400 INVALID_ID
    source: FR1.7
  - id: BR1.5
    statement: O histórico de uma conta que não existe recebe 404.
    category: constraint
    applies_to: Account
    trigger: depois de BR1.4
    logic: SE findAccountById (C5) não encontra a conta ENTÃO 404 ACCOUNT_NOT_FOUND.
    violation: 404 ACCOUNT_NOT_FOUND
    source: FR4.3, FR1.7
  - id: BR1.6
    statement: O histórico de uma conta traz as transferências concluídas em que ela foi origem ou destino, da mais recente para a mais antiga.
    category: calculation
    applies_to: Transfer
    trigger: depois de BR1.5
    logic: >
      Pegar listTransfers (C5), que já vem na ordem de FR4.4, e manter só as transferências
      com fromAccountId ou toAccountId igual ao id da conta, sem mudar a ordem. Responder 200
      com { items }. Uma conta sem transferências recebe 200 com items vazio. Como origem e
      destino nunca são a mesma conta, uma transferência aparece uma vez só.
    violation: não se aplica
    source: FR4.3, FR4.4
  - id: BR1.7
    statement: As consultas de U3 só leem.
    category: policy
    applies_to: Account, Transfer
    trigger: toda consulta de U3
    logic: >
      Nenhuma consulta muda saldos, transferências ou chaves de idempotência. Só aparecem
      transferências concluídas, porque U1 não guarda as recusadas.
    violation: não se aplica
    source: FR4.2, FR4.3
  - id: BR1.8
    statement: Em cada consulta, o formato do id é verificado antes da existência, e vale o erro da primeira verificação que falhar.
    category: policy
    applies_to: GET /transfers/{id} e GET /accounts/{id}/transfers
    trigger: toda consulta de U3
    logic: >
      GET /transfers/{id} segue BR1.1, BR1.2 e BR1.3. GET /accounts/{id}/transfers segue BR1.4,
      BR1.5 e BR1.6. Os erros são lançados como DomainError e o tratamento central de U1 monta
      o corpo { error, code }.
    violation: o erro da primeira verificação que falhar
    source: FR1.7, FR5.1
```

## Resumo

| Regra | O que garante | Erro |
|---|---|---|
| BR1.1 | id de transferência é UUID | `INVALID_ID` |
| BR1.2 | transferência existe | `TRANSFER_NOT_FOUND` |
| BR1.3 | resposta 200 com os cinco campos | — |
| BR1.4 | id de conta é UUID | `INVALID_ID` |
| BR1.5 | conta existe | `ACCOUNT_NOT_FOUND` |
| BR1.6 | histórico como origem ou destino, na ordem de FR4.4; lista vazia permitida | — |
| BR1.7 | só leitura | — |
| BR1.8 | formato antes da existência; primeiro erro vale | o primeiro que falhar |

## Assumptions & Open Questions

- [assumption] Parâmetros de consulta na URL (por exemplo `?limit=10`) são ignorados nas duas rotas, como nas rotas `GET` de U1. Os requisitos não falam de parâmetros de consulta e não há paginação.
