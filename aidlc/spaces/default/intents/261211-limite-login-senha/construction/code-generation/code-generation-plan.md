# Plano de geração de código: limite de login, política de senha e nome do titular

## Summary

- Builds: limite temporário de tentativas de login (429 com Retry-After), regra nova da senha no cadastro e recusa de caracteres de controle no nome, no servidor e na interface
- Touches: src/services (login-throttle, password-policy, holder-name-policy novos; auth-service e account-creation-service), src/errors/domain-error.ts, src/app.ts, public (password-rules.js, holder-name-rules.js novo, error-dialogs.js, app.js, index.html), scripts/concurrency-check.ts, docs/openapi.yaml, README.md, docs/exemplos-curl.md
- Tests: cerca de 50 testes unitários novos com node:test (limite, política de senha, nome, login, cadastro, rota e interface); só os dados de cadastro mudam nos testes atuais, e os testes de login com senhas antigas, curtas ou sem símbolo ficam como estão

## Contexto

- **Tarefa sem Units** (escopo bugfix, sem Units Generation): uma única iteração, com os artefatos em `construction/code-generation/`.
- **Fontes:** `inception/requirements-analysis/requirements.md` (FR1 a FR5, NFR1 a NFR7), `inception/contract-design/contract-summary.md` (E1 a E7) e `construction/nfr-design/` (ADR-001, ticket com `windowId`, componentes lógicos).
- **Brownfield:** os arquivos são alterados no lugar, sem cópias.
- **Prática de testes (Testing Contract):** test-after. Cada camada é implementada e, depois, seus testes são escritos e rodados. Só testes unitários com `node:test`; os testes de rota continuam em `src/app.test.ts`, como hoje. Sem cobertura mínima e sem CI.
- **Sem dependência nova** (NFR7): nada entra em `package.json`. Nenhuma senha sai da máquina.
- **Sem commit e sem push.** O trabalho fica na branch `feature/limite-login-senha`.
- **Arquivos da pessoa alterados:** `README.md` e `docs/exemplos-curl.md` mudam porque FR5.2 pede: a regra de 14 caracteres e as senhas de exemplo deixam de valer. Nenhum outro arquivo da pessoa muda.

## Mudanças na API

- `POST /accounts`: regra nova da senha (400 `INVALID_PASSWORD` com mensagem nova) e recusa de caracteres de controle no nome (400 `VALIDATION_ERROR` com mensagem nova).
- `POST /session`: resposta nova 429 `TOO_MANY_LOGIN_ATTEMPTS` com `Retry-After` e `Cache-Control: no-store`, sem `Set-Cookie`; a senha do login deixa de ter regra de formato e é normalizada em NFC.
- `docs/openapi.yaml` vai para a versão 3.0.0 (E7).

## Dependências novas

Nenhuma.

## Arquivos afetados

| Arquivo | Ação |
|---|---|
| `src/services/login-throttle.ts` | novo |
| `src/services/login-throttle.test.ts` | novo |
| `src/services/password-policy.ts` | novo |
| `src/services/password-policy.test.ts` | novo |
| `src/services/holder-name-policy.ts` | novo |
| `src/services/holder-name-policy.test.ts` | novo |
| `src/errors/domain-error.ts` | alterado |
| `src/services/auth-service.ts` | alterado |
| `src/services/auth-service.test.ts` | alterado |
| `src/services/account-creation-service.ts` | alterado |
| `src/services/account-creation-service.test.ts` | alterado |
| `src/app.ts` | alterado |
| `src/app.test.ts` | alterado |
| demais `src/**/*.test.ts` que cadastram contas pelo serviço de cadastro | alterados só na senha usada no cadastro (veja "Regra dos dados de teste") |
| `public/password-rules.js` | alterado |
| `public/holder-name-rules.js` | novo |
| `public/error-dialogs.js` | alterado |
| `public/app.js` | alterado |
| `public/index.html` | alterado (texto de ajuda da senha) |
| `tests/web/password-rules.test.js` | alterado |
| `tests/web/holder-name-rules.test.js` | novo |
| `tests/web/error-dialogs.test.js` | alterado |
| demais `tests/web/*.test.js` que conferem a regra do cadastro | alterados só nos dados do cadastro (veja "Regra dos dados de teste") |
| `scripts/concurrency-check.ts` | alterado (senha de teste) |
| `docs/openapi.yaml` | alterado |
| `README.md` | alterado (FR5.2) |
| `docs/exemplos-curl.md` | alterado (FR5.2) |

