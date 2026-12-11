# Instruções dos testes unitários

## Ferramenta

- `node:test` e `node:assert/strict`, do próprio Node.js 22. Nenhuma ferramenta de testes nova.
- Backend em TypeScript, carregado com `tsx` (`--import tsx`), que já está nas dependências de desenvolvimento.
- Interface em módulos ES de `public/`, testados com `node --test` sem navegador.
- Sem testes de integração HTTP, sem cobertura mínima e sem CI (prática da equipe e memória do projeto).

## Comandos

Rodar da raiz do projeto, cada um como está escrito.

Backend:

```
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts src/services/password-hasher.test.ts src/services/session-service.test.ts src/services/auth-service.test.ts src/http/session-middleware.test.ts src/http/shared.test.ts src/app.test.ts
```

Interface:

```
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js tests/web/close-dialogs.test.js tests/web/markup-integration.test.js tests/web/password-rules.test.js
```

Antes de qualquer mudança (Step 2 do plano), a base é rodada com os comandos atuais, sem os arquivos novos:

```
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts
```

```
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js tests/web/close-dialogs.test.js tests/web/markup-integration.test.js
```

## Cobertura esperada

Não há meta de cobertura (prática da equipe). A estratégia Minimal pede um teste por requisito verificável e um teste de caminho feliz por componente. A lista de casos está nos Steps 4 a 10 do plano e em `security-design.md`, seção 6.

## Simulações

- **Relógio:** `session-service` expõe a troca de `now()`; cada teste troca e restaura no `afterEach`.
- **Gerador de sessão e sorteador de número:** trocados por funções fixas nos testes que conferem colisão e formato.
- **Verificador de senha:** os testes de login usam um verificador espião injetado em `auth-service` para contar as chamadas e saber qual hash foi usado. O teste de parâmetros de `password-hasher` usa o Argon2id real.
- **Console:** `console.warn` e `console.error` são capturados com `mock.method` de `node:test` e restaurados depois.
- **HTTP:** requisição e resposta são objetos simulados com só o que a peça lê (`headers.cookie`, `res.locals`, `setHeader`, `append`). Nenhum teste abre porta.

## Dados de teste

- Cada teste começa com `resetAccountStore()`, `resetTransferStore()` e `resetSessionStore()` e cria as próprias contas fictícias pelo serviço de cadastro (FR9.4).
- Senhas fictícias fixas de 14 caracteres alfanuméricos, por exemplo `Teste123Senha4`. Nenhuma senha real.
- `initPasswordHasher()` roda uma vez no `before` dos arquivos que fazem login.
