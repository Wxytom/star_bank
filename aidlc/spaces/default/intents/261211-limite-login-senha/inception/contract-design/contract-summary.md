# Contratos: limite de login, política de senha e nome do titular

Esta mudança altera um único contrato já existente: a API HTTP do Star Bank, servida na mesma origem da interface. Os contratos C1 (interface em `public/`) e C2 (chamadas diretas, como curl e o roteiro de concorrência) da tarefa `261210-cadastro-login` continuam sendo o mesmo contrato, e todas as suas decisões D1 a D8 continuam valendo. Este documento descreve só o que muda nele.

Fonte: `inception/requirements-analysis/requirements.md` desta tarefa (aprovado). Os IDs citados são os dele. As decisões D1 a D8 citadas são as de `261210-cadastro-login/inception/contract-design/contract-summary.md`.

Não houve perguntas nesta etapa: as escolhas que afetam o contrato já foram tomadas por você na Análise de Requisitos. As que sobraram estão nas decisões abaixo, com as alternativas consideradas.

## Tabela de contratos

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | API Star Bank (`src/`) | Interface do caixa (`public/`, mesma origem) | REST/HTTP síncrono, JSON, cookie de sessão | API Star Bank |
| C2 | API Star Bank (`src/`) | External: chamadas diretas (curl, Postman, `scripts/concurrency-check.ts`) | REST/HTTP síncrono, JSON, cookie de sessão | API Star Bank |

## O que muda por rota

| Rota | Mudança | Requisitos |
|---|---|---|
| `POST /accounts` | regra nova da senha; nome recusa caracteres de controle; mensagens novas de `INVALID_PASSWORD` e de `VALIDATION_ERROR` do nome | FR1, FR4 |
| `POST /session` | nova resposta 429 `TOO_MANY_LOGIN_ATTEMPTS` com `Retry-After` e `no-store`; senha sem regra de composição, normalizada em NFC | FR2, FR3, NFR1, NFR2 |
| demais rotas | nenhuma mudança | NFR6 |

## Decisões

### E1. Ordem das verificações no login

D1 continua valendo. No passo 5 de D1 (regras de negócio), `POST /session` passa a verificar nesta ordem e a parar na primeira recusa:

1. **Limite de tentativas** (FR3.1 a FR3.3). Se o número informado tem 8 dígitos e está travado, ou se o limite global está travado: 429 `TOO_MANY_LOGIN_ATTEMPTS`. Nada mais roda: a conta não é procurada e nenhum hash é verificado.
2. **Formato do número** (8 dígitos) e **verificação da senha**, como em D3, com a senha normalizada em NFC (FR2.1 a FR2.3). Uma falha gera 401 `INVALID_CREDENTIALS` e é contada nos limites (FR3.5).
3. **Sucesso:** troca de sessões de D2 e apagamento da contagem daquele número (FR3.6).

Os passos 1 a 4 de D1 não mudam. Um corpo estrutural inválido continua recebendo o 400 existente (`INVALID_JSON` ou `VALIDATION_ERROR`), antes do limite e mesmo com o limite travado, e não conta como falha. A 429 só vale para um corpo estruturalmente válido. Isso mantém a separação de D3: erro de uso da API, não de credencial. O bloco OpenAPI abaixo registra essa ordem na descrição de `POST /session` e da resposta 400.

- **Alternativa rejeitada:** checar o limite antes de ler o corpo. Isso exigiria ler o número sem `jsonBody` e `validateFields`, misturaria as recusas e mudaria o comportamento atual de 400.

### E2. Resposta 429 do login

```
HTTP/1.1 429 Too Many Requests
Cache-Control: no-store
Retry-After: <segundos inteiros, no mínimo 1>
Content-Type: application/json; charset=utf-8

{ "error": "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.", "code": "TOO_MANY_LOGIN_ATTEMPTS" }
```

- **Igual para qualquer número no mesmo estado** (NFR2): o corpo é fixo. O `Retry-After` depende só da janela do número informado e da janela global, nunca de a conta existir.
- **`Retry-After` em segundos** (FR3.7): é o tempo até o fim do bloqueio que vale, arredondado para cima. Quando os dois limites estão travados, vale o maior.
- **Sem `Set-Cookie`:** a 429 não cria, não apaga nem altera sessão, e não envia `Set-Cookie`. A sessão de quem já estava logado e manda o pedido continua como estava, como numa 401 do login (D2). A descrição da resposta `TooManyLoginAttempts` no OpenAPI registra isso.
- **Alternativas consideradas:**
  - 401 `INVALID_CREDENTIALS` também para o bloqueio. Rejeitada: a pessoa não saberia que precisa esperar, e um cliente não teria como respeitar o `Retry-After`.
  - 423 Locked. Rejeitada: o bloqueio não é da conta, e 423 sugeriria que a conta existe.

