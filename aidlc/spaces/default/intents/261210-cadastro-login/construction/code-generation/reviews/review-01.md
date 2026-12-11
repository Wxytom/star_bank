## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T02:24:06Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | src/server.ts > função start, bloco try de initPasswordHasher | A falha da inicialização do hash simulado (processo sai com código 1 antes do listen) não tem teste. O code-summary.md admite isso. A leitura do código confirma a ordem correta (hash gerado antes de listen), mas a garantia "sem hash, sem servidor" só é conferida por leitura. | Antes de aprovar, decidir se a verificação manual no Build and Test basta (por exemplo, forçar a falha uma vez e ver o código de saída diferente de zero). Nenhuma mudança de código é exigida. | New |
| R-02 | Minor | docs/openapi.yaml (arquivo inteiro) | O arquivo só foi lido pelo Prettier, sem validador de OpenAPI. A leitura manual mostra Cache-Control no-store em todas as respostas de POST /session, DELETE /session, GET /me, GET /me/transfers, GET /me/transfers/{transferId}, POST /me/close, GET /destination-accounts/{accountNumber} e POST /transfers, mas uma referência quebrada ou um erro de estrutura só apareceria num validador. | Rodar um validador de OpenAPI no Build and Test, como o plano já prevê, e tratar o resultado antes de entregar. | New |
| R-03 | Minor | src/app.test.ts > "noStore é a primeira peça..." e src/http/session-middleware.test.ts | O teste confere a ordem das peças na pilha de rotas, mas nenhum teste confere o cabeçalho Cache-Control na resposta de erro real (401, 400 de corpo inválido, 500). No código, noStore roda antes de requireSession e de jsonBody, então o cabeçalho persiste nos erros e o errorHandler não o remove. Isso é correto, porém só pela leitura. | Incluir no roteiro manual de curl do Build and Test a conferência de Cache-Control: no-store numa resposta 401 e numa 400 de POST /transfers. | New |
| R-04 | Minor | src/routes/account-routes.ts > POST /accounts | O cadastro não passa por noStore. Isso é coerente com o desenho (rota pública, resposta sem senha, hash nem cookie), mas a resposta 201 traz o número da conta e o nome do titular e pode ficar em cache do navegador ou de um intermediário. | Confirmar que a exclusão é intencional. Se for, nenhuma ação. Se não, acrescentar noStore à rota e a resposta correspondente no docs/openapi.yaml. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| node --import tsx --test (11 arquivos do backend) | 92 de 92 passaram, 12 suítes, 0 falhas | Confere com o code-summary.md. |
| node --test (11 arquivos da interface) | 78 de 78 passaram, 15 suítes, 0 falhas | Confere com o code-summary.md. |
| npm run build | código de saída 0 | Sem erros de tipo. |
| npm run lint | código de saída 0, sem avisos | Sem violações. |

### Summary

Conferi no código os pontos de foco e todos estão de acordo com o desenho. Em POST /transfers, a revalidação sem renovar, transfer() e a resposta ficam num bloco síncrono, sem await. O login chama o verificador uma vez nos três casos de falha, com corpo 401 idêntico, e o hash simulado nasce antes do listen. O cookie sb_session é único e lido de forma estrita. O log 500 só leva code, name e frames, e a chave de idempotência é por conta de origem. As rotas antigas por UUID não existem mais (a lista de rotas é conferida em teste e cai em 404). Restam só lacunas de verificação que o Build and Test já cobre, sem nada que bloqueie a aprovação.
