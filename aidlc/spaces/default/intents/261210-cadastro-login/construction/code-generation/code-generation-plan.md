# Plano de código: cadastro, login e sessão no Star Bank

## Summary

- Builds: cadastro com senha Argon2id, login, sessão por cookie no servidor, transferência por número com revisão, interface de login e cadastro, documentação
- Touches: src/ (serviços, rotas, controladores, http, modelos, server.ts), public/ (index.html, app.js e módulos), tests/web/, scripts/concurrency-check.ts, docs/openapi.yaml, README.md, package.json
- Tests: cerca de 45 testes unitários novos ou ajustados com node:test (backend e interface), mais o roteiro de curl e as verificações no navegador do Build and Test

Fontes: `inception/requirements-analysis/requirements.md` (FR1 a FR9, NFR1 a NFR7), `inception/contract-design/contract-summary.md` (D1 a D8 e o bloco OpenAPI) e `construction/nfr-design/` (sobretudo `security-design.md`, seções 1 a 6). Nada aqui muda essas decisões.

Prática de testes (contrato de testes da equipe): test-after, só testes unitários das regras centrais com `node:test`, sem testes de integração HTTP, sem cobertura mínima e sem CI. As verificações por HTTP de FR9.6 ficam no roteiro de curl do Build and Test.

## Alterações de API

Versão do OpenAPI: de 1.x para 2.0.0 (quebra de compatibilidade intencional).

| Rota | Mudança | Sessão |
|---|---|---|
| `POST /accounts` | corpo novo `{ holderName, initialBalanceCents, password, passwordConfirmation }`; resposta `AccountView`; não abre sessão | não |
| `POST /session` | nova: login | não |
| `DELETE /session` | nova: sair | sim |
| `GET /me` | nova: conta da sessão | sim |
| `GET /me/transfers` | nova: extrato da conta da sessão | sim |
| `GET /me/transfers/{transferId}` | nova: transferência de que a conta faz parte | sim |
| `POST /me/close` | nova: encerra a conta da sessão, sem corpo | sim |
| `GET /destination-accounts/{accountNumber}` | nova: titular de um destino ativo | sim |
| `POST /transfers` | corpo novo `{ toAccountNumber, amountCents }`; origem só da sessão; chave por conta de origem | sim |
| `GET /accounts`, `GET /accounts/{id}`, `GET /accounts/{id}/transfers`, `POST /accounts/{id}/close`, `GET /transfers`, `GET /transfers/{id}` | removidas: passam a dar 404 `NOT_FOUND` | — |