### E3. Senha no cadastro (`POST /accounts`)

- **Regra** (FR1.1 a FR1.5):
  - a senha é normalizada em NFC;
  - tem de 12 a 64 pontos de código, sem agrupar emoji compostos;
  - tem pelo menos um dos 32 símbolos ASCII de pontuação;
  - o espaço é permitido e não conta como símbolo;
  - a categoria Unicode Cc e `U+2028` e `U+2029` são recusados;
  - não há `trim`.
- **Confirmação:** é comparada depois de NFC nas duas (FR1.6). A ordem de D8 não muda: nome, saldo, formato da senha e confirmação.
- **Recusa:** 400 `INVALID_PASSWORD` com a mensagem "A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #." (FR1.7). O código não muda, só a mensagem.
- **Regra do projeto:** a descrição do campo no OpenAPI diz que a regra é específica deste projeto, não uma exigência universal.

### E4. Senha no login (`POST /session`)

- O campo `password` continua sendo um texto qualquer (FR2.1). O login não aplica a regra de E3: nem tamanho, nem símbolo, nem caracteres recusados.
- O limite de 100 kB do corpo (`jsonBody`) é o único teto do campo no login.
- Um corpo estrutural inválido (campo ausente, tipo errado, campo a mais) continua recebendo 400 `VALIDATION_ERROR`, sem contar como falha.

### E5. Nome do titular no cadastro

- **Regra:** a mesma de hoje, de 1 a 100 caracteres depois do `trim`. Agora ela também recusa a categoria Unicode Cc e `U+2028` e `U+2029` em qualquer posição (FR4.1, FR4.2).
- **Recusa:** 400 `VALIDATION_ERROR` com a mensagem "O campo holderName não pode ter caracteres de controle, como quebra de linha ou tabulação." O código não muda.
- **Ordem:** a checagem de caracteres vem depois da checagem de tamanho. Um nome vazio ou longo demais continua recebendo a mensagem atual de tamanho.

### E6. Código de erro novo

| Código | Status | Mensagem | Situação |
|---|---|---|---|
| `TOO_MANY_LOGIN_ATTEMPTS` | 429 | Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo. | Login com o número ou o limite global travado |

As mensagens de `INVALID_PASSWORD` e da recusa do nome por caracteres de controle mudam como em E3 e E5. Os outros códigos de D7 continuam iguais.

### E7. Versão do OpenAPI

A versão passa de 2.0.0 para **3.0.0**:
- o cadastro fica mais restrito, porque um pedido que era válido (14 letras ou números, sem símbolo) passa a receber 400;
- o login ganha uma resposta nova.

O único consumidor interno, a interface, muda na mesma entrega.

- **Alternativa rejeitada:** 2.1.0. A mudança no cadastro não é só aditiva.

## Especificação (OpenAPI 3.1, só as partes que mudam)

O resto de `docs/openapi.yaml` continua como está.

