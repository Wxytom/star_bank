# Desenho de Confiabilidade — U2 `u2-accounts`

## Sources

- [reliability-requirements](../nfr-requirements/reliability-requirements.md): NFR3.3, NFR4.7
- [rules](../functional-design/rules.md): BR1.4, BR1.5, BR1.7 de U2

## Decisões

| Requisito | Desenho |
|---|---|
| NFR3.3 | `balanceCents` recebe `initialBalanceCents` sem conversão nem arredondamento, depois de `Number.isSafeInteger` e do mínimo 0. O valor `-0` é guardado como `0`. |
| NFR4.7 | Todas as verificações (leitura, campos, nome, saldo) acontecem antes de `addAccount`; uma recusa em qualquer passo não deixa conta nova. Isso vale para recusas de JSON, de campos, de nome e de saldo. |

## Falhas

- Um erro inesperado na criação vira 500 `INTERNAL_ERROR` pelo tratamento central de U1; o processo continua.
- Contas criadas somem ao reiniciar (FR6.2).

## Assumptions & Open Questions

None.
