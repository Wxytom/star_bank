# Riscos e Justificativa da Sequência — API de Transferências Bancárias Simulada

## Sources

- [bolt-plan](bolt-plan.md): B1 a B5
- [unit-of-work-dependency](../units-generation/unit-of-work-dependency.md): grafo de dependências
- [unit-of-work-story-map](../units-generation/unit-of-work-story-map.md): critérios do código de U1 conferidos depois de U2
- [stories](../user-stories/stories.md): prioridades MoSCoW
- [contract-summary](../contract-design/contract-summary.md): questões em aberto para o Functional Design de U1
- [team-practices](../practices-discovery/team-practices.md): walking skeleton com aprovação humana
- Respostas Q1, Q2, Q5, Q6 e Q8 em `delivery-planning-questions.md` [Q1] [Q2] [Q5] [Q6] [Q8]

## Heurística escolhida

A ordem segue a heurística **walking skeleton primeiro** (Cockburn, *Crystal Clear*): o primeiro Bolt (uma passada de construção que termina em algo que roda) é a fatia mínima de ponta a ponta, e prova a arquitetura antes de qualquer outra parte. Depois dele, a ordem combina o grafo de dependências com a prioridade das histórias. [Q1]

Não foi usado um modelo formal de pontuação como o WSJF (Weighted Shortest Job First, que dá uma nota a cada trabalho somando valor, urgência e redução de risco e dividindo pelo tamanho). São só 5 Units, uma pessoa, e o grafo já fixa quase toda a ordem; a justificativa fica por escrito, abaixo. [Q2]

## Por que esta ordem

| Posição | Bolt | Por quê |
|---|---|---|
| 1 | B1 (U1) | É o walking skeleton e não depende de nenhum outro Unit. Concentra os maiores riscos do projeto: atomicidade, idempotência e a ordem de FR2.9. [Q8] |
| 2 | B2 (U2) | Só depende de U1. Vem antes de U3 porque AC1.2.2, AC2.1.9 e AC2.1.14, que verificam código de U1, só podem ser conferidos com contas criadas pela API. [Q5] |
| 3 | B3 (U3) | Só depende de U1. É obrigatório porque U5 depende dele no grafo. |
| 4 | B4 (U5) | Depende de U1, U2 e U3. Suas histórias (US8.1 e US8.2) são Must Have, e a documentação é parte da avaliação. [Q5] |
| 5 | B5 (U4) | Depende de U1, U2 e U3. Suas histórias são Should Have e a interface é desejável: entra se houver tempo. [Q6] |

## Desvios da ordem do grafo

Nenhum. A ordem respeita todas as dependências de [unit-of-work-dependency](../units-generation/unit-of-work-dependency.md):

- U1 vem antes de todos os outros.
- U2 e U3 vêm depois de U1.
- U5 e U4 vêm depois de U1, U2 e U3.

Os dois pares em que o grafo deixa a ordem livre (U2 e U3; U4 e U5) foram ordenados pela escolha da pessoa em Q5.

## Riscos

| Risco | Probabilidade | Impacto | Bolt | Mitigação |
|---|---|---|---|---|
| Atomicidade: saldo perdido ou duplicado com envios simultâneos (US5.2) | Média | Alto | B1 | débito, crédito, registro e ligação da chave num único trecho sem `await` (FR2.7); roteiro de 100 envios com somas em `BigInt` no Definition of Done do skeleton |
| Idempotência: reenvio duplicado, conflito não detectado ou chave registrada numa tentativa recusada (US3.1) | Média | Alto | B1 | verificação da chave no passo 4 de FR2.9 antes das regras; critérios AC3.1.1 a AC3.1.8 conferidos com curl antes de aprovar o skeleton |
| Ordem das verificações de FR2.9 e códigos de erro errados | Média | Médio | B1 | seguir a ordem fixa de FR2.9; AC2.1.8 confere um caso com dois erros |
| Questões em aberto do contrato (UUIDs fixos, `Content-Type`, framework web, pasta estática) atrasam U2 e U3 | Baixa | Médio | B1 | fechá-las no Functional Design de U1 e publicar os tipos em `u1-http-shared` antes de B2 |
| Falta de tempo para a interface | Média | Baixo | B5 | U4 é o último Bolt e é desejável; a entrega mínima (B1 a B4) não depende dele [Q6] |
| Conversão de reais para centavos com ponto flutuante na interface | Média | Médio | B5 | conversão direta do texto para centavos inteiros (FR7.6); conferir os formatos aceitos e recusados na aba de rede [Q8] |

## Assumptions & Open Questions

None.
