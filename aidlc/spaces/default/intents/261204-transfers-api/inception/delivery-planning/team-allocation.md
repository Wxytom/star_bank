# Alocação de Equipe — API de Transferências Bancárias Simulada

## Sources

- [bolt-plan](bolt-plan.md): B1 a B5
- [team-practices](../practices-discovery/team-practices.md): uma pessoa só, exercício acadêmico local
- Team Formation foi pulada neste plano; não há equipes definidas por ela
- Respostas Q3 e Q4 em `delivery-planning-questions.md` [Q3] [Q4]

## Quem constrói cada Bolt

Um **Bolt** é uma passada de construção sobre um pedaço do trabalho que termina em algo que roda. Um **mob** é o grupo que trabalha junto num Bolt. Como Team Formation não rodou e há uma pessoa só, o mob de cada Bolt é o mesmo: o agente desenvolvedor de IA escreve o código, e você revisa, confere e aprova.

| Bolt | Unit | Mob planejado | Seu papel |
|---|---|---|---|
| B1 | U1 `u1-transfer-core` (walking skeleton) | aidlc-developer-agent (IA) | aprova o plano de código, confere com curl e aprova o checkpoint do skeleton |
| B2 | U2 `u2-accounts` | aidlc-developer-agent (IA) | aprova o plano de código, confere com curl e aprova o checkpoint |
| B3 | U3 `u3-history` | aidlc-developer-agent (IA) | aprova o plano de código, confere com curl e aprova o checkpoint |
| B4 | U5 `u5-docs` | aidlc-developer-agent (IA) | aprova o plano, segue o README do zero e aprova o checkpoint |
| B5 | U4 `u4-web-ui` (desejável) | aidlc-developer-agent (IA) | aprova o plano, confere no navegador e aprova o checkpoint |

## Ritmo

- Um Bolt de cada vez, em série; não há trabalho em paralelo. [Q4]
- Não há Program Board (o quadro que coordena várias equipes), porque há uma equipe só.

## Assumptions & Open Questions

None.
