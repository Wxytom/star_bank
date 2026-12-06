## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/frontend-components.md > Módulos > `api-client.js`; functional-spec.md > UI3 | O desenho das chamadas não diz que todo `POST` leva o cabeçalho `Content-Type: application/json`. O desenho de U1 recusa um `POST` sem esse cabeçalho com 400 `INVALID_JSON`. Quem implementar `request(método, caminho, { body, idempotencyKey })` sem saber disso faz falhar a criação de conta e a transferência inteiras, e o erro apareceria como mensagem da API, sem pista da causa. | Acrescentar a UI3 e ao `api-client.js` que todo pedido com corpo envia `Content-Type: application/json` e o corpo como JSON, e que a transferência envia também `Idempotency-Key` (texto de 1 a 255 caracteres). | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/functional-spec.md > Fluxo — transferir, passo 1; frontend-components.md > Validação de formulário e Estado de cada componente | O formulário de transferência não tem comportamento definido quando a lista de contas não pode alimentar as caixas: lista em carregamento, vazia ou com erro de comunicação, nova carga que falha depois de uma transferência concluída, ou conta escolhida que sumiu depois de recarregar (por exemplo, servidor reiniciado). A tabela diz só "escolha obrigatória", sem dizer o que a pessoa vê nem se a API é chamada. Também não diz se as caixas e a lista antiga continuam visíveis durante um recarregamento. | Definir, para cada um desses casos: o que as caixas mostram (por exemplo, vazias e desativadas, ou com a lista anterior), a mensagem para origem ou destino não escolhido (sem chamar a API), o que acontece com uma escolha que deixou de existir, e se a lista anterior continua visível enquanto recarrega. Quando uma chamada devolver `ACCOUNT_NOT_FOUND`, dizer se a lista de contas é recarregada. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/functional-spec.md > UI1 | A conversão "sem ponto flutuante" não diz como o limite de 9007199254740991 centavos é verificado. Uma multiplicação com `Number` perde precisão acima desse valor, e a equipe já tem a regra de usar `BigInt` para somas grandes. Também faltam duas definições: "dígito" é só `0` a `9` (não dígitos de outros alfabetos), e "zero" na transferência vale para qualquer texto que converta para 0 centavos (`0`, `00`, `0,0`, `0,00`). | Dizer que a comparação com o limite usa `BigInt` ou comparação de texto, que dígitos são só `0` a `9`, e que zero é qualquer valor de 0 centavos. Incluir `0,0` e `00` nos casos de verificação. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/functional-spec.md > Fluxo — criar conta, passo 6 | `POST /accounts` não tem idempotência. Se a resposta se perde (tempo limite ou rede), a conta pode ter sido criada, e um novo envio cria uma segunda conta (nomes repetidos são permitidos). A mensagem genérica de comunicação não avisa isso. | Dizer que, depois de falha de comunicação na criação de conta, a tela recarrega a lista de contas ou orienta conferir a lista antes de enviar de novo. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/functional-spec.md > Como verificar; UI3 | O tempo limite de 10 segundos entra na regra de reutilização da chave (UI7), mas nenhum passo de "Como verificar" o exercita: o roteiro usa só o modo offline. | Acrescentar um passo manual para o tempo limite (por exemplo, limitação de rede extrema, ou servidor parado antes da resposta) e conferir a mesma chave no reenvio. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/functional-spec.md > UI6, UI9 | Só o botão desativado impede o duplo envio. Não está dito que o tratamento do envio também ignora um segundo envio enquanto há um em andamento. Um botão que perde o foco ao ser desativado também deixa quem usa só o teclado sem posição. Os botões "Ver histórico" têm todos o mesmo texto, sem dizer de qual conta são. | Dizer que um envio durante "enviando" é ignorado, onde o foco fica depois do envio e da mensagem de erro, e que cada "Ver histórico" tem nome acessível com o nome da conta. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/functional-design/functional-spec.md > UI3; UI5 | Não está definido o que é "JSON esperado" (formato mínimo de `items`, `Account`, `Transfer`, `error`), nem quando uma mensagem anterior (erro ou "Transferência concluída") é apagada, nem o que o histórico faz quando a API devolve `ACCOUNT_NOT_FOUND`, que não oferece "Tentar de novo". Se a pessoa muda o valor e volta ao original depois de uma falha de comunicação, a chave original já foi trocada, e o reenvio pode duplicar a transferência se a primeira foi processada. | Dizer o formato mínimo aceito de cada resposta, que a mensagem anterior é apagada a cada novo envio, o recurso do histórico para conta inexistente, e que a chave guardada vale só para a tentativa mais recente e só em memória (recarregar a página a descarta). | New |

> R-01 Reviewer note: UI3 diz que todo `POST` envia o corpo em JSON com `Content-Type: application/json` e cita o 400 `INVALID_JSON` de U1. O módulo `api-client.js` repete a regra para todo pedido com corpo, e a transferência envia também `Idempotency-Key` (UI7 e passo 4 do fluxo). Conferi em `src/http/shared.ts`: `jsonBody()` recusa com `INVALID_JSON` quando `req.is("application/json")` falha, então a afirmação do desenho está correta.

> R-02 Reviewer note: UI10 e a seção de estado definem os casos: com lista carregando, vazia ou com erro, as caixas e o botão ficam desativados com o texto "Carregue as contas primeiro"; uma conta escolhida que sumiu após recarregar deixa de estar escolhida; origem ou destino ausentes mostram "Escolha a conta de origem e a de destino." sem chamar a API. O passo 6 do fluxo recarrega a lista quando a API devolve `ACCOUNT_NOT_FOUND`. O "Como verificar" ganhou um passo para UI10.

> R-03 Not re-checked this round

> R-04 Not re-checked this round

> R-05 Not re-checked this round

> R-06 Not re-checked this round

> R-07 Not re-checked this round

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability sensor | PASS (informado no pedido de revisão; não reexecutado) | Sem impacto nesta passada, que se limita às duas correções. |

### Summary

As duas lacunas Major da iteração 1 estão resolvidas e as correções não introduziram problema Critical ou Major. Como pedido, não revisitei os pontos Minor nem etapas anteriores.
