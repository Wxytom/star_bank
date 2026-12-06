## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/nfr-design/security-design.md > Exemplos em dois shells | O desenho não diz que o exemplo em PowerShell precisa do cabeçalho `-H "Content-Type: application/json"`. Sem ele, `curl.exe -d` envia `application/x-www-form-urlencoded`, e a API pode recusar o corpo. O desenho também não cita `--data-binary`; com `-d '@-'` o curl remove quebras de linha, o que é inofensivo só enquanto o JSON estiver em uma linha. | Registrar que todo exemplo com corpo leva o cabeçalho de Content-Type e que o JSON fica em uma linha. Pode-se preferir `--data-binary '@-'`. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/nfr-design/security-design.md > Exemplos em dois shells (frase sobre `jq`) | O desenho diz que o Bash guarda o id "sem exigir `jq`", copiando a saída. O desenho funcional (rules.md) diz "com jq ou copiando da resposta". As duas coisas são compatíveis, mas o desenho de NFR estreita o que foi aprovado sem avisar. | Alinhar a frase: copiar a resposta é o caminho obrigatório, e `jq` é opcional. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/nfr-design/security-design.md > Decisões > NFR4.12 | "`GET /transfers` com uma transferência só dessa chave" só vale se o roteiro rodar com a aplicação recém-iniciada e sem outra transferência antes. O desenho não registra essa pré-condição. | Dizer que a listagem tem uma única transferência apenas quando a aplicação foi reiniciada antes da seção, ou trocar a conferência por "o id é o mesmo nos dois POSTs". | New |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u5-docs/nfr-design/security-design.md > Exemplos em dois shells (aspas) | A frase "o 5.1 remove e o 7.3 ou mais novo mantém" é correta, mas incompleta: o PowerShell 7.0 a 7.2 tem o mesmo defeito do 5.1. O texto seguinte ("funciona igual no 5.1 e no 7") cobre isso. | Citar que 7.0 a 7.2 se comportam como o 5.1, para o README não prometer o contrário. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability sensor | Rodou (informado) | Os dez IDs NFRx.y estão em `upstream_ids` e em `coverage`, todos com alvo. |
| Conferência manual do código | OK | `package.json` tem `check:concurrency`. `server.ts` escuta em `127.0.0.1`. `logger.ts` emite `Transferência concluída {json}` com `console.log` e `Transferência recusada {json}` com `console.warn`. O contrato tem `servers: http://127.0.0.1:{port}`, `IDEMPOTENCY_KEY_CONFLICT` 409 e `Idempotency-Key`. |

### Summary

O envio do JSON por entrada padrão com `curl.exe -d '@-'` é correto e portável no PowerShell 5.1 e no 7. O 5.1 codifica a entrada em ASCII por padrão, então restringir os JSON a ASCII está certo. A explicação das aspas também está certa: o 5.1 e o 7.0 a 7.2 removem as aspas internas, e o 7.3 ou mais novo as passa. Os dez NFRx.y têm desenho concreto, as afirmações sobre o código são verdadeiras e não há contradição com o desenho funcional nem com o contrato. Restam só quatro pontos Minor, que não impedem a implementação.
