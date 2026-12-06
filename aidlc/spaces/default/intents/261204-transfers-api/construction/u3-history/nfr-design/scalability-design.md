# Desenho de Escalabilidade — U3 `u3-history`

## Sources

- [scalability-requirements](../nfr-requirements/scalability-requirements.md): NFR4.9
- Desenho de escalabilidade aprovado no U1 (`construction/u1-transfer-core/nfr-design/scalability-design.md`): processo único, operações síncronas

## Decisões

| Requisito | Desenho |
|---|---|
| NFR4.9 | As funções do serviço de consultas são síncronas, sem `await`: leem e devolvem o resultado num único trecho. Como a transferência de U1 também é síncrona, o laço de eventos do Node.js nunca intercala uma consulta no meio de uma transferência. |

## Fora do escopo

- Mais de um processo ou réplicas: U3 roda no processo único de U1.

## Assumptions & Open Questions

None.
