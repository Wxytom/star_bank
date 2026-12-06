# Desenho de Observabilidade — U2 `u2-accounts`

## Sources

- [observability-requirements](../nfr-requirements/observability-requirements.md): NFR8.6
- Desenho de observabilidade aprovado no U1 (`construction/u1-transfer-core/nfr-design/observability-design.md`)

## Decisões

- U2 não escreve linhas próprias no console: a criação de conta não está entre os eventos que NFR8 pede para registrar.
- Um erro inesperado em `POST /accounts` vai para `console.error` pelo tratamento central de U1, na mesma linha `INTERNAL_ERROR` já desenhada.
- A linha de recusa de transferência de U1 continua só para `POST /transfers`; recusas de `POST /accounts` não geram linha.

## Assumptions & Open Questions

None.
