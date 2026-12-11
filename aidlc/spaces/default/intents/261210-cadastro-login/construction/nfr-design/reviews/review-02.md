## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T01:41:43Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 2. Sessão > Login e 3. Autorização > Peças (`requireSession`, `jsonBody()`) | Em `POST /transfers` a sessão é validada antes de `jsonBody()`, que lê o corpo de forma assíncrona. Se um `DELETE /session` ou um novo login da mesma conta terminar nesse intervalo, a transferência ainda roda com uma sessão que já foi apagada. O documento diz que os blocos de sessão são síncronos, mas não trata essa janela. | Decidir e registrar: ou aceitar a janela como risco da simulação local, ou revalidar a sessão (sem renovar) logo antes de chamar o serviço de transferência, dentro do mesmo bloco síncrono. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 1. Hash de senha > Hash simulado do login; performance-design.md > Decisões > Hash simulado | O hash simulado é gerado na primeira falha de login. Essa primeira resposta 401 faz um hash a mais e fica mais lenta que as seguintes, o que reabre a diferença de tempo que D3 e NFR4 querem fechar. O próprio `performance-design.md` admite o custo, mas o `security-design.md` não o trata como limite. | Gerar o hash simulado na subida do servidor (ou antes da primeira requisição), mantendo a regra de descartar a promessa em caso de falha. Se preferir manter a geração preguiçosa, registrar o limite na lista de limites do hash simulado. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 2. Sessão > Cookie > Leitura | A regra "só aceita o primeiro `sb_session` cujo valor tenha 43 caracteres" não diz o que acontece com dois cookies `sb_session` no mesmo cabeçalho, nem com um primeiro inválido seguido de um válido. Um desenvolvedor pode implementar de duas formas e os testes não pegariam a diferença. | Definir a regra: por exemplo, usar só o primeiro `sb_session` encontrado e tratar como sem sessão se ele for inválido ou se houver mais de um. Acrescentar um teste unitário para o caso. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/observability-design.md > Regras e security-design.md > 4. O que nunca sai do servidor | A garantia de que a pilha do erro 500 não tem segredos só cobre mensagens de erro criadas no código de senha e sessão. O `console.error` do tratamento central grava a pilha de qualquer erro, inclusive de bibliotecas, e nenhum teste da lista de verificação cobre esse caminho. | Acrescentar uma verificação (teste ou item da revisão do Build and Test) que provoque falha no hash ou no cadastro com senha conhecida e confira que a saída de `console.error` não contém a senha nem o hash. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 5. Ajuste herdado do Contract Design | O documento afirma que D1 a D8 valem sem mudança, mas o bloco OpenAPI do contrato declara `NoStore` só em algumas respostas, o que contradiz o texto de D2. A correção fica para a Geração de Código e depende de quem lembrar da seção 5. | Garantir que o plano de código inclua uma verificação (curl ou teste) do cabeçalho `Cache-Control: no-store` em cada rota autenticada e no login, e que `docs/openapi.yaml` siga D2 e não o bloco atual. | Resolved (reviewer) |

> R-01 Reviewer note: `security-design.md` seção 3 ("Revalidação na transferência") agora chama `revalidate` sem renovar, no mesmo bloco síncrono da função `transfer()`. A seção 6 traz o teste correspondente.

> R-02 Reviewer note: `initPasswordHasher()` roda em `src/server.ts` antes de `app.listen`. `performance-design.md` e a seção 6 de `security-design.md` estão coerentes com isso.

> R-03 Reviewer note: A seção 2 (Cookie > Leitura) define a regra: mais de um par `sb_session` leva a 401. A seção 6 lista os testes de cookie duplicado, de inválido seguido de válido e de valor único inválido.

> R-04 Reviewer note: O log 500 grava só `code`, `name` e `frames`. `observability-design.md` e a seção 6 incluem teste que captura `console.error` e confere a ausência de senha e hash.

> R-05 Reviewer note: A seção 5 manda o código e `docs/openapi.yaml` declararem `NoStore` em todas as respostas das rotas autenticadas e do login, e prevê teste e curl. Isso segue D2 (`contract-summary.md`, linha 87).

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Nenhuma ferramenta listada | n/a | Os sensores estão desligados neste trabalho. A conferência foi manual, contra `contract-summary.md` (D2). |

### Summary

A revisão resolve os cinco pontos anteriores sem ampliar o escopo. Um desenvolvedor consegue implementar a partir deste desenho sem orientação arquitetural adicional. Não há novos achados que a pessoa precise ponderar antes de aprovar.
