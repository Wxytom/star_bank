# Requisitos de Confiabilidade — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR3, FR4.2, FR4.3, FR4.4, FR6.2
- [rules](../functional-design/rules.md): BR1.3, BR1.6 e BR1.8 de U3

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.4 | `amountCents` sai das consultas como o mesmo inteiro de centavos guardado por U1, sem conversão nem arredondamento. | AC4.2.1 com curl: o valor da busca é igual ao da resposta de `POST /transfers`. |
| NFR4.10 | O histórico de uma conta mantém exatamente a ordem de `GET /transfers` (FR4.4), só sem as transferências de outras contas. | AC4.3.1 com curl: comparar a ordem do histórico com a de `GET /transfers`. |

## Disponibilidade e recuperação

- As transferências somem ao reiniciar (FR6.2); depois disso, um id de transferência antigo recebe 404 `TRANSFER_NOT_FOUND`, e é o comportamento esperado.
- Um erro inesperado numa consulta vira 500 `INTERNAL_ERROR` pelo tratamento central de U1 e não derruba o processo.

## Assumptions & Open Questions

None.
