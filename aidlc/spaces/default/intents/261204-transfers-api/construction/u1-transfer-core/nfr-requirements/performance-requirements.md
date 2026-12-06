# Requisitos de Desempenho — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, NFR4
- [stories](../../../inception/user-stories/stories.md): US5.2 (roteiro de 100 envios simultâneos)
- Resposta Q1 em `nfr-requirements-questions.md` [Q1]

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.2 | Não há meta formal de tempo de resposta. A referência é o roteiro local de 100 `POST /transfers` simultâneos (US5.2) terminar, do primeiro envio à última resposta, em menos de 5 segundos na máquina local. [Q1] | Rodar o roteiro e anotar o tempo total que ele mostra. |

## Restrições

- Tudo fica em memória; nenhuma operação espera disco ou rede.
- As listagens não têm paginação (FR1.4, FR4.1) e ordenam a lista inteira a cada pedido; com os volumes de um exercício local, isso basta.

## Assumptions & Open Questions

None.
