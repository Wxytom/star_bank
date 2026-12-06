# Perguntas de Functional Design — U1 `u1-transfer-core` (walking skeleton)

> O Functional Design descreve a lógica do Unit: as entidades, as regras de negócio e a sequência dos passos, sem código. Para o U1, ele também fecha as quatro questões em aberto do [contract-summary](../../../inception/contract-design/contract-summary.md), que precisam estar resolvidas antes de U2 e U3. Os códigos de erro, a ordem de FR2.9 e os nomes dos campos já estão fixados e não entram aqui.

---

## Q1. Contas de exemplo

Quantas contas de exemplo carregar ao iniciar, com que nomes e saldos? Os UUIDs e o `createdAt` são fixos (FR6.3).

A. Três contas: `Ana Souza` com 100000 centavos (R$ 1.000,00), `Bruno Lima` com 50000 (R$ 500,00) e `Carla Dias` com 0; UUIDs fixos escritos no código e `createdAt` fixo `2026-01-01T00:00:00.000Z` para as três (recomendado: uma conta com saldo zero permite conferir `INSUFFICIENT_BALANCE` logo no início)
B. Duas contas, cada uma com 100000 centavos, com UUIDs e `createdAt` fixos
C. Cinco contas com saldos variados, com UUIDs e `createdAt` fixos
X. Other (please specify)

[Answer]: A

---

## Q2. `POST` sem `Content-Type: application/json`

O que acontece quando um `POST /transfers` (ou `POST /accounts`) chega sem o cabeçalho `Content-Type: application/json`?

A. O corpo não é lido como JSON e o pedido recebe 400 `INVALID_JSON` (passo 1 de FR2.9), com uma mensagem dizendo que o corpo precisa ser JSON (recomendado: usa um código já existente e não acrescenta regra nova)
B. O corpo é lido como JSON mesmo sem o cabeçalho
X. Other (please specify)

[Answer]: A

---

## Q3. Framework web

Com qual biblioteca o servidor HTTP é feito? A prática registrada cita Express, ainda como proposta. A escolha define o tipo `Router` publicado em `u1-http-shared` para U2 e U3.

A. Express, com o tratamento central de erros que a prática descreve (recomendado: já está nas práticas, é o mais conhecido e tem roteador e arquivos estáticos prontos)
B. O módulo `node:http` do próprio Node.js, sem biblioteca, com um roteador pequeno escrito no projeto
C. Fastify
X. Other (please specify)

[Answer]: A

---

## Q4. Pasta estática da interface

Qual pasta do projeto o U1 serve como arquivos da interface (preenchida depois pelo U4)?

A. `public/` na raiz do projeto (recomendado: nome comum, fora do código TypeScript compilado)
B. `src/web/`
X. Other (please specify)

[Answer]: A

---

## Q5. Relógio e desempate das transferências

FR4.4 pede que, com o mesmo `createdAt`, a transferência inserida por último apareça primeiro. Como guardar essa ordem?

A. Um contador interno de inserção (`insertionOrder`), que cresce a cada transferência concluída e não sai na resposta da API (recomendado: já aparece na entidade Transfer do Domain Design e torna o desempate determinístico)
B. Só a ordem da lista em memória, sem campo próprio
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

- Três contas de exemplo: `Ana Souza` com 100000 centavos, `Bruno Lima` com 50000 e `Carla Dias` com 0; UUIDs fixos e o mesmo `createdAt` fixo `2026-01-01T00:00:00.000Z`.
- Um `POST` sem `Content-Type: application/json` recebe 400 `INVALID_JSON` (passo 1 de FR2.9), com mensagem dizendo que o corpo precisa ser JSON.
- Framework web: Express, com o tratamento central de erros das práticas; o tipo `Router` publicado em `u1-http-shared` é o roteador do Express.
- Pasta estática da interface: `public/` na raiz do projeto.
- Desempate das transferências com o mesmo `createdAt`: contador interno `insertionOrder`, que cresce a cada transferência concluída e não sai na resposta da API.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
