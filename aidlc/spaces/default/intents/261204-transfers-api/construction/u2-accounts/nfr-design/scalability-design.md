# Desenho de Escalabilidade e Concorrência — U2 `u2-accounts`

## Sources

- [scalability-requirements](../nfr-requirements/scalability-requirements.md): NFR4.6 e a referência a NFR4.3 de U1
- [rules](../functional-design/rules.md): BR1.6 e BR1.7 de U2

## Decisões

| Requisito | Desenho |
|---|---|
| NFR4.6 | `createAccount(input)` é uma função síncrona, sem `await`: valida nome e saldo, gera o id e o `createdAt`, monta a conta e chama `addAccount`. Uma transferência simultânea nunca vê uma conta pela metade. |
| NFR4.3 | U2 roda no mesmo processo único de U1 e não cria processo, worker nem cluster. |

```text
createAccount(input):            // síncrono, sem await
  validar nome e saldo (ou lançar DomainError)
  id = randomUUID(); createdAt = agora em UTC
  addAccount({ id, holderName, balanceCents, createdAt })
  devolver a conta
```

## Assumptions & Open Questions

None.
