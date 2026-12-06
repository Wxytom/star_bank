# Desenho de Observabilidade — U3 `u3-history`

## Sources

- [observability-requirements](../nfr-requirements/observability-requirements.md): NFR8.7
- Desenho de observabilidade aprovado no U1 (`construction/u1-transfer-core/nfr-design/observability-design.md`)

## Decisões

- NFR8.7: U3 não escreve linhas próprias no console, porque consultas não estão entre os eventos que NFR8 pede para registrar.
- Um erro inesperado nas consultas vai para `console.error` pelo tratamento central de U1, na mesma linha `INTERNAL_ERROR` já desenhada.
- A linha de recusa de transferência de U1 continua só para `POST /transfers`; erros das consultas não geram linha.

## Assumptions & Open Questions

None.
