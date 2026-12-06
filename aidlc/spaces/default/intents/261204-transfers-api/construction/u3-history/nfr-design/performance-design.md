# Desenho de Desempenho — U3 `u3-history`

## Sources

- [performance-requirements](../nfr-requirements/performance-requirements.md): NFR1.8, NFR1.9
- Desenho de desempenho aprovado no U1 (`construction/u1-transfer-core/nfr-design/performance-design.md`)

## Decisões

| Requisito | Desenho |
|---|---|
| NFR1.8 | As consultas fazem só leituras em memória: `findTransferById`, `findAccountById` e `listTransfers` nos armazenamentos de U1. Não há cache, fila nem espera de disco ou rede. |
| NFR1.9 | `listTransfers` de U1 copia e ordena a lista inteira a cada chamada; o histórico então percorre essa cópia uma vez e guarda as transferências em que `fromAccountId` ou `toAccountId` é igual ao id da conta. Não há índice por conta nem paginação: com poucas centenas de transferências locais, uma passada na lista basta, e o índice só acrescentaria estado a manter igual à lista. |

## Assumptions & Open Questions

None.
