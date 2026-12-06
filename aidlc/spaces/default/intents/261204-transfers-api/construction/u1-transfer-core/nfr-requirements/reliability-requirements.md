# Requisitos de Confiabilidade — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR3, NFR4, FR2.7, FR2.8, FR3.5, FR6.2
- [rules](../functional-design/rules.md): BR1.4, BR2.10, BR2.12, BR2.13
- Regra do projeto em `memory/project.md`: somas que podem passar do limite seguro usam `BigInt`
- Respostas Q1 e Q6 em `nfr-requirements-questions.md` [Q1] [Q6]

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.1 | Todo saldo e todo valor são inteiros de centavos; nenhum cálculo usa ponto flutuante nem arredondamento. | Nenhum valor da API tem parte decimal; revisão do código. |
| NFR3.2 | A verificação do limite do destino (BR2.10) calcula a soma do saldo com o valor em `BigInt`, porque a soma pode passar de 9007199254740991. | Revisão do código; AC2.1.9 depois de U2. |
| NFR4.4 | Depois de qualquer quantidade de transferências, concluídas ou recusadas, a soma de todos os saldos, calculada com `BigInt`, é igual à de antes, e nenhum saldo fica negativo. | Roteiro de 100 envios simultâneos (AC5.2.1 e AC5.2.2). |
| NFR4.5 | Uma tentativa recusada não deixa nenhum efeito: saldos, histórico e chaves ficam como antes (BR2.13). | AC2.1.12 a AC2.1.17 e AC3.1.6. |

## Disponibilidade e recuperação

- Não há meta de disponibilidade: é uma aplicação local que roda quando a pessoa a inicia.
- A perda dos dados ao reiniciar é o comportamento esperado (FR6.2): a recuperação é reiniciar e voltar às contas de exemplo.
- Um erro inesperado num pedido vira 500 `INTERNAL_ERROR` e não derruba o processo (BR4.3).

## Assumptions & Open Questions

None.
