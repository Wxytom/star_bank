# Desenho de Observabilidade — U1 `u1-transfer-core`

## Sources

- [observability-requirements](../nfr-requirements/observability-requirements.md): NFR8.1, NFR8.4, NFR8.5
- [security-requirements](../nfr-requirements/security-requirements.md): NFR8.2, NFR8.3
- Respostas Q2 e Q3 em `nfr-design-questions.md` [Q2] [Q3]

## Linhas do console

| Evento | Função | Formato |
|---|---|---|
| Servidor no ar | `console.log` | `Servidor escutando em http://127.0.0.1:<porta>` [Q2] |
| Transferência concluída | `console.log` | `Transferência concluída {"id":"…","fromAccountId":"…","toAccountId":"…","amountCents":2500}` |
| Transferência recusada | `console.warn` | `Transferência recusada {"code":"INSUFFICIENT_BALANCE","fromAccountId":"…","toAccountId":"…","amountCents":2500}` |
| Erro inesperado | `console.error` | `INTERNAL_ERROR` seguido da mensagem e do stack trace do erro |
| Falha ao iniciar | `console.error` | a causa (`PORT` inválida ou porta em uso) |

## Quem escreve cada linha

- **Transferência concluída:** o serviço de transferências, ao fim da função síncrona.
- **Transferência recusada:** o tratamento central de erros, para toda recusa de `POST /transfers`, qualquer que seja o passo (1 a 10) e a camada em que o erro nasceu. Assim, há um único lugar para essa linha.
- **Erro inesperado:** o tratamento central de erros.
- **Servidor no ar e falha ao iniciar:** a inicialização do servidor.

## Lista fechada de campos de uma recusa

- `code` sempre. [Q3]
- `fromAccountId`, `toAccountId` e `amountCents` só quando chegaram com o tipo certo; textos cortados em 100 caracteres.
- A `Idempotency-Key`, o corpo bruto e qualquer outro campo nunca são registrados.
- Um reenvio idempotente que devolve a resposta original não gera linha nova.

## Fora do escopo

Métricas, painéis, alertas, rastreamento e ID de correlação: um processo local, consultado no terminal.

## Assumptions & Open Questions

None.