Nenhum objeto, entidade, tabela ou campo novo de dados persistidos: a conta (`Account`) não muda. As únicas estruturas novas são os contadores em memória do limite, pedidos por FR3.9 e pelo desenho de `security-design.md` (`Counter`, `Ticket`, `byNumber`).

## Regra dos dados de teste

A política de composição nova vale **só no cadastro** (FR1, FR2.1). Por isso:

- **Muda:** a senha (e a confirmação) que um teste ou o roteiro de concorrência **envia ao cadastro** (`createAccount`, `POST /accounts` ou `passwordProblem` da interface) e que precisa ser aceita pela regra nova. Ela passa a ser uma senha fictícia da regra nova, como `frase de teste do caixa!`. Quando o mesmo teste entra depois com essa conta, o login usa a mesma senha nova.
- **Não muda:** os casos de login que provam que o servidor verifica qualquer texto contra o hash, com senhas antigas (14 letras ou números), curtas ou sem símbolo, e as senhas erradas dos testes de D3. Eles continuam com as senhas de hoje. Quando a conta desses casos precisa ter o hash de uma senha antiga, ela é gravada direto com `addAccount(conta, await hashPassword(senha))`, fora do serviço de cadastro.
- **Não muda:** nenhum outro dado de teste (nomes, saldos, transferências, sessões).

## Casos críticos do limite e onde são testados

| Caso do desenho (ADR-001 e ticket com `windowId`) | Teste | Step |
|---|---|---|
| Liquidação de ticket antigo: sucesso apaga a entrada, falha nova abre outra janela, `"error"` atrasado não mexe nela | `login-throttle.test.ts` e `auth-service.test.ts` | 6 e 8 |
| Reserva aberta que atravessa o fim da janela por número | `login-throttle.test.ts` | 6 |
| Reserva aberta que atravessa o fim da janela global | `login-throttle.test.ts` | 6 |
| Número sem entrada (tabela cheia de travas) liquida só o global | `login-throttle.test.ts` | 6 |
| Liquidação repetida conta uma vez | `login-throttle.test.ts` | 6 |
| 10 logins simultâneos errados do mesmo número: só 5 chamam `verify` | `auth-service.test.ts` | 8 |
| 21 logins válidos simultâneos: o 21º recebe 429; as vagas voltam depois | `auth-service.test.ts` | 8 |
| Resposta 429 sem `Set-Cookie` e sem mexer na sessão existente | `app.test.ts` | 12 |

## Passos

### Step 1: Estrutura e configuração

- [x] Nenhuma pasta nova, nenhuma configuração nova de produção e nenhuma dependência nova. Os módulos novos ficam em `src/services/` e `public/`, nas camadas atuais (routes, controllers, services, models). *(Sem trabalho de código: confirmado na leitura do projeto.)*

### Step 2: Executor de testes

- [x] Confirmar que os dois comandos de `unit-test-instructions.md` rodam no estado atual (92 testes do servidor e 78 da interface passando) antes de mudar qualquer código. Nenhuma configuração de teste nova: `node:test` com `tsx` no servidor e `node --test` na interface continuam como estão.

### Step 3: Política de senha e regra do nome (serviço) — implementar

Rastreia: FR1.1 a FR1.5, FR4.2, FR4.3, A4.

