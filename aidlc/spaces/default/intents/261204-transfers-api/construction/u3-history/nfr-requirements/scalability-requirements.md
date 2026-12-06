# Requisitos de Escalabilidade — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR4, FR4.4, FR6.2
- [rules](../functional-design/rules.md): BR1.6 e BR1.7 de U3
- Requisito já aprovado no U1: um único processo Node.js (`construction/u1-transfer-core/nfr-requirements/scalability-requirements.md`, NFR4.3)

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.9 | Cada consulta de U3 lê a lista de transferências num único trecho síncrono, sem espera no meio. Como as transferências de U1 também são síncronas, uma consulta nunca vê uma transferência pela metade. | Revisão do código das consultas (nenhum `await` entre ler e responder). |

## Fora do escopo

- Paginação e índice por conta: a lista fica em memória, volta a ficar vazia ao reiniciar (FR6.2) e os requisitos não pedem paginação.

## Assumptions & Open Questions

None.
