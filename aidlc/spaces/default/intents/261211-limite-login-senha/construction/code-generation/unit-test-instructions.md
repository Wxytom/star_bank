# Instruções dos testes unitários

## Ferramenta

- `node:test` e `node:assert/strict`, do próprio Node.js 22. Nenhuma ferramenta de testes nova e nenhuma configuração nova.
- Servidor em TypeScript, carregado com `tsx` (`--import tsx`), que já está nas dependências de desenvolvimento.
- Interface em módulos ES de `public/`, testados com `node --test` sem navegador.
- Sem testes de integração HTTP novos (os testes de rota continuam em `src/app.test.ts`, com objetos simulados e sem abrir porta), sem cobertura mínima e sem CI (prática da equipe e memória do projeto).

## Comandos

Rodar da raiz do projeto, cada um como está escrito.

Base, antes de qualquer mudança (Step 2 do plano), com os arquivos atuais:

```
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts src/services/password-hasher.test.ts src/services/session-service.test.ts src/services/auth-service.test.ts src/http/session-middleware.test.ts src/http/shared.test.ts src/app.test.ts
```

```
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js tests/web/close-dialogs.test.js tests/web/markup-integration.test.js tests/web/password-rules.test.js
```

Servidor, depois das mudanças (Steps 4 a 12):

```
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts src/services/password-hasher.test.ts src/services/session-service.test.ts src/services/auth-service.test.ts src/services/password-policy.test.ts src/services/holder-name-policy.test.ts src/services/login-throttle.test.ts src/http/session-middleware.test.ts src/http/shared.test.ts src/app.test.ts
```

Interface, depois das mudanças (Step 14):

```
node --test tests/web/money.test.js tests/web/transfer-attempt.test.js tests/web/atm-format.test.js tests/web/account-labels.test.js tests/web/amount-input.test.js tests/web/transfer-accounts.test.js tests/web/error-dialogs.test.js tests/web/account-status.test.js tests/web/close-dialogs.test.js tests/web/markup-integration.test.js tests/web/password-rules.test.js tests/web/holder-name-rules.test.js
```

Nos Steps 4, 6 e 8, enquanto um arquivo novo ainda não existe, rodar o comando do servidor sem os arquivos que ainda não foram criados.

## Cobertura esperada

Não há meta de cobertura (prática da equipe). A estratégia Standard pede de 5 a 8 testes por componente; o escopo pede que os testes atuais continuem passando. Volume previsto:
- `password-policy`: cerca de 14 casos da tabela comum;
- `holder-name-policy`: cerca de 9 casos;
- `login-throttle`: cerca de 15 casos, incluindo as corridas do `windowId` (ticket antigo, janela por número vencida, janela global vencida, número sem entrada, liquidação repetida);
- `auth-service`: cerca de 10 casos novos, incluindo senha antiga e senha curta sem símbolo verificadas contra o hash, 10 logins errados simultâneos, 21 logins válidos simultâneos e ticket antigo;
- `account-creation-service`: cerca de 10 casos novos, incluindo `U+2028` e `U+2029` na senha e no nome;
- `app` (rota): cerca de 5 casos novos, incluindo a 429 sem `Set-Cookie` e com a sessão existente intacta;
- interface: a tabela comum em `password-rules`, os casos do nome em `holder-name-rules` e 3 casos novos em `error-dialogs`.

## Simulações

- **Relógio do limite:** `setThrottleClock(() => t)` troca a hora; cada teste restaura com `setThrottleClock()` e chama `resetLoginThrottle()` no `beforeEach`.
- **Capacidade:** `setThrottleCapacity(n)` reduz a tabela para os testes de evicção e de travas; restaurar com `setThrottleCapacity()`.
- **Verificador de senha:** `setPasswordVerifier` injeta um espião que conta chamadas e, nos testes de concorrência e de corrida, devolve promessas controladas pelo teste (resolvidas ou rejeitadas na ordem que o teste quer).
- **Relógio de sessão e sorteador:** como hoje.
- **Console:** `console.warn` e `console.error` capturados com `mock.method` de `node:test` e restaurados depois.
- **HTTP:** requisição e resposta simuladas, como em `src/app.test.ts` hoje. Nenhum teste abre porta.

## Dados de teste

- Cada teste começa com os `reset...` atuais mais `resetLoginThrottle()`.
- **Senhas do cadastro:** só as senhas enviadas ao cadastro (`createAccount`, `POST /accounts`, `passwordProblem`) passam a seguir a regra nova, por exemplo `frase de teste do caixa!` e `outra frase do caixa?`.
- **Senhas do login:** os casos de login que provam a verificação contra o hash com senhas antigas (14 letras ou números, como `Teste123Senha4`), curtas ou sem símbolo continuam com essas senhas. A conta deles é gravada direto com `addAccount(conta, await hashPassword(senha))`, fora do serviço de cadastro. Nenhuma senha real.
- **Separadores:** `U+2028` e `U+2029` têm testes próprios na senha e no nome, no servidor e na interface.
- A tabela de casos de senha é a mesma, linha por linha, em `src/services/password-policy.test.ts` e `tests/web/password-rules.test.js`.
- `initPasswordHasher()` roda uma vez no `before` dos arquivos que fazem login.