```yaml
openapi: 3.1.0
info:
  version: 3.0.0
components:
  headers:
    RetryAfter:
      description: "Segundos inteiros até o fim do bloqueio de login (mínimo 1)"
      schema: { type: integer, minimum: 1 }
  schemas:
    Error:
      properties:
        code:
          enum: [INVALID_JSON, VALIDATION_ERROR, IDEMPOTENCY_KEY_REQUIRED, INVALID_ID,
                 INVALID_AMOUNT, INVALID_PASSWORD, PASSWORD_MISMATCH, INVALID_ACCOUNT_NUMBER,
                 UNAUTHENTICATED, INVALID_CREDENTIALS, DESTINATION_UNAVAILABLE,
                 TRANSFER_NOT_FOUND, NOT_FOUND, IDEMPOTENCY_KEY_CONFLICT, SAME_ACCOUNT,
                 INSUFFICIENT_BALANCE, BALANCE_LIMIT_EXCEEDED, BALANCE_NOT_ZERO,
                 ACCOUNT_ALREADY_CLOSED, ACCOUNT_CLOSED, TOO_MANY_LOGIN_ATTEMPTS,
                 INTERNAL_ERROR]
    CreateAccountRequest:
      properties:
        holderName:
          type: string
          description: >
            De 1 a 100 caracteres depois de remover os espaços das pontas.
            Aceita acentos, números, espaços, hífen, apóstrofo, ponto, vírgula e
            outros símbolos; recusa caracteres de controle (Unicode Cc) e
            U+2028 e U+2029 (VALIDATION_ERROR).
        password:
          type: string
          description: >
            Regra específica deste projeto acadêmico, não uma exigência universal:
            depois de normalizada em Unicode NFC, de 12 a 64 pontos de código
            (sem agrupar emoji compostos), com pelo menos um dos 32 símbolos
            ASCII de pontuação; o espaço é permitido e não conta como símbolo;
            caracteres de controle (Unicode Cc) e U+2028 e U+2029 são recusados
            (INVALID_PASSWORD).
        passwordConfirmation:
          type: string
          description: "igual a password depois da normalização NFC"
    LoginRequest:
      properties:
        password:
          type: string
          description: >
            Texto qualquer; o login não aplica a regra do cadastro. É normalizado
            em NFC e verificado contra o hash guardado.
  responses:
    TooManyLoginAttempts:
      description: >
        TOO_MANY_LOGIN_ATTEMPTS: 5 falhas do número em 15 minutos ou 20 falhas
        globais em 1 minuto; corpo igual para qualquer número. Só vale para um
        corpo estruturalmente válido (JSON legível com exatamente accountNumber
        e password, ambos texto); um corpo inválido recebe o 400 antes. Esta
        resposta não cria, não apaga nem altera sessão e não envia Set-Cookie.
      headers:
        Retry-After: { $ref: "#/components/headers/RetryAfter" }
        Cache-Control: { $ref: "#/components/headers/NoStore" }
      content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
paths:
  /session:
    post:
      description: >
        Ordem das verificações: (1) corpo, com 400 INVALID_JSON ou
        VALIDATION_ERROR, que não conta como falha; (2) limite de tentativas,
        com 429 TOO_MANY_LOGIN_ATTEMPTS; (3) número e senha, com 401
        INVALID_CREDENTIALS, que conta como falha; (4) sucesso, com 200.
        Toda resposta leva Cache-Control no-store.
      responses:
        "400":
          description: >
            Corpo inválido (INVALID_JSON ou VALIDATION_ERROR), mantido como
            antes. Vem antes do limite de tentativas, inclusive com o limite
            travado, e não conta como falha.
          headers:
            Cache-Control: { $ref: "#/components/headers/NoStore" }
          content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
        "429": { $ref: "#/components/responses/TooManyLoginAttempts" }
```

## Regras de propriedade do contrato

- A API Star Bank continua dona da especificação. `docs/openapi.yaml` recebe as partes acima na Geração de Código (FR5.1).
- **Mudança combinada:** o cadastro com a regra nova quebra a compatibilidade para quem mandava senhas no formato antigo, e por isso a versão vai para 3.0.0. A interface e o roteiro de concorrência mudam na mesma entrega (FR5.3).
- **Mudança aditiva:** a resposta 429 do login é nova. Um cliente que não a conhece continua recebendo um `{ error, code }` legível.

## Rastreabilidade

| Requisito | Onde o contrato atende |
|---|---|
| FR1.1 a FR1.7 | E3, `CreateAccountRequest.password` |
| FR1.8 | A interface consome C1, e a regra fica descrita em E3 |
| FR2.1 a FR2.3 | E1 passo 2, E4, `LoginRequest.password` |
| FR2.4 | A interface consome C1, e o login não tem regra de composição (E4) |
| FR3.1 a FR3.3, FR3.5, FR3.6 | E1 |
| FR3.4, NFR2 | E2, com corpo fixo e `Retry-After` independente da conta |
| FR3.7, NFR1 | E2, resposta `TooManyLoginAttempts` |
| FR4.1 a FR4.3 | E5, `CreateAccountRequest.holderName` |
| FR5.1, FR5.4 | E6, E7 e o bloco OpenAPI |

Estes itens não têm contrato próprio. Ficam para as etapas seguintes:

| Requisito | Fica para | O quê |
|---|---|---|
| FR3.8 a FR3.11, NFR3 a NFR5 | NFR Design | estrutura dos contadores, expiração, capacidade, relógio injetável e log |
| FR1.8, FR2.4, FR3.12, FR4.4 | Geração de Código | regras e popups na interface |
| FR5.2, FR5.3 | Geração de Código | README, `docs/exemplos-curl.md`, testes e roteiro de concorrência |
| NFR6, NFR7 | Build and Test | preservação e ausência de dependência nova |

## Perguntas em aberto

| Contract | Question | Blocks |
|---|---|---|
| C1/C2 | Estrutura interna dos contadores do limite (janelas, limpeza, evicção) | NFR Design; não bloqueia este contrato |
