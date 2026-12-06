# Requisitos de Escalabilidade — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR4, FR6.2
- [rules](../functional-design/rules.md): BR1.6 e BR1.7 de U2
- Requisito já aprovado no U1: um único processo Node.js (`construction/u1-transfer-core/nfr-requirements/scalability-requirements.md`, NFR4.3)

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.6 | Depois de validar o pedido, gerar o id e o `createdAt` e guardar a conta com `addAccount` acontecem num único trecho síncrono, sem espera no meio. Uma transferência simultânea nunca vê uma conta pela metade. | Revisão do código do serviço de criação (nenhum `await` entre a geração do id e `addAccount`). |

## Fora do escopo

- Limite de quantidade de contas: tudo fica em memória e volta às contas de exemplo ao reiniciar (FR6.2).

## Assumptions & Open Questions

None.
