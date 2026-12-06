## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05T14:00:32Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/rules.md > BR2.4 e BR2.12 (e functional-spec.md > F4 passos 4 a 6) | A verificação da chave (BR2.4, passo 4) fica fora do trecho síncrono de BR2.12, que só refaz BR2.9 e BR2.10. Nada diz que os passos 4, 5 e 6 rodam sem pausa entre si. Dois pedidos simultâneos com a mesma chave nova podem passar os dois pelo passo 4 e criar duas transferências. A unicidade da chave em IdempotencyRecord (entities.md) também falharia só na hora de gravar, sem resposta definida. | Declarar em BR2.12 e em F4 que os passos 4 a 6 formam um único trecho síncrono depois da leitura do corpo, ou que BR2.12 refaz a busca da chave (BR2.4) junto com BR2.9 e BR2.10. Definir a resposta quando a chave aparecer no momento da gravação. | New |
| R-02 | Major | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/rules.md > BR1.3, BR2.5, BR2.7 e BR2.4 | O formato de UUID aceito é "8-4-4-4-12 em hexadecimal", sem dizer se maiúsculas valem nem se o id é normalizado. BR1.2 compara UUIDs em minúsculas, mas BR2.7 (SAME_ACCOUNT) e BR2.4 (comparação dos dados da chave) comparam "iguais" sem regra de caixa. O mesmo UUID em caixas diferentes pode escapar de SAME_ACCOUNT ou virar 404 se a busca diferenciar maiúsculas. Um reenvio com o id em outra caixa pode virar 409. | Fixar em uma regra só se o UUID é aceito em qualquer caixa e normalizado para minúsculas antes de BR1.3, BR2.5 a BR2.7 e da comparação de BR2.4, ou se maiúsculas são recusadas com INVALID_ID. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/rules.md > BR2.10 e BR1.4 | A regra pede "saldo do destino mais amountCents", mas não diz como evitar perda de precisão acima de 9007199254740991. A prática aprovada do projeto manda somar com BigInt sempre que a soma puder passar desse valor. | Dizer em BR2.10 e BR1.4 que a verificação usa BigInt, ou compara amountCents com o limite menos o saldo do destino, sem somar em Number. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/rules.md > BR2.1 | BR2.1 vale só para POST /transfers. A decisão Q2 diz que POST /accounts (U2) segue o mesmo caminho, e o mapa de histórias diz que U2 reutiliza a leitura de JSON de U1. Nenhuma regra nem item de u1-http-shared diz que essa leitura é compartilhada. Também não está dito se "application/json; charset=utf-8" é aceito. | Declarar a leitura de JSON como regra do roteador compartilhado, para todas as rotas com corpo, e dizer que parâmetros como charset são aceitos. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/functional-spec.md > Decisões que fecham as questões em aberto do contrato (linha Biblioteca do servidor HTTP), F1 e F7 | O artefato cita Express, `Router`, `console.error`, `BigInt` e `public/`. A definição da etapa pede texto sem referência a framework. Além disso, a questão do tipo `Router` de u1-http-shared fica adiada para a geração de código, embora a etapa a apresente como fechada. | Manter Express só como decisão registrada [Q3] e escrever as regras sem termos de framework. Dizer explicitamente que o tipo concreto de u1-http-shared é entregue em Code Generation de U1, antes de U2 e U3 começarem. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/traceability.json > coverage de AC1.2.2, AC2.1.9, AC2.1.14 e AC6.1.3 | O mapa de histórias entrega esses critérios a U2 (u2-accounts). A cobertura os marca `OK` em U1, enquanto AC6.1.6, do mesmo grupo, é entregue a `u2-accounts`. O tratamento é desigual para critérios com a mesma situação, e o texto da cobertura não diz que a verificação só acontece depois de U2. | Escolher um tratamento único: entregar a `u2-accounts` os critérios que o mapa de histórias atribui a U2, ou manter `OK` e dizer na própria cobertura que a regra de U1 existe e a verificação fica para U2. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/functional-design/rules.md > BR2.8 | "Inteiro" para amountCents não distingue `100` de `100.0` (o JSON os lê igual) nem diz o que acontece com notação como `1e2`. A regra não declara se a leitura do número é a do próprio JSON. | Dizer que vale o valor numérico lido do JSON (100.0 e 1e2 contam como 100) ou que recusa essas formas com INVALID_AMOUNT. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| sensor-traceability (somente verificação) | Não executado: o comando `aidlc engine sensor-traceability` foi bloqueado por uma regra de permissão do perfil do revisor | Não há resultado da ferramenta. Conferi à mão: os 49 IDs de `upstream_ids` batem com os critérios de US1.2, US1.3, US2.1, US3.1, US4.1, US5.1, US5.2 e US6.1; todo alvo `BRx.y` em `coverage` existe em rules.md; BR4.4 e BR4.5 estão explicados em `reverse`. |
| required-sections, upstream-coverage, linter, type-check | Não executados pelo revisor | Os três arquivos em markdown trazem `## Sources` e `## Assumptions & Open Questions`. Não há trechos TypeScript a verificar. |

### Summary

O desenho cobre todos os critérios mapeados a U1 e segue a ordem de FR2.9. As duas lacunas relevantes são a janela de concorrência entre a verificação da chave e a operação atômica (BR2.4 e BR2.12) e a falta de normalização de caixa dos UUIDs. Nenhuma é Crítica e nenhuma impede a implementação. Ambas devem ser fechadas antes do Code Generation, e as demais são ajustes menores.
