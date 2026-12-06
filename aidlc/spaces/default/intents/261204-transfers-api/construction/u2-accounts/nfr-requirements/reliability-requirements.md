# Requisitos de Confiabilidade — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR3, FR1.3, FR6.2
- [rules](../functional-design/rules.md): BR1.4, BR1.5 e BR1.7 de U2

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.3 | O saldo inicial é guardado como inteiro de centavos, sem conversão nem arredondamento; o valor aceito vai de 0 a 9007199254740991. | AC1.1.6 e AC1.1.7 com curl. |
| NFR4.7 | Uma tentativa recusada não deixa nenhuma conta nova: todas as verificações acontecem antes de `addAccount`. | AC1.1.8 e AC1.1.9 com curl. |

## Disponibilidade e recuperação

- Contas criadas somem ao reiniciar (FR6.2, AC6.1.3); é o comportamento esperado.
- Um erro inesperado na criação vira 500 `INTERNAL_ERROR` pelo tratamento central de U1 e não derruba o processo.

## Assumptions & Open Questions

None.