- Cookie `sb_session` (D2). `Cache-Control: no-store` em toda resposta do login e das rotas autenticadas (D2, `security-design.md` seção 5).
- Códigos novos: `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `INVALID_PASSWORD`, `PASSWORD_MISMATCH`, `INVALID_ACCOUNT_NUMBER`, `DESTINATION_UNAVAILABLE`. `ACCOUNT_NOT_FOUND` deixa de ser usado e sai do tipo `ErrorCode`.

## Dependências novas

| Pacote | Onde | Por quê |
|---|---|---|
| `argon2` (node-argon2), versão estável mais recente no momento da instalação, gravada no `package-lock.json` | `dependencies` | Argon2id (FR5.1, NFR1, ADR-001 de `security-design.md`) |

Nenhuma outra dependência. O cookie é lido por um analisador próprio. Se `npm install argon2` falhar nesta máquina, eu paro e pergunto antes de trocar por `hash-wasm`.

## Arquivos afetados

| Arquivo | Ação |
|---|---|
| `package.json`, `package-lock.json` | alterado: `argon2` em `dependencies` |
| `src/models/seed-accounts.ts` | removido (FR1.1) |
| `src/models/account.ts` | alterado: `accountNumber`, `agency`, `openedOn` |
| `src/models/idempotency-record.ts` | alterado: chave por conta de origem, destino por número |
| `src/errors/domain-error.ts` | alterado: códigos novos e tabela de status |
| `src/services/password-hasher.ts` | novo |
| `src/services/session-service.ts` | novo |
| `src/services/auth-service.ts` | novo: login (D3, D2) |
| `src/services/account-service.ts` | alterado: sem contas de exemplo, número sorteado, índice por número, mapa de hashes separado, `toAccountView` |
| `src/services/account-creation-service.ts` | alterado: assíncrono, senha, ordem de D8 |
| `src/services/account-closing-service.ts` | alterado: só a conta da sessão; log só com `code` |
| `src/services/transfer-service.ts` | alterado: destino por número, ordem de D5, chave por origem, `TransferView` |
| `src/services/history-service.ts` | alterado: extrato e detalhe só da conta da sessão |
| `src/services/logger.ts` | alterado: linhas de `observability-design.md` |
| `src/http/shared.ts` | alterado: log de erro 500 sem mensagem nem pilha bruta (`security-design.md` seção 4) |
| `src/http/session-middleware.ts` | novo: `noStore`, `requireSession`, leitura e escrita do cookie |
| `src/controllers/session-controller.ts` | novo: login e sair |
| `src/controllers/me-controller.ts` | novo: conta, extrato, detalhe, encerramento, busca de destino |
| `src/controllers/account-controller.ts`, `history-controller.ts`, `account-closing-controller.ts` | removidos: substituídos por `me-controller.ts` |
| `src/controllers/account-creation-controller.ts`, `transfer-controller.ts` | alterados |
| `src/routes/core-routes.ts`, `account-routes.ts`, `history-routes.ts` | alterados: rotas novas, rotas antigas removidas |
| `src/routes/session-routes.ts` | novo |
| `src/app.ts` | alterado: registro das rotas, cookie apagado em `UNAUTHENTICATED`, log de recusa de transferência |
| `src/server.ts` | alterado: espera `initPasswordHasher()` antes de `listen` |
| `src/services/*.test.ts` (5 atuais) | alterados: criam os próprios dados (FR9.4) |
| `src/services/password-hasher.test.ts`, `session-service.test.ts`, `auth-service.test.ts`, `src/http/session-middleware.test.ts`, `src/http/shared.test.ts`, `src/app.test.ts` | novos |
| `public/index.html` | alterado: telas de login e cadastro; saem `screen-start` e `screen-accounts`; transferência por número com revisão |
| `public/app.js` | alterado: fluxo por sessão, 401 leva ao login, sem seletor de conta |
| `public/api-client.js` | alterado: sinaliza 401 `UNAUTHENTICATED` |
| `public/error-dialogs.js` | alterado: mensagens novas (FR9.5) |
| `public/transfer-accounts.js` | alterado: validação do número de destino de 8 dígitos no lugar do filtro de contas |
| `public/password-rules.js` | novo: regra da senha e da confirmação na interface |
| `public/account-labels.js`, `public/account-status.js` | alterados se citarem UUID ou seletor de conta |
| `public/styles.css` | alterado só se as telas novas precisarem de ajuste, com os estilos atuais |
| `tests/web/*.test.js` | alterados: textos e marcação novos; novo `password-rules.test.js` |
| `scripts/concurrency-check.ts` | alterado: cria contas, entra e transfere com sessões (FR9.3) |
| `docs/openapi.yaml` | alterado: versão 2.0.0, `NoStore` em todas as respostas do login e das rotas autenticadas |
| `README.md` | alterado (arquivo da pessoa, pedido em FR9.2): aplicação vazia, cadastro e login, regra da senha, rotas, tabela de erros, sem contas de exemplo |

## Passos

### Step 1: Estrutura e dependência
- [x] Instalar `argon2` com `npm install argon2` e conferir que o binário carrega no Node.js 22 (FR5.1, NFR1).
- [x] Remover `src/models/seed-accounts.ts` e todas as importações dele (FR1.1).

### Step 2: Executor de testes
- [x] Conferir que o comando de `unit-test-instructions.md` roda os testes atuais antes de qualquer mudança e registrar o resultado de base (27 de backend e 60 de interface).

### Step 3: Modelos e erros (implementação)
- [x] `Account`: acrescentar `accountNumber` (texto de 8 dígitos, FR2.5, A1), `agency` (`"000-1"`, FR2.6) e `openedOn` (`AAAA-MM-DD` no fuso do servidor, A2). O `id` UUID continua interno (A12).
- [x] `IdempotencyRecord`: guardar `fromAccountId`, `toAccountNumber`, `amountCents` e `transferId`; a chave do mapa passa a ser o par (conta de origem, chave) (A8, FR6.6).
- [x] `ErrorCode` e `HTTP_STATUS_BY_CODE`: os seis códigos de D7; `ACCOUNT_NOT_FOUND` sai.

### Step 4: Hash de senha (implementação e testes)
- [x] `password-hasher.ts`: `PASSWORD_HASH_OPTIONS` (Argon2id, m=19456, t=2, p=1), `initPasswordHasher()`, `hashPassword()`, `verifyPassword()`, `verifyAgainstDummy()`; o hash simulado só existe depois de `initPasswordHasher()` (`security-design.md` seção 1).
- [x] `password-hasher.test.ts`: prefixo `$argon2id$v=19$m=19456,t=2,p=1$`, salt de 16 bytes, um hash abaixo de 1 s (NFR1); senha certa e errada; login sem inicialização dá erro interno sem gerar hash.

### Step 5: Contas e cadastro (implementação e testes)
- [x] `account-service.ts`: começa vazio (FR1.1, FR1.2); índice número para id; mapa de hashes separado com só duas funções de acesso; sorteio do número com `crypto.randomInt` e sorteador injetável, novo sorteio em colisão, desiste depois de 1000 tentativas com 500 (FR2.5, `scalability-design.md`); `toAccountView` sem UUID, senha ou hash (D6).
- [x] `account-creation-service.ts`: `async createAccount` na ordem de D8 (nome, saldo, formato da senha `^[A-Za-z0-9]{14}$`, confirmação), depois o `await` do hash, depois o sorteio e a gravação num bloco síncrono (FR2.2 a FR2.6, `reliability-design.md`).
- [x] Ajustar `account-service.test.ts` e `account-creation-service.test.ts` para criar os próprios dados; casos novos: sorteador que repete um número, senha com 13 e 15 caracteres e com símbolo, confirmação diferente, resposta sem senha nem hash (FR2.4, FR2.5, FR2.7, FR5.2, FR9.4).

### Step 6: Sessões (implementação e testes)
- [x] `session-service.ts`: `sessions` e `sessionByAccount`; `createSession`, `validateAndTouch`, `revalidate` (sem renovar), `deleteSession`, `purgeExpired`; identificador `randomBytes(32)` em base64url; relógio e gerador injetáveis; `resetSessionStore()` (FR4.1, FR4.4, FR4.6, NFR2, `security-design.md` seção 2).
- [x] `session-service.test.ts`: 14 min 59 s vale e 15 min não; uso a cada 10 min para nas 8 h; sessão vencida apagada; `revalidate` não muda `lastUsedAt`; identificador com 43 caracteres base64url; sessão única por conta.

### Step 7: Login (implementação e testes)
- [x] `auth-service.ts`: `login(accountNumber, password, cookieSessionId)` com os três casos de D3, uma única função de resposta 401 `INVALID_CREDENTIALS`, e depois do `verify` o bloco síncrono de D2 (apaga a sessão válida do cookie, apaga a sessão anterior da conta, cria a nova). Conta encerrada entra (FR3.4).
- [x] `auth-service.test.ts`: com verificador espião, os três casos chamam `verify` uma vez (simulado, simulado, real) e devolvem o mesmo status e corpo (FR3.3, NFR4); o primeiro e o segundo login inválidos fazem o mesmo trabalho; os três testes de D2 (cookie de A e login em B; dois logins em B; login errado de B mantém A).

### Step 8: Transferência, extrato e encerramento (implementação e testes)
- [x] `transfer-service.ts`: `transfer({ fromAccountId, toAccountNumber, amountCents, idempotencyKey })` síncrona, na ordem de D5 (chave por origem, origem encerrada, formato do número, destino indisponível com mensagem única, mesmo destino, valor, saldo, limite) e débito e crédito sem `await` (FR6.1, FR6.5, FR6.6, memória do projeto); `findDestination` para D4; `TransferView` com `counterparty` (D6).
- [x] `history-service.ts`: extrato e detalhe só da conta da sessão; transferência de outras contas dá o mesmo 404 da inexistente (FR7.2, FR7.4).
- [x] `account-closing-service.ts`: encerra a conta da sessão; a sessão continua (A9); log só com `code` (FR7.3, NFR5).
- [x] `logger.ts`: transferência concluída com `id` e `amountCents`; recusa com `code` e `amountCents` ou `null`; cadastro e login recusados só com `code` (`observability-design.md`).
- [x] Ajustar `transfer-service.test.ts`, `history-service.test.ts` e `account-closing-service.test.ts` com dados próprios; casos novos: destino inexistente e encerrado com corpo idêntico (FR6.3); chave de outra conta é chave nova (A8); reenvio com mesma chave e dados devolve a original sem mudar saldo, dados diferentes dão 409 (FR6.6); conta encerrada não transfere nem encerra de novo (FR7.3); a linha de `console.warn` da recusa tem só `code` e `amountCents` (D5).

### Step 9: Camada HTTP (implementação e testes)
- [x] `session-middleware.ts`: `noStore`; `requireSession` (cookie com no máximo um `sb_session`, 43 caracteres base64url, `validateAndTouch`, guarda `accountId` e `sessionId` em `res.locals`); escrita e apagamento do cookie (D2, `security-design.md` seções 2 e 3).
- [x] `shared.ts`: `toHttpError` grava só `{ code, name, frames }` em `console.error`, sem mensagem, `cause`, corpo, cabeçalhos ou URL (`security-design.md` seção 4).
- [x] Controladores e rotas na ordem de peças de `security-design.md` seção 3; `POST /transfers` revalida a sessão sem renovar logo antes de `transfer()`, no mesmo bloco síncrono; rotas antigas removidas (FR4.2, FR4.5, FR6.1, FR7.4, NFR3, NFR7).
- [x] `app.ts`: cookie apagado em toda resposta `UNAUTHENTICATED`; recusa de `POST /transfers` com `logTransferRefused(code, amountCents)`.
- [x] `server.ts`: `await initPasswordHasher()` antes de `listen`; falha encerra o processo com código diferente de zero (`security-design.md` seção 1).
- [x] `session-middleware.test.ts`, com requisição e resposta simuladas, sem HTTP: sem cookie; `sb_session=<válido>; sb_session=<válido>` dá 401; `sb_session=xyz; sb_session=<válido>` dá 401; valor com 42 caracteres e com `+` dá 401; 401 apaga o cookie; `noStore` grava o cabeçalho; uso aceito renova.
- [x] `shared.test.ts`: `toHttpError(new Error("senha Abc123Def456Gh hash $argon2id$..."))` não deixa a senha, o hash nem a mensagem em `console.error` e devolve a 500 genérica.
- [x] `app.test.ts`, lendo a pilha de rotas de `createApp()` sem abrir porta: `noStore` é a primeira peça do login e de cada rota autenticada, `requireSession` a segunda nas autenticadas e antes de `jsonBody` em `POST /transfers`; as rotas antigas não existem. Um teste do handler de `POST /transfers` com `res.locals` simulado e sessão apagada antes da chamada dá 401 sem mudar saldos.

### Step 10: Interface (implementação e testes)
- [x] `index.html`: tela de login inicial (número, senha com botão mostrar e ocultar com `aria-pressed`, "Entrar", agência `000-1`, link "Não tem conta? Criar conta"); tela de cadastro (nome, saldo em reais, senha e confirmação, agência e data como informação); saem `screen-start` e `screen-accounts` e a opção de criar conta do menu (A10); transferência com número de destino, agência fixa, revisão com origem, titular, agência, número e valor; "Sair" no lugar de "Encerrar sessão"; `autocomplete` certo; `data-testid` nos elementos novos (FR3.1, FR2.1, FR2.7, FR6.2, FR6.4, FR8.1, FR8.3).
- [x] `app.js`, `api-client.js`, `transfer-accounts.js`, `password-rules.js`, `error-dialogs.js`, `account-labels.js`, `account-status.js`: fluxo por sessão sem guardar senha ou sessão; 401 `UNAUTHENTICATED` leva ao login com "Sua sessão terminou. Entre de novo."; campos de senha limpos depois do envio; número e agência mostrados depois do cadastro; busca do titular antes da revisão; reenvio com a mesma chave em falha de comunicação; popups e foco de FR6.7 e FR8.4; mensagens de D7 (FR4.1 a FR4.3, FR6.3, FR6.6, FR6.7, FR8.4, FR9.5).
- [x] Visual mantido: Bootstrap 5.3.9 e ícones locais, anel âmbar, alvos de 48 px, sem rolagem de 320 a 1280 px (FR8.2, NFR6).
- [x] Testes de interface: `password-rules.test.js` novo (14 alfanuméricos, confirmação); ajustar `error-dialogs.test.js` (textos novos, FR9.5), `transfer-accounts.test.js` (número de 8 dígitos), `markup-integration.test.js` (telas novas, botão de senha, `autocomplete`, sem seletor de conta) e os demais que citarem contas de exemplo.

### Step 11: Roteiro de concorrência
- [x] `scripts/concurrency-check.ts`: cria contas fictícias por `POST /accounts`, entra com `POST /session`, dispara as 100 transferências com os cookies e confere pela `GET /me` de cada conta que a soma não muda, que não há saldo negativo e que o número de transferências novas é igual ao de respostas 201 (FR9.3).

### Step 12: Documentação e rastreabilidade
- [x] `docs/openapi.yaml`: bloco de `contract-summary.md` como base, versão 2.0.0, com `Cache-Control: { $ref: "#/components/headers/NoStore" }` em todas as respostas (200, 201, 204, 400, 401, 404, 409 e 422, conforme a operação) de `POST /session`, `DELETE /session`, `GET /me`, `GET /me/transfers`, `GET /me/transfers/{transferId}`, `POST /me/close`, `GET /destination-accounts/{accountNumber}` e `POST /transfers` (D2, ajuste herdado do Contract Design) (FR9.1).
- [x] `README.md`: aplicação vazia, criar conta e entrar, tudo se perde ao reiniciar, regra da senha, rotas novas, tabela de erros, aviso de HTTPS e `Secure` fora da máquina local (A4); saem as contas de exemplo (FR9.2, FR9.5).
- [x] Revisão do catálogo de mensagens (`public/error-dialogs.js`, `src/errors/domain-error.ts`, README e OpenAPI) contra D7 (FR9.5).
- [x] Rodar os testes de `unit-test-instructions.md`, `npm run build` e `npm run lint`.

## Verificações para o Build and Test (FR9.6)

Passos manuais com curl e no navegador, sem CI:
- `Cache-Control: no-store` numa resposta de sucesso e numa de erro de cada rota autenticada e do login, inclusive a 401 sem cookie e a 401 do login;
- cada rota antiga dá 404; cada rota nova sem cookie, com cookie inválido, com cookie expirado e com sessão de outra conta dá 401 ou não devolve dados alheios (NFR3);
- `Set-Cookie` com `HttpOnly`, `SameSite=Strict` e `Path=/`; o cookie reaproveitado depois de "Sair" dá 401 (FR4.3, NFR2);
- rotas com corpo sem `Content-Type`, com `text/plain` e com `application/x-www-form-urlencoded` dão 400 `INVALID_JSON`, e `POST /transfers` com sessão válida (NFR7);
- login com os três casos de falha com corpo idêntico (FR3.3);
- servidor reiniciado: o login da conta criada antes falha (FR1.2);
- no navegador (Edge headless): login, cadastro, transferência com revisão, cancelamento e confirmação, extrato, encerramento e modo somente leitura, sessão terminada, foco e visual (FR8, NFR6);
- `npm run check:concurrency` (FR9.3);
- revisão das linhas de log contra `observability-design.md` (NFR5).

## Rastreabilidade dos passos

| Requisito | Passo |
|---|---|
| FR1.1, FR1.2 | 1, 5 |
| FR2.1 a FR2.8 | 5, 10 |
| FR3.1 a FR3.4 | 7, 10 |
| FR4.1 a FR4.6 | 6, 7, 9, 10 |
| FR5.1, FR5.2 | 1, 4, 5, 8 |
| FR6.1 a FR6.7 | 8, 9, 10 |
| FR7.1 a FR7.4 | 8, 9, 10 |
| FR8.1 a FR8.4 | 10 |
| FR9.1 a FR9.6 | 5, 8, 10, 11, 12 |
| NFR1, NFR2, NFR4 | 4, 6, 7 |
| NFR3, NFR7 | 9 |
| NFR5 | 8, 9 |
| NFR6 | 10 e Build and Test |

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.",
  "scope": "bugfix",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: o desenvolvedor escolheu test-after \"pela simplicidade\" na entrevista (Q1, opção A). Não há código nem testes anteriores no repositório que indiquem outra metodologia.\n- **Ordering**: Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.\n- Testes são unitários, simples e opcionais, e servem de exemplo das regras de negócio. Testes de integração HTTP ficam fora do escopo inicial.\n- Não há cobertura mínima. Testes e cobertura são desejáveis, mas não condicionam a conclusão da entrega.\n- Não há CI nem GitHub Actions. Rodar testes localmente é opcional.\n- Nenhuma ferramenta de testes é obrigatória. Jest é apenas uma sugestão, a ser decidida na etapa de arquitetura ou em Construction.\n- Os arquivos de teste, quando existirem, ficam ao lado do código (por exemplo, `transfer-service.test.ts`).\n- Os dados de teste são fixtures fixas, em JSON simples e determinístico.\n- A validação principal é manual, com Postman ou curl."
    },
    {
      "layer": "project",
      "text": "- ALWAYS seguir nos planos de código a prática de testes aprovada: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI (learned 2026-12-05)"
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Include a targeted regression for the bug or vulnerability.",
      "Keep the existing test suite green."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:ca16012e5f7f94605f64ab0b68db5218871bec3b468dfd08299431a046c547eb",
  "contract_sha256": "sha256:3f3d8e6a8a171975f2ef6395251ad18656e2be8c77407e4a2bb3b9fe24dea44b"
}
```