- [x] Criar `src/services/password-policy.ts`:
  - `normalizePassword(p)`: `p.normalize("NFC")`, sem `trim`;
  - `isValidRegistrationPassword(p)`: normaliza, conta `[...n].length` entre 12 e 64, exige um símbolo de `/[!-\/:-@\[-`{-~]/` e recusa `/[\p{Cc}\u2028\u2029]/u`;
  - exportar a expressão dos caracteres recusados (`FORBIDDEN_CHARACTERS`) para a regra do nome reutilizar.
- [x] Criar `src/services/holder-name-policy.ts` com `hasForbiddenCharacters(text)`, que testa a mesma expressão no texto **original**, antes do `trim`.

### Step 4: Política de senha e regra do nome (serviço) — testes

Rastreia: FR1.1 a FR1.5, FR4.3, NFR6.

- [x] `src/services/password-policy.test.ts` com a tabela de casos comum aos dois lados (a mesma do Step 14): 11, 12, 64 e 65 caracteres; senha de 12 caracteres com um emoji simples; família 👨‍👩‍👧 contando 5; bandeira contando 2; letra acentuada em NFD contando 1 por letra depois da normalização; sem símbolo; só espaço como "símbolo"; `¿` como único símbolo; quebra de linha; aceitas `D3f!Ne$10t0k`, `minha frase secreta!` e `ação rápida, sem pressa!`.
  - **Dois testes próprios**, um para `U+2028` e outro para `U+2029`: uma senha que seria válida (12 a 64 caracteres, com símbolo) é recusada só por ter o separador no meio.
- [x] `src/services/holder-name-policy.test.ts`: aceita `José da Silva-Araújo`, `Maria D'Ávila`, `Ana O’Neil`, `J. R. Souza, Jr.` e `Zoë Ñúñez`; recusa nome com quebra de linha (inclusive na ponta, como `"Ana\n"`) e com tabulação.
  - **Dois testes próprios**, um para `U+2028` e outro para `U+2029`, no meio do nome e na ponta (onde o `trim` o removeria).
- [x] Rodar o comando do servidor de `unit-test-instructions.md`.

### Step 5: Limite de tentativas (serviço) — implementar

Rastreia: FR3.1 a FR3.6, FR3.8 a FR3.10, NFR2, NFR4, ADR-001.

- [x] Criar `src/services/login-throttle.ts` conforme `security-design.md`, seção 1:
  - constantes `PER_NUMBER_LIMIT = 5`, `PER_NUMBER_WINDOW_MS = 15 * 60 * 1000`, `GLOBAL_LIMIT = 20`, `GLOBAL_WINDOW_MS = 60 * 1000`, `MAX_ENTRIES = 10000`;
  - `Counter { windowId, windowStart, failures }`, com `windowId` de um contador crescente do módulo; `byNumber: Map<string, Counter>` em ordem de `windowStart`; um contador global;
  - `Ticket { number?: { key, windowId }, global: { windowId }, settled }`;
  - `reserveLoginAttempt(accountNumber)`: limpa as entradas vencidas do começo do mapa até a primeira válida e zera o global vencido; se o número (só quando tem 8 dígitos) ou o global está travado, devolve `{ blocked: true, retryAfterSeconds }` com o maior dos dois tempos restantes, `Math.max(1, Math.ceil(ms / 1000))`, sem reservar nada; senão abre ou atualiza as janelas, soma 1 nas duas e devolve `{ blocked: false, ticket }`;
  - capacidade: com o mapa cheio depois da limpeza e um número novo, sai a entrada não travada mais antiga; se todas estão travadas, o número novo fica sem entrada e reserva só no global;
  - `settleLoginAttempt(ticket, outcome)`: `"failure"` mantém, `"success"` apaga a entrada do número e tira 1 do global, `"error"` tira 1 dos dois; cada lado só muda se a entrada e o `windowId` ainda forem os do ticket; um ticket só é liquidado uma vez;
  - `setThrottleClock(clock?)`, `setThrottleCapacity(n?)` e `resetLoginThrottle()`, só para testes;
  - tudo síncrono e sem log.

