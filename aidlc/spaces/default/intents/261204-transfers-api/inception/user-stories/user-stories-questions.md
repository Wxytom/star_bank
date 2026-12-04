# Plano de User Stories — API de Transferências Bancárias Simulada

> Plano: histórias no formato "Como [persona], quero [ação], para [benefício]", seguindo INVEST (independentes, negociáveis, valiosas, estimáveis, pequenas e testáveis), com prioridade MoSCoW e critérios de aceitação Given/When/Then. As perguntas abaixo decidem as personas, o tamanho e a organização das histórias.

---

## Q1. Personas

Uma persona é um perfil de usuário que representa quem usa o sistema e o que quer dele. Quais personas as histórias devem usar?

A. Duas: o desenvolvedor (estudante), que usa a API e a interface, e o professor (avaliador), que confere regras, documentação e demonstração (recomendado, segue o mapa de partes interessadas)
B. Três: as duas acima mais um "usuário da demonstração", que só usa a interface web
C. Uma só: o desenvolvedor (estudante)
X. Other (please specify)

[Answer]: A

---

## Q2. Tamanho das histórias

Qual o tamanho de cada história?

A. Uma história por objetivo do usuário (por exemplo "fazer uma transferência"), com as regras e erros como critérios de aceitação (recomendado: menos histórias, cada uma testável de ponta a ponta)
B. Uma história por regra (por exemplo "ser impedido de transferir sem saldo"), com histórias menores e mais numerosas
X. Other (please specify)

[Answer]: A

---

## Q3. Organização

Como agrupar as histórias?

A. Por área de funcionalidade, na ordem dos requisitos: contas, transferências, idempotência, histórico, erros, dados iniciais, interface web e documentação (recomendado: facilita o rastreio até FR1 a FR8)
B. Por persona: primeiro tudo do desenvolvedor, depois tudo do professor
C. Pelo fluxo de uso: criar conta, transferir, consultar histórico e avaliar
X. Other (please specify)

[Answer]: A

---

## Q4. Interface web: histórias próprias ou critérios nas histórias da API

As funções da interface web (FR7) repetem as da API. Como representá-las?

A. Histórias próprias para a interface (por exemplo "fazer uma transferência pela tela"), com os comportamentos de tela como critérios de aceitação (recomendado: a interface é Should-have e pode ser entregue separada)
B. Critérios de aceitação extras dentro das histórias da API
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

- Personas: duas, o desenvolvedor (estudante) e o professor (avaliador).
- Tamanho: uma história por objetivo do usuário, com regras e erros como critérios de aceitação Given/When/Then.
- Organização: por área de funcionalidade, na ordem dos requisitos FR1 a FR8.
- Interface web: histórias próprias, com os comportamentos de tela como critérios de aceitação.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
