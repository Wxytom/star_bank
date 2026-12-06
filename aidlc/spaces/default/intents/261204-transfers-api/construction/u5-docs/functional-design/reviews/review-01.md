## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/functional-design/rules.md > BR1.2 logic; entities.md > OpenApiSpec operations; functional-spec.md > Como verificar (AC8.2.1 a AC8.2.3), Estrutura do README item 6 e BR1.6 | O design diz "nove operações" em vários pontos, mas o contrato C1 a C3 tem sete (listAccounts, createAccount, getAccount, listAccountTransfers, listTransfers, createTransfer, getTransfer; sete linhas `x-owner-unit` e sete `operationId`). A própria lista de BR1.2 nomeia sete. Quem seguir "conferir as nove operações" no AC8.2.1 não vai achar duas delas, e uma conferência "nove" no README exigiria endpoints que não existem. | Trocar "nove" por "sete" em BR1.2, BR1.6, entities.md e functional-spec.md (verificação de AC8.2.1 e tabela de endpoints do README). | New |
| R-02 | Major | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/functional-design/rules.md > BR1.6 e BR1.7; functional-spec.md > Como verificar AC8.1.2 | AC8.1.2 manda "conferir o status e o corpo descritos", mas BR1.6 não exige que cada exemplo traga o status e o corpo esperados. Também não há ordem nem dependência entre exemplos: `GET /transfers/{id}` precisa do id devolvido por um `POST /transfers` anterior, e a transferência muda os saldos de Ana e Bruno, então o resultado de um exemplo depende de ter rodado outro antes. Sem isso o critério "funcionam com os UUIDs fixos" não é verificável de forma repetível. | Em BR1.6, exigir que cada exemplo mostre o status e o corpo esperados (ou os campos principais), definir uma ordem sugerida de execução, dizer como guardar o id da transferência em Bash e em PowerShell para os exemplos seguintes, e avisar que os saldos mostrados valem para uma aplicação recém-iniciada. Incluir um exemplo de erro com as contas de exemplo (por exemplo `INSUFFICIENT_BALANCE` saindo de Carla, que tem saldo 0). | New |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/functional-design/rules.md > BR1.1 e BR1.4; functional-spec.md > Fluxo passo 4 | BR1.1 diz "sem mudar" nada do contrato, e o contrato diz que U5 transforma C1 a C3 "sem mudar nada". BR1.4 acrescenta uma frase em `info.description`. A exceção só aparece no passo 4 do fluxo e na decisão Q4. O contrato C1 não ganha a frase, então uma futura revisão de C1 pode apagar a nota sem aviso. A nota não quebra a propriedade dos contratos (nenhuma operação, status ou código muda e o 404 `NOT_FOUND` já é o comportamento real de U1), mas a exceção precisa estar escrita no mesmo lugar da regra. | Em BR1.1, declarar que a única diferença aprovada é a frase de BR1.4 (decisão Q4), e registrar na regra que, se C1 mudar, a nota é reavaliada junto. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/functional-design/functional-spec.md > Estrutura do README itens 3 e 9 | A variável `PORT` é citada sem o jeito de defini-la. O projeto é desenvolvido no Windows, e Bash (`PORT=3001 npm run dev`) e PowerShell (`$env:PORT = "3001"`) diferem. Os comandos de teste citados existem e batem com o código (`node --import tsx --test ...` em U1 a U3, `node --test "tests/web/*.test.js"` em U4, `npm run check:concurrency`), mas o plano não diz que `check:concurrency` precisa da aplicação rodando em outro terminal (o script avisa isso no cabeçalho). | Acrescentar ao README a forma de definir `PORT` nas duas shells e a observação de que o roteiro de envios simultâneos exige a aplicação já rodando e usa a mesma `PORT`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability sensor (informado no pedido) | PASS | AC8.1.1 a AC8.2.3 têm alvo em BR1.1 a BR1.7; BR1.4 e BR1.8 estão como `N/A` com justificativa. A cobertura formal está correta, mas AC8.2.1 e AC8.2.2 herdam a contagem errada de operações. |
| Conferência manual contra o código | PASS | Node `>=22` (`package.json` engines), scripts `dev`, `build`, `start`, `lint`, `check:concurrency` existem; porta 3000 por padrão e `PORT` validada (`src/config/port.ts`); escuta só em `127.0.0.1` (`src/server.ts`); contas Ana Souza (100000), Bruno Lima (50000) e Carla Dias (0) com UUIDs fixos `...5e01` a `...5e03` (`src/models/seed-accounts.ts`); a interface é servida em `/` por `public/`; um id com codificação inválida vira 404 `NOT_FOUND` pelo `errorHandler` de `src/app.ts`, o que sustenta a nota de Q4. |
| Conferência contra o contrato | PASS com ressalva | `RouteNotFound` e a frase de rotas inexistentes já estão em C1; a nota de Q4 só acrescenta o caso da codificação inválida, sem mudar operação, status ou código. `README.md` e `docs/` ainda não existem, o que é esperado nesta etapa. |

### Summary

O design cobre os seis critérios de US8.1 e US8.2 e o README planejado basta para um clone novo, com afirmações sobre scripts, porta, host, Node e testes batendo com o código. Os dois pontos Major são a contagem errada de operações (sete, não nove) e a falta de status e corpo esperados e de ordem entre os exemplos de curl; ambos são correções de texto e não exigem nova rodada de decisão.