### Step 6: Limite de tentativas (serviço) — testes

Rastreia: FR3.1, FR3.2, FR3.4, FR3.6, FR3.8, FR3.9, NFR4, ADR-001.

- [x] `src/services/login-throttle.test.ts`, com relógio simulado:
  - a 5ª falha trava o número, a 6ª reserva é recusada e, aos 15 minutos da primeira falha, volta a reservar;
  - 20 falhas de números diferentes travam o global; a 21ª é recusada; ao fim do minuto volta a funcionar;
  - `retryAfterSeconds` arredonda para cima, tem mínimo 1 e usa o maior quando os dois limites estão travados;
  - número existente e inexistente no mesmo estado recebem o mesmo resultado (o módulo só vê o texto);
  - número fora do formato conta só no global;
  - sucesso apaga a entrada do número e não reduz falhas já confirmadas do global; erro desfaz a reserva nos dois;
  - uma entrada vencida some antes de uma inserção;
  - com capacidade reduzida, a tabela não passa do limite e sai a entrada não travada mais antiga;
  - com a tabela cheia só de travas, uma falha com número novo não remove nenhuma trava e conta só no global;
  - corridas do `windowId`: sucesso que apaga a entrada seguido de falha nova e de um `"error"` atrasado; janela por número vencida; janela global vencida; número sem entrada liquidando só o global; liquidação repetida contando uma vez.
- [x] Rodar o comando do servidor de `unit-test-instructions.md`.

### Step 7: Erro novo e login (serviço) — implementar

Rastreia: FR2.1 a FR2.3, FR3.3, FR3.5, FR3.6, FR3.7 (código), E1, E4, E6, NFR3.

- [x] `src/errors/domain-error.ts`: `TOO_MANY_LOGIN_ATTEMPTS: 429` em `HTTP_STATUS_BY_CODE` e a classe `TooManyLoginAttemptsError extends DomainError`, com a mensagem "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo." e o campo `retryAfterSeconds`.
- [x] `src/services/auth-service.ts`:
  - remover `PASSWORD_PATTERN` e `FIXED_DUMMY_PASSWORD`;
  - chamar `reserveLoginAttempt(accountNumber)` antes de `getDummyHash`, de `findAccountByNumber` e de qualquer `verify`; se bloqueado, lançar `TooManyLoginAttemptsError` sem tocar em sessão;
  - normalizar a senha com `normalizePassword` e verificar contra o hash real ou contra o hash simulado (número fora do formato ou inexistente), mantendo `invalidCredentials()` idêntico nos três casos;
  - liquidar no `finally`: `"failure"` nos três 401, `"success"` depois da troca de sessões, `"error"` em qualquer outra exceção.

### Step 8: Login (serviço) — testes

Rastreia: FR2.2, FR2.3, FR3.1 a FR3.6, performance-design (verificação), NFR2, NFR3.

