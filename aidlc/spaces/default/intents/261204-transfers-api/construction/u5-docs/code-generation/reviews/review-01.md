## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | README.md > Idempotência (parágrafo antes do passo A) | A frase "ou ajuste as contagens e os saldos se começar de uma aplicação recém-iniciada" é ambígua. Numa aplicação recém-iniciada, sem o roteiro, os saldos esperados (Ana 97500, Bruno 51500, Carla 1000) e a lista com duas transferências no passo D não se repetem. Quem fizer isso vai ver Ana 100000, Bruno 49000 e uma só transferência. O leitor não recebe os valores corretos para esse caso. | Trocar por uma instrução direta, por exemplo "rode depois do roteiro, na mesma aplicação". Se quiser manter o caso da aplicação nova, escreva os saldos e a contagem dele (Bruno 49000, Carla 1000 e uma transferência no passo D). | New |
| R-02 | Minor | README.md > Exemplos de curl > passo 4 (bloco "Guarde o id") | O passo 5 em Bash depende de `TRANSFER_ID="<id da resposta>"`, preenchido à mão. Se o leitor rodar o bloco sem trocar o texto, o passo 5 pede `/transfers/<id da resposta>` e recebe 400 `INVALID_ID`, sem aviso no README. Não há erro de sintaxe e o PowerShell tem a mesma limitação. | Acrescentar uma linha dizendo que o `<id da resposta>` precisa ser substituído pelo `id` real, e que o texto literal dá 400 `INVALID_ID`. | New |
| R-03 | Minor | README.md > Exemplos de curl > passo B de idempotência | O passo B manda "repetir exatamente o comando do passo A" e não tem blocos próprios em Bash e PowerShell. A regra de exemplos em dois shells fica atendida só por remissão. Aceitável, porque a repetição literal é o ponto do passo. | Nenhuma ação necessária. Opcional: repetir os dois blocos. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Comparação de `docs/openapi.yaml` com o bloco YAML de `contract-summary.md` (feita por mim, linha a linha, em memória) | Só diferem as linhas da frase acrescentada em `info.description`, mais a quebra final de linha | Confirma BR1.1. O arquivo é cópia fiel do contrato e a única mudança é a frase de BR1.4. `servers`, `paths`, `x-owner-unit`, esquemas e códigos de erro ficaram iguais. Não há `securitySchemes` nem `security`. |
| Conferência do README contra o código | PASS | `engines.node >=22`; scripts `dev`, `build` (tsc para `dist`), `start` (`node dist/server.js`), `lint` e `check:concurrency` existem. `parsePort` aceita inteiro de 1 a 65535 e o padrão é 3000. `server.ts` escuta em `127.0.0.1` e imprime `Servidor escutando em http://127.0.0.1:3000`. As contas de exemplo (nomes, UUIDs 01 a 03, `createdAt` 2026-01-01T00:00:00.000Z) batem com `seed-accounts.ts`. As mensagens "Saldo insuficiente na conta de origem." e "Esta Idempotency-Key já foi usada em outra transferência com dados diferentes." batem com `transfer-service.ts`. Os códigos de erro e os status da tabela batem com `domain-error.ts`, e `BALANCE_LIMIT_EXCEEDED` usa `Number.MAX_SAFE_INTEGER` (9007199254740991). Os formatos das linhas `Transferência concluída` e `Transferência recusada` batem com `logger.ts`. `check:concurrency` usa `PORT` ou 3000 em `127.0.0.1`. A página estática é servida em `/` por `express.static(public)`. |
| Comandos de teste da seção "Testes opcionais" | PASS | Os quatro comandos são idênticos aos dos `unit-test-instructions.md` de U1 a U4. Os arquivos `account-service`, `transfer-service`, `account-creation-service` e `history-service` existem em `src/services/`, e `tests/web/*.test.js` existe. Não executei os testes. |
| Execução ao vivo informada pelo orquestrador (PowerShell, passos 1 a 8, A a D e `%zz`) | Aceita como evidência | Os status, corpos e saldos coincidem com o README. A versão Bash não foi executada. Revisei a sintaxe e as aspas dela (veja o Resumo). |

### Summary

O README cobre BR1.4 a BR1.8 e AC8.1.1 a AC8.1.3, e `docs/openapi.yaml` é cópia fiel do contrato com só a frase de BR1.4. Cada comando, script, porta, host, versão do Node, comando de teste e linha de console confere com o código. Os exemplos em Bash têm aspas e uso de variável corretos: o JSON vai entre aspas simples em `-d`, `$TRANSFER_ID` fica sem aspas e só recebe um UUID, e o `jq` aparece só em comentário. Não há segredo, URL externa nem sugestão de dinheiro real, e o português está claro. Os três achados são Minor e não bloqueiam.
