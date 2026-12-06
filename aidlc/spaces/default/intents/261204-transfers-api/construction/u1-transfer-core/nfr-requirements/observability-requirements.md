# Requisitos de Observabilidade — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR8, FR5.5
- [rules](../functional-design/rules.md): BR4.3, BR4.5
- [team-practices](../../../inception/practices-discovery/team-practices.md): `console.log`, `console.warn` e `console.error`, sem biblioteca de registro
- Resposta Q5 em `nfr-requirements-questions.md` [Q5]

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.1 | Cada evento gera uma linha no console, com um texto curto seguido dos dados em JSON. Transferência concluída: `console.log` com `id`, `fromAccountId`, `toAccountId` e `amountCents`. Transferência recusada: `console.warn` com `code` e os campos do pedido que vieram. [Q5] | Fazer uma transferência e uma recusa com curl e ler o terminal. |
| NFR8.4 | A causa de um erro inesperado vai para `console.error`, numa linha com o texto `INTERNAL_ERROR` e a mensagem e o stack trace do erro, só no console. | Revisão do tratamento central de erros. |
| NFR8.5 | Ao iniciar, uma linha com `console.log` informa o endereço e a porta em que o servidor está escutando. | Iniciar a aplicação e ler o terminal. |

## Fora do escopo

- Métricas, painéis, alertas e rastreamento distribuído: não há ambiente além da máquina local.

## Assumptions & Open Questions

None.
