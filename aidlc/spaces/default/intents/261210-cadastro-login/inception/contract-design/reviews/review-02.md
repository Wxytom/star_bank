## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-10T20:27:21Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/contract-design/contract-summary.md > D2, item "Uso que conta" | Só uma resposta de sucesso renova os 15 minutos sem uso. Quem tem sessão válida e erra o valor (422 `INSUFFICIENT_BALANCE`) ou consulta um destino indisponível (404) não renova nada, embora esteja usando o caixa. Uma pessoa que tente várias vezes pode cair em 401 no meio da operação. | Decidir se toda requisição que passa pelo passo 2 de D1 renova a sessão, ou manter só o sucesso e registrar isso de propósito. Escrever a escolha em D2 para o teste de expiração (FR4.4) cobrir os dois casos. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/contract-design/contract-summary.md > D2 e D6 (respostas autenticadas) | O contrato não fala de `Cache-Control`. `GET /me`, `GET /me/transfers` e a resposta do login levam saldo e extrato. O Express envia ETag por padrão, e o navegador pode reapresentar dados da conta depois de "Sair" (botão voltar ou revalidação). | Acrescentar a D2 que respostas de rotas protegidas e do login levam `Cache-Control: no-store`. Citar o cabeçalho no OpenAPI. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/contract-design/contract-summary.md > D5 passo 10 e logs de recusa (`src/app.ts`, `logTransferRefused`) | O log de recusa de transferência hoje grava `fromAccountId` e `toAccountId` do corpo. Com o corpo novo, o campo `toAccountId` some e o log perde a origem, que só existe na sessão. O contrato não diz o que o log passa a registrar. Isso importa para NFR5, porque um ajuste descuidado pode gravar o identificador de sessão ou o número da conta alheia. | Dizer em D5 quais campos o log de recusa registra (por exemplo `code`, `toAccountNumber` e `amountCents`), e que nunca entram cookie, hash, senha ou `Idempotency-Key`. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/contract-design/contract-summary.md > Rastreabilidade | A tabela não cita NFR1, NFR5, NFR6, FR9.2, FR9.3, FR9.4 nem FR9.6. NFR1 e FR5.1 só aparecem como "fica para NFR Design". Os outros são de implementação e teste, mas a tabela não os adia de forma explícita. | Acrescentar uma linha dizendo que esses itens não geram contrato e ficam para NFR Design, Geração de Código e Build and Test. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/contract-design/contract-summary.md > D2, "Cada login" | O login troca só a sessão anterior da conta que entra. Se o navegador tem o cookie da conta A e a pessoa entra na conta B, a sessão de A continua válida no servidor por até 8 horas, sem dono. O cookie antigo é "ignorado", mas a sessão de A não é apagada. | Dizer em D2 se a sessão do cookie apresentado no login também é apagada. Se não, anotar como comportamento aceito. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/contract-design/contract-summary.md > OpenAPI, respostas de `/me/transfers/{transferId}`, `/me/close`, `/destination-accounts/{accountNumber}`, `/transfers`, `DELETE /session`, `POST /session` 401 e as respostas de erro `BadRequest` e de 4xx inline | D2 e a descrição do OpenAPI dizem que toda resposta do login e das rotas autenticadas leva `Cache-Control: no-store`, inclusive erros. Só as respostas 200 de `/me` e `/me/transfers` e a resposta 401 reutilizada declaram o cabeçalho `NoStore`. As demais declaram nada. Quem gerar `docs/openapi.yaml` a partir do bloco copia uma especificação que contradiz o texto de D2. | Na Geração de Código, aplicar o `NoStore` a todas as respostas dessas rotas no `docs/openapi.yaml`. O mais simples é um cabeçalho comum em todas as respostas, ou uma nota explícita de que o texto de D2 prevalece. A regra de D2 e a verificação por curl já bastam como fonte de verdade. | New |

> R-01 Reviewer note: D2 "Uso que renova" agora diz que toda requisição que passa pelo passo 2 de D1 renova, inclusive as que terminam em 400, 404, 409 ou 422. Um 401 não renova. Há verificações com relógio simulado para sucesso, erro de negócio e teto de 8 horas.

> R-02 Reviewer note: D2 ganhou o item "Sem cache" com `Cache-Control: no-store` no login e em todas as rotas autenticadas, inclusive erros e 401, e uma verificação por curl. O OpenAPI declara o cabeçalho `NoStore` (ver o ponto novo abaixo sobre a cobertura parcial).

> R-03 Reviewer note: D5 define o log de recusa com só `code` e `amountCents`. Lista o que nunca entra: cookie, senha, hash, `Idempotency-Key`, números de conta, UUIDs e corpo. Inclui teste unitário que captura `console.warn`.

> R-04 Reviewer note: A tabela "Estes itens não têm contrato próprio" cobre NFR1, NFR5 (demais logs), NFR6, FR9.2, FR9.3, FR9.4 e FR9.6, cada um com a etapa de destino. NFR5 aparece também na tabela de atendimento por causa de D5.

> R-05 Reviewer note: D2 "Cada login" apaga, em ordem, a sessão do cookie apresentado (de qualquer conta) e a sessão anterior da conta que entra. Num login que falha nada é apagado. Há três verificações e o OpenAPI de `POST /session` descreve o comportamento.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (nenhuma ferramenta listada na definição do stage) | n/a | Sem resultado a interpretar. |

### Summary

As cinco correções R-01 a R-05 estão no contrato, cada uma com verificação objetiva, e a edição não introduziu contradição de comportamento. Resta uma lacuna só de redação no bloco OpenAPI (cobertura parcial do cabeçalho `NoStore`), sem bloquear a aprovação.