- [x] `src/services/auth-service.test.ts`, com `setPasswordVerifier` espião e `setThrottleClock`:
  - **a regra nova vale só no cadastro:** os testes de login que hoje usam senhas no formato antigo (14 letras ou números, como `Teste123Senha4`), curtas ou sem símbolo **ficam com essas senhas**, sem troca para a regra nova. A conta desses testes é gravada direto com `addAccount(conta, await hashPassword(senhaAntiga))`, fora do serviço de cadastro, para que o hash guardado seja o dessa senha;
  - uma conta com hash de uma senha antiga de 14 letras ou números entra com essa senha (200), provando que o login não aplica a regra de composição;
  - uma senha curta (8 caracteres, sem símbolo) chega à verificação contra o hash real da conta e recebe 401 por estar errada, não por estar fora da regra; o espião confere que `verify` foi chamado com o hash real;
  - uma conta com hash de uma senha curta e sem símbolo entra com ela (200);
  - login com a senha em NFD entra numa conta cadastrada com a forma NFC (e o contrário);
  - a tentativa bloqueada não chama `verify` e não cria sessão;
  - 10 logins simultâneos do mesmo número com senha errada: só 5 chamam `verify` e os outros 5 recebem `TOO_MANY_LOGIN_ATTEMPTS`;
  - 21 logins corretos simultâneos de contas diferentes: o 21º recebe `TOO_MANY_LOGIN_ATTEMPTS` enquanto os 20 estão em andamento, sem nenhuma falha confirmada; depois que terminam, um novo login correto entra;
  - um erro interno do verificador desfaz a reserva;
  - login correto apaga a contagem do número;
  - liquidação de ticket antigo pelo login: as tentativas A (senha errada) e B (senha certa) do mesmo número ficam abertas; B termina e apaga a entrada; uma falha C abre uma janela nova; A termina com erro interno e a janela nova continua com 1 falha;
  - os testes atuais de D3 continuam iguais, inclusive nas senhas, com `resetLoginThrottle()` entre os testes.
- [x] Rodar o comando do servidor de `unit-test-instructions.md`.

### Step 9: Cadastro (serviço) — implementar

Rastreia: FR1.5 a FR1.7, FR4.1, FR4.2, E3, E5.

- [x] `src/services/account-creation-service.ts`:
  - remover `PASSWORD_PATTERN`;
  - nome: manter a checagem de tamanho depois do `trim`; depois dela, `hasForbiddenCharacters(input.holderName)` no texto original, com 400 `VALIDATION_ERROR` e a mensagem "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação.";
  - senha: normalizar senha e confirmação, validar com `isValidRegistrationPassword` (400 `INVALID_PASSWORD` com a mensagem de FR1.7), comparar as normalizadas e calcular o hash da forma normalizada;
  - a ordem de D8 não muda: nome, saldo, formato da senha e confirmação.

### Step 10: Cadastro (serviço) — testes

Rastreia: FR1.5 a FR1.7, FR4.1 a FR4.3.

- [x] `src/services/account-creation-service.test.ts`: mensagem nova de `INVALID_PASSWORD`; senha antiga de 14 letras ou números agora recusada no cadastro; senha válida com espaço e acento; confirmação igual depois de NFC; cadastro com `"café!"` em NFD, completado até 12 caracteres, e login com a forma NFC; nome com quebra de linha no meio e na ponta recusado com a mensagem nova; nome `"\n"` recebe a mensagem de tamanho; nomes de FR4.3 aceitos.
  - **Separadores no cadastro:** quatro testes próprios: senha com `U+2028` recusada com `INVALID_PASSWORD`, senha com `U+2029` recusada com `INVALID_PASSWORD`, nome com `U+2028` recusado com `VALIDATION_ERROR` e nome com `U+2029` recusado com `VALIDATION_ERROR`, cada um sem guardar conta.
- [x] Nos demais testes de `src/`, trocar a senha só onde ela é **enviada ao cadastro** (`createAccount` ou `POST /accounts`) e precisa passar na regra nova, como `frase de teste do caixa!`, seguindo a veja "Regra dos dados de teste". Quando um teste cadastra pela regra nova e depois entra, o login usa a mesma senha nova. Os casos de login que testam a verificação com senhas antigas, curtas ou sem símbolo não mudam.
- [x] Rodar o comando do servidor de `unit-test-instructions.md`.

### Step 11: Rota e tratamento de erros — implementar

Rastreia: FR3.7, FR3.11, E1, E2, NFR1, NFR5.

- [x] `src/app.ts`: no `errorHandler`, quando o erro é `TooManyLoginAttemptsError`, gravar `Retry-After` com `retryAfterSeconds` antes de responder. `noStore` já é a primeira peça de `POST /session`, então a 429 leva `Cache-Control: no-store`; nada de sessão é chamado e não há `Set-Cookie`. O log da recusa continua o atual: `Login recusado {"code":"TOO_MANY_LOGIN_ATTEMPTS"}`, sem número, senha nem cookie.
- [x] O controlador `src/controllers/session-controller.ts` não muda: `jsonBody` e `validateFields` continuam antes do limite.

