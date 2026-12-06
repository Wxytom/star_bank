## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05T14:59:08Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | src/http/shared.ts > função jsonBody (callback do parser, linha 118) | Um POST /transfers com `Content-Type: application/json` e corpo vazio devolve 400 `VALIDATION_ERROR` ("O campo fromAccountId é obrigatório."), não 400 `INVALID_JSON`. Reproduzi com o servidor real (Express 5.3.0): o parser deixa `req.body` como `{}`, então a checagem `req.body === undefined` nunca dispara. A tabela "Leitura do corpo" de security-design.md diz "Corpo vazio \| 400 INVALID_JSON (passo 1)". code-summary.md afirma que `jsonBody()` converte corpo vazio em `INVALID_JSON`, e isso é falso para este caso. Sem `Content-Type`, o caso passa pela checagem `req.is` e dá `INVALID_JSON` corretamente. | Detectar o corpo vazio de verdade, por exemplo pelo `Content-Length` ausente ou 0 / ausência de corpo antes de aceitar `{}`, e responder `INVALID_JSON`. Corrigir a frase de code-summary.md. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u1-transfer-core/code-generation/code-summary.md > descrição de `jsonBody()` | A afirmação "converte ... corpo vazio em INVALID_JSON" não bate com o comportamento medido acima. | Ajustar o texto depois de corrigir o código, ou antes, se a correção ficar para depois. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts` | PASS: 10 testes, 2 suites, 0 falhas | Os testes opcionais passam. Cobrem a ordem de FR2.9 (SAME_ACCOUNT antes de INSUFFICIENT_BALANCE), a recusa sem registrar a chave, o limite e o reenvio. |
| `npm run build` | PASS (`tsc`, saída 0, sem erros) | Tipos estritos fecham, inclusive o `port` atribuído antes de `process.exit(1)`. |
| `npm run lint` | PASS (`eslint .`, saída 0, sem avisos) | Sem violações de lint. |

### Verificações adversariais feitas (servidor real em 127.0.0.1:3917, encerrado ao fim)

- **Ordem de FR2.9:** `text/plain` → INVALID_JSON; JSON malformado → INVALID_JSON; corpo acima de 100 kB → INVALID_JSON; `[1]`, `null` e `5` → VALIDATION_ERROR; sem chave → IDEMPOTENCY_KEY_REQUIRED; campo extra com ID inválido → VALIDATION_ERROR (campo vem antes do ID); chave de 256 caracteres → VALIDATION_ERROR; ID inválido no corpo → INVALID_ID só no passo 5.
- **Idempotência:** o primeiro envio (IDs em maiúsculas) dá 201. O reenvio com a mesma chave e IDs em outra caixa dá 201 com o mesmo corpo e id. Valor diferente dá 409. Em `transfer-service.ts`, as linhas 36 a 135 formam uma função síncrona, sem `await` entre a consulta da chave (linha 41) e as gravações (linhas 122 a 132). Recusas lançam antes de qualquer gravação, então não registram a chave.
- **Limite com BigInt:** `BigInt(to.balanceCents) + BigInt(amount) > MAX_BALANCE` (linha 102). `1.5` → INVALID_AMOUNT; saldo insuficiente → 422.
- **Rotas e erros:** `/` e `/xyz` dão 404 NOT_FOUND; `POST /accounts` dá 404 (U2 ainda não registrou a rota); `/.gitkeep` dá 404 (dotfile ignorado); caminho com percent-encoding malformado dá 404; `/transfers/` com barra final funciona. Todos os erros saem como `{ error, code }` com os status de HTTP_STATUS_BY_CODE.
- **CORS:** nenhuma resposta traz `Access-Control-Allow-Origin`.
- **Servidor:** escuta só em `127.0.0.1` (server.ts, linha 4). `PORT=abc` e `PORT=0` encerram com código 1 e a mensagem de PORT inválida.
- **Registro:** `logger.ts` usa lista fechada de campos (`id`, `fromAccountId`, `toAccountId`, `amountCents`, mais `code` nas recusas) e corta textos em 100 caracteres. Não há `Idempotency-Key` nem corpo bruto nas linhas de log. A recusa é registrada uma vez, no tratamento central de erros de `app.ts`. Não consegui ler a saída de log do servidor no teste de execução; essa parte foi verificada pelo código.
- **Manifesto:** os 26 caminhos de source-manifest.json são todos de U1 ou do esqueleto compartilhado (config, `.vscode`, `public/.gitkeep`, `scripts/concurrency-check.ts`). Não achei reivindicação alheia a U1.

### Summary

A implementação segue o contrato em quase tudo que tentei quebrar: ordem de FR2.9, atomicidade síncrona, idempotência com IDs em minúsculas, limite com BigInt, mapeamento de erros e escuta só em 127.0.0.1. O único desvio comprovado é o corpo vazio com `Content-Type: application/json`, que responde `VALIDATION_ERROR` em vez de `INVALID_JSON`. É um Major isolado (zero Critical, no máximo 2 Major), por isso o veredito é READY, mas a correção é pequena e vale ser feita antes de U2 reutilizar `jsonBody()` em `POST /accounts`.
