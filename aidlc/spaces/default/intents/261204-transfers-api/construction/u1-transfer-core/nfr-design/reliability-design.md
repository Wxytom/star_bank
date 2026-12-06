# Desenho de Confiabilidade — U1 `u1-transfer-core`

## Sources

- [reliability-requirements](../nfr-requirements/reliability-requirements.md): NFR3.1, NFR3.2, NFR4.4, NFR4.5
- [observability-requirements](../nfr-requirements/observability-requirements.md): NFR8.4, NFR8.5
- [rules](../functional-design/rules.md): BR1.4, BR2.10, BR2.12, BR2.13, BR4.3
- Resposta Q4 em `nfr-design-questions.md` [Q4]

## Decisões

| Requisito | Desenho |
|---|---|
| NFR3.1 | Saldos e valores são guardados como inteiros (`number` com `Number.isSafeInteger` verdadeiro); nenhuma divisão, nenhum arredondamento e nenhuma conversão para reais no servidor. |
| NFR3.2 | O limite do destino é conferido com `BigInt(saldoDestino) + BigInt(valor) > BigInt(Number.MAX_SAFE_INTEGER)`; o saldo novo só é gravado depois dessa conferência. |
| NFR4.4 | Débito e crédito acontecem na mesma função síncrona de [scalability-design](scalability-design.md) e sempre juntos; a soma dos saldos não muda. O roteiro de 100 envios confere a soma com `BigInt` antes e depois. |
| NFR4.5 | Todas as verificações acontecem antes de qualquer gravação. A primeira gravação só ocorre quando nenhuma verificação pode mais falhar, então uma recusa não deixa nada para desfazer. |

## Início e falhas do processo

| Situação | Comportamento |
|---|---|
| `PORT` que não é um inteiro de 1 a 65535 | A aplicação não inicia: `console.error` com a causa e saída com código 1. [Q4] |
| Porta já em uso | A aplicação não inicia: `console.error` com a causa e saída com código 1. [Q4] |
| Erro inesperado num pedido | Responde 500 `INTERNAL_ERROR`; o processo continua atendendo os próximos pedidos. |
| Reinício | Os dados voltam às contas de exemplo (FR6.2); não há recuperação de dados. |

Não há retry, circuit breaker, timeout nem fallback: não existe dependência externa para falhar.

## Assumptions & Open Questions

None.
