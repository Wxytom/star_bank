**Reviewer:** aidlc-architecture-reviewer-agent

### Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T05:40:51Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | src/services/auth-service.ts > login, normalizePassword(password) | O login normaliza e verifica qualquer texto, sem limite de tamanho próprio. O único freio ao tamanho de uma senha enviada ao Argon2id é o limite de corpo do `jsonBody`, que não foi relido nesta revisão. | Confirmar que o limite do corpo JSON cobre o login e registrar isso no code-summary. Não bloqueia. | New |
| R-02 | Minor | public/app.js e tests/web/error-dialogs.test.js > caso 429 do login | O fluxo de 429 na interface (popup E27, foco no número da conta) foi conferido só pela leitura do código. Os testes da interface cobrem o texto da mensagem, mas não a escolha entre E27 e E24 em `app.js`, que não roda sem navegador. | Registrar a verificação manual da 429 na interface no code-summary. Não bloqueia. | New |
| R-03 | Minor | src/services/account-creation-service.ts > validação do nome | O tamanho do nome continua contado em unidades UTF-16 (`holderName.length`), enquanto a senha conta pontos de código. Já era assim antes desta mudança e a ordem das checagens (tamanho, depois caracteres de controle no texto original) está correta. | Nenhuma ação. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `node --import tsx --test ...` (comando do servidor de unit-test-instructions.md) | 163 passam, 0 falham | Servidor verde, incluindo login-throttle, auth-service e app. |
| `node --test tests/web/...` (comando da interface) | 108 passam, 0 falham | Interface verde, incluindo password-rules e holder-name-rules. |

### Summary

R-01 a R-03 são todos Minor e nenhum bloqueia. O código segue o desenho aprovado e os testes cobrem os casos críticos.

**Conferido contra o desenho (security-design ADR-001 e contract-summary):**
- `login()` chama `reserveLoginAttempt` antes de qualquer leitura de conta ou Argon2id. Uma recusa não chama o verificador, não cria sessão e não toca na sessão existente.
- `settleLoginAttempt` liquida cada ticket uma vez (`settled`) e só altera número ou global se o `windowId` ainda for o do ticket. A limpeza das entradas vencidas roda antes da inserção.
- Com a tabela cheia, `makeRoom` retira só entradas não travadas. Se todas estão travadas, o número novo conta apenas no global e nenhuma trava é removida.
- `Retry-After` usa o maior dos dois tempos restantes, com mínimo 1 (`toSeconds`).
- O 400 vem antes do 429, porque `validateFields` roda antes de `login`.
- A 429 sai pelo `errorHandler` só com `Retry-After`. `noStore` é a primeira peça da rota, e não há `Set-Cookie`.
- O login não aplica regra de composição e normaliza em NFC. O cadastro valida 12 a 64 pontos de código, um símbolo ASCII e recusa Cc, U+2028 e U+2029. O nome é conferido no texto original, antes do `trim`.
- U+2028 e U+2029 têm testes próprios na senha e no nome, no servidor e na interface.
- Os testes de login com senhas antigas, curtas e sem símbolo foram mantidos. Só os dados de cadastro mudaram.

**Testes dos casos críticos (conferidos nos arquivos, não só pelos títulos):**
- Reserva aberta que atravessa o fim da janela por número e da janela global.
- Ticket antigo com `"error"` atrasado, liquidação repetida e número sem entrada.
- 10 logins simultâneos errados: só 5 chamam `verify`.
- 21 logins válidos simultâneos: o 21º recebe 429.
- 429 sem `Set-Cookie`, com a sessão existente intacta.

**Resultado dos testes:** os dois comandos de unit-test-instructions.md passaram (servidor 163, interface 108).

**Documentação:** openapi.yaml está na versão 3.0.0 com a 429 e `Retry-After`. README.md e docs/exemplos-curl.md refletem a regra nova só no cadastro. Nada upstream foi relaxado.

Verdict: READY
