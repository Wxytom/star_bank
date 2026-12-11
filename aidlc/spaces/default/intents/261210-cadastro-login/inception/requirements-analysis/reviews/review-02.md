## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-10T18:51:20Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR7.4 | O texto diz que as rotas públicas `GET /accounts`, `GET /transfers`, `GET /accounts/{id}`, `GET /accounts/{id}/transfers` e `POST /accounts/{id}/close` "deixam de existir ou passam a responder só pela conta da sessão". Duas saídas diferentes ficam abertas e o QA não sabe qual testar. A decisão foi adiada para Contract Design. | Antes de aprovar, escolha uma saída (por exemplo, remover as rotas por UUID e manter só rotas da sessão), ou confirme que Contract Design decide e que o critério de teste de NFR3 vale para a escolhida. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR4.1, FR4.4, NFR2 | Não está dito se um segundo login na mesma conta (outra aba ou navegador) mantém a primeira sessão ativa ou a encerra. "Vários dispositivos por conta" está fora do escopo, mas o comportamento esperado não está registrado. Também não há teto para o número de sessões na memória. | Registrar como suposição se várias sessões simultâneas por conta são permitidas. Se forem, registrar que o crescimento da memória é risco aceito. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR6.3, FR6.7 | A busca de destino distingue "não encontrado" de "encerrado". Qualquer pessoa autenticada pode testar números de 8 dígitos e descobrir quais existem, quais estão encerradas e o nome do titular. O pedido exige a confirmação pelo nome do titular, então a busca em si é inevitável. Sem limite de tentativas (A11), a enumeração fica livre. É um risco aceitável numa simulação local com dados fictícios, mas não está dito. | Acrescentar uma suposição que registre a enumeração por usuário autenticado como risco aceito. Alternativa: usar a mesma mensagem para "não encontrado" e "encerrado". | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR7.3 | O encerramento de conta passa a depender só da sessão, sem pedir a senha de novo. Quem usa um navegador já logado pode encerrar a conta com um clique e a confirmação existente. Mantém o comportamento aprovado e o pedido não exige reautenticação. | Confirmar que não se exige a senha no encerramento, e registrar isso como suposição. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR3.3, A3 | A verificação de hash simulada está descrita só para "número inexistente". A mesma resposta 401 vale para "formato inválido" (por exemplo, um número com menos de 8 dígitos). Se esse caso sair antes do hash, o tempo de resposta o distingue. A3 já admite que a proteção é simples. | Dizer que o caminho do formato inválido também executa a verificação simulada, ou aceitar a diferença de tempo em A3. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR9.4, NFR3, NFR6 | O pedido manda incluir testes e verificações manuais para cadastro, login, logout, autorização, encerramento e transferência. Os requisitos trazem "Verificação:" em vários itens, mas não há uma lista única do que se verifica. Logout e expiração da sessão (FR4.3, FR4.4) não têm verificação descrita. A atualização das mensagens de erro, pedida na descrição, também não aparece em FR9. | Acrescentar uma verificação manual ou unitária para logout e expiração (com relógio simulado), e incluir a revisão das mensagens de erro em FR9. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > Suposições, A4 | A4 diz que a exigência de `Content-Type: application/json` nos POST está em "A11". A11 trata de limite de tentativas de login, e nenhum requisito ou suposição afirma a exigência de `Content-Type`. A proteção contra requisições forjadas fica apoiada numa referência que não a sustenta. | Corrigir a referência de A4. Registrar a exigência de `Content-Type: application/json` nos POST como requisito, por exemplo em NFR2 ou FR4.1, com uma verificação. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/inception/requirements-analysis/requirements.md > FR1.1, Verificação | A frase "uma conta autenticada não existe" confunde. Pretendia dizer que não existe conta cadastrada. | Reescrever como "nenhuma conta existe" ou "a lista de contas está vazia". | New |

> R-01 Reviewer note: FR7.4 agora escolhe uma saída: rotas por UUID saem, rotas da sessão entram, e o detalhe de transferência só devolve transferência da qual a conta autenticada faça parte. Contract Design só define os caminhos, e NFR3 cobre as rotas novas.

> R-02 Reviewer note: FR4.6 define sessão única por conta: um novo login invalida a anterior, com teste previsto. O fora do escopo repete a decisão.

> R-03 Reviewer note: FR6.3 dá a mesma resposta para número inexistente e conta encerrada. RA1 registra o risco que resta, a descoberta de contas ativas por tentativa.

> R-04 Reviewer note: FR7.3 registra que encerrar não pede a senha de novo, e o fora do escopo repete isso.

> R-05 Reviewer note: FR3.3 e A3 fazem os três casos de falha, incluindo formato inválido, passarem por verificação Argon2id, com teste que confere isso.

> R-06 Reviewer note: FR9.5 trata da revisão de mensagens. FR9.6 lista as verificações, incluindo logout, expiração e sessão única.

### Summary

A revisão resolveu os seis achados anteriores com decisões claras e verificações propostas. Em `traceability.json`, os IDs de FR1.1 a FR9.6, incluindo FR4.6, FR9.5 e FR9.6, e de NFR1 a NFR6 coincidem com os de `requirements.md`, sem sobras nem faltas. Restam dois pontos menores de redação e de referência cruzada, que não impedem a engenharia de começar.
