# Perguntas de Delivery Planning — API de Transferências Bancárias Simulada

> Esta etapa decide a ordem em que os Units serão construídos. Um **Bolt** é uma passada de construção sobre um pedaço do trabalho (um ou mais Units) que termina em algo que roda e pode ser conferido. O grafo de dependências já aprovado diz o que é possível: U1 vem primeiro; U2 e U3 dependem só de U1; U4 e U5 dependem de U1, U2 e U3. Aqui você escolhe o caminho dentro desse grafo. O **walking skeleton** é a primeira fatia mínima que roda de ponta a ponta; nas suas práticas, ele é o U1, validado com curl e aprovado por você antes de seguir.

---

## Q1. O que construir primeiro

A. O walking skeleton primeiro (U1: contas de exemplo, transferência com idempotência e listagens), e depois os demais Units na ordem do grafo (recomendado: é a prática que você já aprovou, e o U1 concentra os riscos de atomicidade e idempotência)
B. As partes mais arriscadas primeiro, mesmo que não formem um fluxo de ponta a ponta
C. As partes de mais valor para a demonstração primeiro (por exemplo a interface o quanto antes)
X. Other (please specify)

[Answer]: A

---

## Q2. Pontuação formal para ordenar o trabalho

WSJF é um modelo que dá uma nota para cada pedaço de trabalho: (valor + urgência + redução de risco) dividido pelo tamanho. A nota mais alta vai primeiro.

A. Sem modelo formal: a ordem é justificada por escrito, com base no grafo e nos riscos (recomendado: são só 5 Units, uma pessoa, e o grafo já fixa quase toda a ordem)
B. Usar WSJF simples, com pesos iguais para valor, urgência e risco
C. Usar WSJF com mais peso no risco
X. Other (please specify)

[Answer]: A

---

## Q3. Tamanho de cada Bolt

A. Um Bolt por Unit, 5 Bolts no total (recomendado: combina com a sua prática de um branch por Bolt com squash-merge e deixa cada entrega pequena)
B. Juntar Units relacionados: U1 sozinho, U2 com U3, U4 com U5 (3 Bolts)
C. Fatias finas que cruzam Units (por exemplo criar conta e transferir pela tela juntos)
X. Other (please specify)

[Answer]: A

---

## Q4. Bolts ao mesmo tempo ou um de cada vez

A. Um de cada vez, em série: cada Unit passa pelo desenho e pelo código e é conferido antes do próximo (recomendado: uma pessoa só, e é o modo padrão da construção)
B. Em paralelo onde o grafo permite: U2 e U3 juntos, depois U4 e U5 juntos
X. Other (please specify)

[Answer]: A

---

## Q5. Ordem depois do skeleton

U2 e U3 só dependem de U1, e U4 e U5 só dependem de U1, U2 e U3. As histórias de U5 (README e OpenAPI) são Must Have; as de U4 (interface) e de U3 (histórico) são Should Have.

A. U2, U3, U5, U4 (recomendado: a documentação, que é Must Have, vem antes da interface, que é Should Have; e U2 vem antes de U3 porque os critérios AC1.2.2, AC2.1.9 e AC2.1.14 do código de U1 só são conferidos depois de U2)
B. U2, U3, U4, U5 (a interface antes da documentação)
C. U3, U2, U5, U4 (o histórico antes da criação de contas)
X. Other (please specify)

[Answer]: A

---

## Q6. Mínimo para considerar a entrega pronta

A. Os 5 Units, todos dentro do escopo aprovado (recomendado: a interface PU-08 foi incluída por você e está nos requisitos)
B. U1, U2, U3 e U5 são obrigatórios; U4 (interface) é desejável e entra se houver tempo
X. Other (please specify)

[Answer]: B

---

## Q7. Dependências de fora do projeto

Algo fora do seu controle pode atrasar algum Bolt (um prazo da disciplina, uma aprovação do professor, acesso a alguma ferramenta)?

A. Nada além do que já está na máquina: Node.js instalado e o registro do npm para baixar pacotes (recomendado, pelo que foi dito até aqui: sem bancos reais, sem serviços externos e sem prazo informado)
B. Existe um prazo de entrega da disciplina (diga a data e o que precisa estar pronto)
C. Existe outra dependência (diga qual, quem é o dono e qual Bolt ela bloqueia)
X. Other (please specify)

[Answer]: A

---

## Q8. O que mais preocupa

Escolha um ou mais; o que for escolhido vira ponto de atenção no primeiro Bolt em que aparece.

A. A atomicidade e os envios simultâneos (US5.2): nenhum saldo pode se perder com 100 pedidos ao mesmo tempo
B. A idempotência (US3.1): reenvio, conflito de chave e chave de tentativa recusada
C. A conversão de reais para centavos na interface, sem ponto flutuante (US7.1 e US7.4)
D. A ordem das verificações de FR2.9 e os códigos de erro certos em cada caso
X. Other (please specify)

[Answer]: A, B, C, D

---

## Consolidated Summary Confirmation

- O walking skeleton (U1) vem primeiro, validado com curl e aprovado por você; depois os demais Units na ordem do grafo.
- Sem modelo formal de pontuação: a ordem é justificada por escrito, com base no grafo e nos riscos.
- Um Bolt por Unit, 5 Bolts no total, cada um em um branch próprio com squash-merge em `main`.
- Bolts construídos um de cada vez, em série: cada Unit passa pelo desenho e pelo código e é conferido antes do próximo.
- Ordem: U1, U2, U3, U5, U4.
- Mínimo para considerar a entrega pronta: U1, U2, U3 e U5; U4 (interface) é desejável e entra se houver tempo.
- Nenhuma dependência de fora do projeto além do Node.js instalado e do registro do npm.
- Pontos de atenção, cada um no primeiro Bolt em que aparece: atomicidade e envios simultâneos (US5.2) e idempotência (US3.1) e ordem das verificações de FR2.9 no Bolt de U1; conversão de reais para centavos no Bolt de U4.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
