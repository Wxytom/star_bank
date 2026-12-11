## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-10T20:34:58Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 2. Sessão > Login e 3. Autorização > Peças (`requireSession`, `jsonBody()`) | Em `POST /transfers` a sessão é validada antes de `jsonBody()`, que lê o corpo de forma assíncrona. Se um `DELETE /session` ou um novo login da mesma conta terminar nesse intervalo, a transferência ainda roda com uma sessão que já foi apagada. O documento diz que os blocos de sessão são síncronos, mas não trata essa janela. | Decidir e registrar: ou aceitar a janela como risco da simulação local, ou revalidar a sessão (sem renovar) logo antes de chamar o serviço de transferência, dentro do mesmo bloco síncrono. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 1. Hash de senha > Hash simulado do login; performance-design.md > Decisões > Hash simulado | O hash simulado é gerado na primeira falha de login. Essa primeira resposta 401 faz um hash a mais e fica mais lenta que as seguintes, o que reabre a diferença de tempo que D3 e NFR4 querem fechar. O próprio `performance-design.md` admite o custo, mas o `security-design.md` não o trata como limite. | Gerar o hash simulado na subida do servidor (ou antes da primeira requisição), mantendo a regra de descartar a promessa em caso de falha. Se preferir manter a geração preguiçosa, registrar o limite na lista de limites do hash simulado. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 2. Sessão > Cookie > Leitura | A regra "só aceita o primeiro `sb_session` cujo valor tenha 43 caracteres" não diz o que acontece com dois cookies `sb_session` no mesmo cabeçalho, nem com um primeiro inválido seguido de um válido. Um desenvolvedor pode implementar de duas formas e os testes não pegariam a diferença. | Definir a regra: por exemplo, usar só o primeiro `sb_session` encontrado e tratar como sem sessão se ele for inválido ou se houver mais de um. Acrescentar um teste unitário para o caso. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/observability-design.md > Regras e security-design.md > 4. O que nunca sai do servidor | A garantia de que a pilha do erro 500 não tem segredos só cobre mensagens de erro criadas no código de senha e sessão. O `console.error` do tratamento central grava a pilha de qualquer erro, inclusive de bibliotecas, e nenhum teste da lista de verificação cobre esse caminho. | Acrescentar uma verificação (teste ou item da revisão do Build and Test) que provoque falha no hash ou no cadastro com senha conhecida e confira que a saída de `console.error` não contém a senha nem o hash. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261210-cadastro-login/construction/nfr-design/security-design.md > 5. Ajuste herdado do Contract Design | O documento afirma que D1 a D8 valem sem mudança, mas o bloco OpenAPI do contrato declara `NoStore` só em algumas respostas, o que contradiz o texto de D2. A correção fica para a Geração de Código e depende de quem lembrar da seção 5. | Garantir que o plano de código inclua uma verificação (curl ou teste) do cabeçalho `Cache-Control: no-store` em cada rota autenticada e no login, e que `docs/openapi.yaml` siga D2 e não o bloco atual. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Nenhuma ferramenta de validação listada para esta etapa | Não executada | Revisão feita por leitura e referência cruzada com `contract-summary.md`, `src/app.ts` e `src/http/shared.ts`. Nenhum teste foi executado, pois o desenho ainda não tem código. |

### Summary

O desenho cobre os pontos que o Contract Design deixou em aberto: biblioteca e parâmetros do Argon2id, hash simulado, tabela de sessões com relógio injetável e ordem das peças por rota. Cada um tem alternativa registrada e verificação, e a rastreabilidade para NFR1 a NFR7 confere. Restam só pontos menores, listados acima, e um desenvolvedor consegue implementar sem orientação arquitetural adicional.
