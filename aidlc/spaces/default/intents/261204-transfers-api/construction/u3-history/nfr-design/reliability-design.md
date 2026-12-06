# Desenho de Confiabilidade — U3 `u3-history`

## Sources

- [reliability-requirements](../nfr-requirements/reliability-requirements.md): NFR3.4, NFR4.10
- [rules](../functional-design/rules.md): BR1.3, BR1.6 e BR1.8 de U3

## Decisões

| Requisito | Desenho |
|---|---|
| NFR3.4 | A busca devolve a transferência com os cinco campos copiados do registro de U1 (`id`, `fromAccountId`, `toAccountId`, `amountCents`, `createdAt`), sem cálculo nem conversão. A ordem interna de inserção não sai na resposta. |
| NFR4.10 | O histórico filtra a lista de `listTransfers` sem reordenar, então herda a ordem de FR4.4 de U1 (mais recente primeiro e, no empate, a inserida por último primeiro). |

## Falhas

- Um erro inesperado numa consulta vira 500 `INTERNAL_ERROR` pelo tratamento central de U1; o processo continua.
- As transferências somem ao reiniciar (FR6.2); um id antigo passa a receber 404 `TRANSFER_NOT_FOUND`.

## Assumptions & Open Questions

None.
