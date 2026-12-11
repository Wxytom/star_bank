# Resumo do Build and Test

## Situação geral

- **Build:** `npm run build` e `npm run lint` sem erros.
- **Testes unitários:** 92 de 92 no backend e 78 de 78 na interface.
- **Verificações:**
  - por HTTP: 80 de 80;
  - no navegador real (Edge headless, motor Chromium): 51 de 51;
  - roteiro de concorrência, reinício e falha de inicialização: passaram.
- **Estratégia de testes:** Minimal, sem arquivos extras de instruções de integração, desempenho ou segurança. A lista de verificações de FR9.6 rodou nesta etapa.

## Tipos de teste

| Tipo | Onde | Rodou |
|---|---|---|
| Unitário (`node:test`) | `src/**/*.test.ts` e `tests/web/*.test.js` | sim |
| Verificação manual por HTTP | roteiro temporário em Node, apagado | sim |
| Navegador | Edge headless pelo protocolo de depuração, roteiro apagado | sim |
| Concorrência | `npm run check:concurrency` | sim |

## Cobertura esperada

Não há meta de cobertura (prática da equipe e memória do projeto). Não há Units, só a aplicação inteira.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| T-HASH-PARAMS | `nfr-design/security-design.md` seção 1 (NFR1) | Argon2id m=19456, t=2, p=1, salt 16 bytes | prefixo `$argon2id$v=19$m=19456,t=2,p=1$`, salt de 16 bytes | `password-hasher.test.ts`, em `test-results.md` | build-and-test | Met |
| T-HASH-TIME | `nfr-design/performance-design.md` (NFR1) | um hash abaixo de 1 s | abaixo de 1 s (teste passou; hash em cerca de 31 ms) | `password-hasher.test.ts` | build-and-test | Met |
| T-DUMMY-STARTUP | `security-design.md` seção 1 | hash simulado antes de `listen`; falha encerra com código diferente de 0 | código 1, sem escutar, log sem segredos | falha forçada, em `test-results.md` | build-and-test | Met |
| T-LOGIN-UNIFORM | `security-design.md` seção 1, D3 (NFR4) | três falhas com 1 verificação e corpo idêntico | idêntico por HTTP; 1 verificação cada nos testes | `auth-service.test.ts` e verificação por HTTP | build-and-test | Met |
| T-SESSION-ID | `security-design.md` seção 2 (NFR2) | 256 bits, base64url de 43 caracteres | 43 caracteres | `session-service.test.ts` e verificação por HTTP | build-and-test | Met |
| T-SESSION-EXPIRY | `security-design.md` seção 2 (FR4.4) | 15 min sem uso, 8 h no total | 14 min 59 s vale e 15 min não; para nas 8 h | `session-service.test.ts` (relógio simulado) | build-and-test | Met |
| T-SESSION-SINGLE | `security-design.md` seção 2 (FR4.6) | uma sessão por conta | novo login invalida a anterior | `auth-service.test.ts` e verificação por HTTP | build-and-test | Met |
| T-COOKIE-RULE | `security-design.md` seção 2 | no máximo um `sb_session`, 43 caracteres base64url | duplicado e inválido dão 401 | `session-middleware.test.ts` e 21 casos por HTTP | build-and-test | Met |
| T-COOKIE-FLAGS | D2, NFR2 | `HttpOnly`, `SameSite=Strict`, `Path=/`, sem `Secure` | conferido no `Set-Cookie` | verificação por HTTP | build-and-test | Met |
| T-REVALIDATE | `security-design.md` seção 3 | revalidação sem renovar, sem `await` antes de `transfer()` | 401 sem mudar saldo; `lastUsedAt` inalterado | `app.test.ts` e `session-service.test.ts` | build-and-test | Met |
| T-NOSTORE | D2, `security-design.md` seção 5 | `no-store` no login e em toda resposta autenticada, no código e no OpenAPI | conferido em sucesso e erro de todas as rotas, e em todas as respostas do OpenAPI | verificação por HTTP e conferência do OpenAPI | build-and-test | Met |
| T-500-LOG | `security-design.md` seção 4 | só `code`, `name` e `frames` | sem senha, hash nem mensagem | `shared.test.ts` e falha forçada | build-and-test | Met |
| T-LOG-POINTS | `nfr-design/observability-design.md` | linhas de campos fechados | conferido nas linhas do servidor | `test-results.md`, linhas de log | build-and-test | Met |
| T-NUMBER-DRAW | `nfr-design/scalability-design.md` | novo sorteio em colisão; desiste depois de 1000 | os dois casos | `account-service.test.ts` | build-and-test | Met |
| T-NFR7 | NFR7, D1 | 400 `INVALID_JSON` nas rotas com corpo | 9 casos | verificação por HTTP | build-and-test | Met |
| T-AUTHZ | NFR3 | 401 sem sessão; nada de outra conta | 21 casos de 401; isolamento de extrato e de detalhe | verificação por HTTP | build-and-test | Met |
| T-CONCURRENCY | FR9.3 | soma igual, sem saldo negativo, 201 igual a transferências novas | 300000 igual a 300000, 100 de 100 | `npm run check:concurrency` | build-and-test | Met |
| T-RESTART | FR1.2 | reinício apaga os dados | login da conta antiga dá 401 | verificação depois do reinício | build-and-test | Met |
| T-UI-LAYOUT | NFR6, FR8.2 | sem rolagem de 320 a 1280 px, alvos de 48 px, foco âmbar, movimento reduzido, contraste AA | conferido no Edge; contraste da regra nova cerca de 8,6:1 | navegador, em `test-results.md` | build-and-test | Met |
| T-UI-FLOWS | FR8.1 a FR8.4, FR6.4, FR6.7 | login, cadastro, transferência com revisão, erros com foco, sessão terminada, encerramento | 51 de 51 no Edge | navegador, em `test-results.md` | build-and-test | Met |
| T-OPENAPI | FR9.1, R-02 da Geração de Código | OpenAPI 2.0.0 legível e coerente | YAML legível, $ref resolvidas, rotas e `no-store` conferidos; validação contra o esquema oficial não rodou | conferência do OpenAPI | build-and-test | Met |
| T-CI | `code-generation-plan.md`, contrato de testes | testes no CI antes do merge | — | o plano não roda CI Pipeline | — | N/A |

O alvo T-OPENAPI está `Met` para o que FR9.1 pede, ou seja, um documento legível que descreve as rotas, o cookie, os códigos e as respostas 401. A validação completa contra o esquema oficial do OpenAPI 3.1 não rodou, porque exige instalar um validador que o plano não previa.

## Prontidão

- **Build:** pronto.
- **Testes:** prontos, com tudo passando.
- **Uso local:** pronto. Não há deploy nesta prática.

## Pendências e limites

- A validação completa do `docs/openapi.yaml` contra o esquema oficial do OpenAPI 3.1 precisa de um validador. Pode ser feita no Swagger Editor online ou instalando, por exemplo, `@redocly/cli`.
- FR9.6 e NFR6 são verificações. A ferramenta de rastreabilidade os conta como não cobertos porque não têm arquivo de código (`cross-unit-traceability.md`).
- A sessão expirada foi verificada só com relógio simulado.
- A verificação rodou no Node.js v26.14.0. O projeto pede Node.js 22 ou mais novo.
- Não há limite de tentativas de login (RA2), e a descoberta de contas ativas por tentativa continua possível (RA1). Os dois são riscos aceitos.