### Step 12: Rota e tratamento de erros — testes

Rastreia: FR3.4, FR3.7, FR3.11, E1, E2, NFR1, NFR2, NFR5.

- [x] `src/app.test.ts` (testes de rota já existentes no projeto, sem servidor HTTP novo):
  - a 6ª tentativa recebe 429 com código, mensagem, `Retry-After` inteiro maior ou igual a 1 e `Cache-Control: no-store`, e sem `Set-Cookie`;
  - a 429 de um número existente e a de um inexistente têm o mesmo status, corpo e `Retry-After`;
  - com o limite travado, um corpo inválido continua recebendo 400 e não conta como falha;
  - **429 sem `Set-Cookie`:** a resposta 429 não tem o cabeçalho `Set-Cookie`, e um pedido com um cookie de sessão válido mantém essa sessão viva depois da 429 (nada é criado, apagado nem alterado);
  - a linha de log da recusa não contém o número nem a senha;
  - trocar a senha só nos cadastros feitos pela rota (veja "Regra dos dados de teste"); os logins por rota com senhas antigas, curtas ou sem símbolo que testam a verificação ficam como estão.
- [x] Rodar o comando do servidor de `unit-test-instructions.md`.

### Step 13: Interface — implementar

Rastreia: FR1.8, FR2.4, FR3.12, FR4.4, FR5.4.

- [x] `public/password-rules.js`: `isValidPassword` passa a aplicar a regra de FR1 com a mesma expressão do servidor (NFC, `[...n].length` de 12 a 64, símbolo ASCII, sem Cc, `U+2028` e `U+2029`); `passwordProblem` compara senha e confirmação depois de NFC. Comentário diz que a regra é específica do projeto.
- [x] `public/holder-name-rules.js` (novo): `holderNameProblem(name)`, com a mesma ordem do servidor (tamanho depois do `trim`, depois caracteres recusados no texto original).
- [x] `public/error-dialogs.js`: mensagem nova de `INVALID_PASSWORD` (E22); mensagem nova do nome com caracteres de controle (E11); cenário novo para `TOO_MANY_LOGIN_ATTEMPTS` no login, com a mensagem de FR3.7 e o foco no número da conta.
- [x] `public/app.js`: o cadastro usa `holderNameProblem` antes de enviar, com o popup E11; o login não aplica a regra de FR1 e só confere que a senha não está vazia; uma 429 no login abre o popup novo, limpa a senha e devolve o foco ao número.
- [x] `public/index.html`: o texto de ajuda do campo de senha do cadastro descreve a regra nova ("De 12 a 64 caracteres, com pelo menos um símbolo como ! ? . , @ ou #. Espaços e acentos são permitidos."). Nenhum elemento interativo novo, então nenhum `data-testid` novo.

### Step 14: Interface — testes

Rastreia: FR1.1 a FR1.3, FR1.8, FR3.12, FR4.4.

- [x] `tests/web/password-rules.test.js`: a mesma tabela de casos do Step 4, com os dois testes próprios de `U+2028` e `U+2029` na senha, mais confirmação comparada depois de NFC.
- [x] `tests/web/holder-name-rules.test.js` (novo): os mesmos casos de FR4.3, com os dois testes próprios de `U+2028` e `U+2029` no nome.
- [x] `tests/web/error-dialogs.test.js`: mensagem nova da senha, mensagem nova do nome e cenário da 429 com foco no número.
- [x] Nos demais testes de `tests/web/`, trocar dados só onde eles conferem a regra do cadastro (veja "Regra dos dados de teste"), e incluir `tests/web/holder-name-rules.test.js` no comando da interface.
- [x] Rodar o comando da interface de `unit-test-instructions.md`.

