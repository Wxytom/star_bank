## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-04T08:25:49Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > FR7.7 e FR7.9 | A interface gera uma `Idempotency-Key` nova a cada envio. Se a resposta se perder (erro de comunicação, FR7.9) e a pessoa tentar de novo, a nova chave pode criar uma segunda transferência. É justamente o caso que a idempotência deveria proteger. | Definir que, depois de um erro de comunicação, a repetição do mesmo pedido reutiliza a chave original, e que a chave só muda quando a pessoa altera os dados ou a transferência é concluída. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > FR2.2 a FR2.6, FR3.1 a FR3.5 e FR5.3 | Não há ordem de avaliação quando um pedido falha em mais de uma regra. Exemplos: origem igual ao destino com saldo insuficiente, conta inexistente com valor inválido, chave ausente com corpo inválido. Também não diz se o reenvio idempotente (FR3.3) é conferido antes das regras de saldo, o que importa quando o saldo mudou depois da primeira transferência. Dois implementadores chegariam a códigos de erro diferentes. | Acrescentar uma ordem fixa de verificação (por exemplo: JSON, cabeçalho, campos, chave já usada, contas existentes, contas iguais, saldo, limite) e dizer que a conferência da chave vem antes das regras de saldo. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > Assumptions & Open Questions (UUID) e FR8.1 | Os identificadores são UUIDs gerados a cada partida, então as contas de exemplo mudam de ID a cada reinício. Os exemplos de curl do README não poderiam ser copiados sem antes listar as contas. O requisito também não diz o que acontece com um ID mal formado em uma rota (o escopo cita caracteres especiais em IDs) nem se dois titulares com o mesmo nome são aceitos. | Decidir se as contas de exemplo têm IDs fixos ou se o README orienta a listar as contas primeiro. Registrar que um ID inexistente ou mal formado recebe 404 e que nomes repetidos são permitidos. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > FR7.6 | A conversão de reais para centavos não tem regras de entrada. Não diz se aceita ponto e vírgula, separador de milhar, mais de duas casas decimais, valor negativo ou vazio, nem como tratar valores que passem de `Number.MAX_SAFE_INTEGER` depois da conversão. Uma conversão feita com ponto flutuante pode contradizer NFR3. | Listar os formatos aceitos e recusados e exigir conversão sem ponto flutuante (por exemplo, sobre o texto digitado), com mensagem na interface para entrada inválida. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > NFR4 | A verificação compara a soma de todos os saldos. Com saldos próximos de `Number.MAX_SAFE_INTEGER` a própria soma pode perder precisão e a comparação enganar. | Restringir a verificação a saldos de teste pequenos ou calcular a soma com `BigInt`. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > FR1.4 e FR6.3 | A lista de contas é ordenada por data de criação, mas só FR4.4 define desempate (para transferências). As contas de exemplo são criadas na partida e podem ter a mesma data, então a ordem da lista pode variar entre implementações. | Acrescentar que contas com a mesma data seguem a ordem de criação (e que as contas de exemplo têm uma ordem fixa). | New |
| R-07 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/requirements-analysis/requirements.md > FR2.9 passos 2 e 5, FR2.2 | Não está claro se um valor com tipo numérico mas inválido, como `10.5`, `-3` ou `"100"`, recebe `VALIDATION_ERROR` (passo 2, tipo errado) ou `INVALID_AMOUNT` (passo 5). Hoje um número decimal só chegaria ao passo 5 depois de contas existentes serem conferidas. | Dizer qual código vale para cada caso (por exemplo: texto no lugar de número é `VALIDATION_ERROR`; número não inteiro, zero ou negativo é `INVALID_AMOUNT`) e em que passo é avaliado. | New |

> R-01 Reviewer note: FR7.11 define que a repetição após falha de comunicação reutiliza a chave e que ela só muda quando a pessoa altera origem, destino ou valor, ou quando há resposta definitiva.

> R-02 Reviewer note: FR2.9 fixa a ordem de verificação e coloca a conferência da chave (passo 4) antes das regras de saldo; FR3.5 diz que recusas não registram a chave.

> R-03 Reviewer note: FR6.3 fixa os UUIDs das contas de exemplo, FR1.7 separa 400 `INVALID_ID` de 404, e FR1.6 permite nomes repetidos.

> R-04 Reviewer note: FR7.6 lista os formatos aceitos e recusados, exige conversão do texto sem ponto flutuante e trata o limite de `Number.MAX_SAFE_INTEGER`.

> R-05 Reviewer note: NFR4 exige soma com `BigInt` na verificação.

### Summary

As cinco correções pedidas estão atendidas no texto: chave reutilizada na interface, ordem fixa de verificação, UUIDs fixos com 400 e 404 separados, conversão de reais sem ponto flutuante e soma com `BigInt`. Restam duas lacunas pequenas (desempate na lista de contas e classificação de valores numéricos inválidos) que não impedem a implementação.
