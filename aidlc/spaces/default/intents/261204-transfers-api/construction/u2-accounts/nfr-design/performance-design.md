# Desenho de Desempenho — U2 `u2-accounts`

## Sources

- [performance-requirements](../nfr-requirements/performance-requirements.md): NFR1.7
- Desenho de desempenho aprovado no U1 (`construction/u1-transfer-core/nfr-design/performance-design.md`)

## Decisões

| Requisito | Desenho |
|---|---|
| NFR1.7 | A criação faz só operações em memória: validação, `crypto.randomUUID`, data atual e `addAccount` no mapa de contas de U1. Não há cache, fila nem espera de disco ou rede. |

## Assumptions & Open Questions

None.
