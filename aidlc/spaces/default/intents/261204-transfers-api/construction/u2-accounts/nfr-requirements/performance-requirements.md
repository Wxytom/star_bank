# Requisitos de Desempenho — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1
- Requisito de desempenho já aprovado no U1: `construction/u1-transfer-core/nfr-requirements/performance-requirements.md` (sem meta formal de tempo de resposta)

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR1.7 | Não há meta formal de tempo de resposta para `POST /accounts`, como no U1. A criação faz só operações em memória e não espera disco nem rede. | Revisão do código; criar uma conta com curl e conferir a resposta imediata. |

## Assumptions & Open Questions

None.