### Step 15: Roteiro de concorrência e build

Rastreia: FR5.3, NFR6.

- [x] `scripts/concurrency-check.ts`: `PASSWORD` passa a ser `frase de teste do caixa!`. Se o roteiro fizer logins de mais de 5 falhas ou 20 logins simultâneos, ajustar só o que for preciso para não esbarrar no limite novo, sem mudar o que ele verifica.
- [x] Rodar `npm run build` e `npm run lint` e corrigir o que falhar.

### Step 16: Documentação

Rastreia: FR5.1, FR5.2, FR5.4, E7.

- [x] `docs/openapi.yaml`: `info.version` 3.0.0; header `RetryAfter`; `TOO_MANY_LOGIN_ATTEMPTS` no enum de `Error`; descrições de `holderName`, `password` e `passwordConfirmation` de `CreateAccountRequest` e de `password` de `LoginRequest`; resposta `TooManyLoginAttempts`; descrição de `POST /session` com a ordem das verificações; resposta 400 e 429 de `POST /session`, conforme o bloco de `contract-summary.md`.
- [x] `README.md`: regra nova da senha, dita como específica do projeto; explicação curta do limite de tentativas; 429 na tabela de erros; senhas de exemplo da regra nova.
- [x] `docs/exemplos-curl.md`: mesmas mudanças, com exemplos de curl usando senhas da regra nova e um exemplo da resposta 429 com `Retry-After`.

### Step 17: Rastreabilidade

- [x] Conferir que cada FR, NFR e decisão do contrato tem um passo e um arquivo de destino; o resumo e o `traceability.json` da etapa são escritos depois do build.

### Step 18: Conferência do pedido de revisão do plano

Rastreia: o pedido de mudança feito na aprovação do plano.

- [x] Conferir, antes de dar o build por terminado, que:
  - nenhum teste de login com senha antiga, curta ou sem símbolo foi trocado para uma senha da regra nova (seção "Regra dos dados de teste");
  - só os dados enviados ao cadastro mudaram;
  - há testes próprios de `U+2028` e `U+2029` na senha e no nome, no servidor (Steps 4 e 10) e na interface (Step 14);
  - cada linha da tabela "Casos críticos do limite e onde são testados" tem o teste escrito e passando.

## Rastreabilidade

Esta tarefa não tem histórias de usuário: cada passo aponta os requisitos que implementa.

| Requisito | Passos |
|---|---|
| FR1.1 a FR1.5 | 3, 4, 9, 10, 13, 14 |
| FR1.6, FR1.7 | 9, 10, 13 |
| FR1.8 | 13, 14 |
| FR2.1 a FR2.3 | 7, 8 |
| FR2.4 | 13 |
| FR3.1 a FR3.6, FR3.8 a FR3.10 | 5, 6, 7, 8 |
| FR3.7 | 7, 11, 12 |
| FR3.11 | 11, 12 |
| FR3.12 | 13, 14 |
| FR4.1 a FR4.4 | 3, 4, 9, 10, 13, 14 |
| FR5.1, FR5.2, FR5.4 | 13, 16 |
| FR5.3 | 10, 12, 14, 15 |
| NFR1, NFR2 | 11, 12 |
| NFR3 | 7, 8 |
| NFR4 | 5, 6 |
| NFR5 | 11, 12 |
| NFR6 | 2, 10, 12, 14, 15 |
| NFR7 | todos (nenhuma dependência nova) |
| Pedido de revisão do plano | 4, 8, 10, 12, 14, 18 |

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.",
  "scope": "bugfix",
  "test_strategy": "standard",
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
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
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
  "input_sha256": "sha256:93f763206d20b5f00ef44c344ad1eaa732731a93475278f41415d6fe9958ad85",
  "contract_sha256": "sha256:386ca5ae057f95955ab13ef41d70fa5595370c3b56bd84e4db9d83bb146deafa"
}
```
