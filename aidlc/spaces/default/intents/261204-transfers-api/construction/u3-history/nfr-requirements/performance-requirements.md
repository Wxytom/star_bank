# Requisitos de Desempenho — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, FR4.3, FR4.4
- [rules](../functional-design/rules.md): BR1.2 e BR1.6 de U3
- Requisito de desempenho já aprovado no U1: `construction/u1-transfer-core/nfr-requirements/performance-requirements.md` (sem meta formal de tempo de resposta)

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR1.8 | Não há meta formal de tempo de resposta para `GET /transfers/{id}` e `GET /accounts/{id}/transfers`, como no U1. As duas consultas fazem só leituras em memória e não esperam disco nem rede. | Revisão do código; consultar com curl e conferir a resposta imediata. |
| NFR1.9 | O histórico de uma conta percorre uma vez a lista de transferências de U1, sem paginação e sem índice próprio. Numa demonstração local, com poucas centenas de transferências, isso basta. | Revisão do código; rodar o roteiro de envios simultâneos de U1 (100 transferências) e consultar o histórico de uma conta de exemplo. |

## Assumptions & Open Questions

None.
