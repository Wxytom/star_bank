# Desenho de segurança: senha, sessão e autorização

Este documento fecha as regras de backend que o Contract Design deixou para esta etapa:
- a biblioteca e os parâmetros do Argon2id, o salt e o hash simulado do login (FR5.1, NFR1, D3);
- a tabela de sessões em memória, o gerador do identificador e o relógio injetável (FR4.1 a FR4.6, NFR2);
- a ordem das verificações em cada rota protegida (D1, NFR3, NFR7);
- o que nunca sai do servidor, inclusive no log de erro 500 (FR5.2, NFR5).

As decisões D1 a D8 de `inception/contract-design/contract-summary.md` continuam valendo. O bloco OpenAPI daquele documento declara o cabeçalho `NoStore` só em parte das respostas; vale o texto de D2, e a seção 5 diz como a Geração de Código corrige isso. Este desenho diz como o código cumpre o contrato.

## 1. Hash de senha

### ADR-001: biblioteca de Argon2id

#### Status
Proposed. A instalação só acontece depois da sua aprovação do plano de código.

#### Contexto
- O Node.js 22, exigido pelo projeto, não tem Argon2id embutido (A7). `crypto.scrypt` existe, mas o requisito pede Argon2id.
- A aplicação roda no Windows da pessoa, com `npm install`, sem ferramentas de compilação garantidas.
- O hash precisa de saída no formato padrão PHC (`$argon2id$v=19$m=...,t=...,p=...$salt$hash`), para que o teste de NFR1 leia os parâmetros do próprio hash.
- A transferência continua síncrona e sem `await` (FR6.5). O hash só roda no cadastro, no login e na inicialização, fora dela.

#### Decisão
Usar o pacote `argon2` (node-argon2), como dependência de produção em `dependencies`. A versão exata fica no plano de código, conferida no momento da instalação.

#### Consequências
- **Positivas:**
  - é a biblioteca de Argon2 mais usada no Node.js e traz binários prontos para Windows x64;
  - `hash` e `verify` são assíncronos e rodam no pool de threads do libuv, então o hash não trava o laço de eventos;
  - `verify` lê os parâmetros e o salt do próprio hash e compara em tempo constante;
  - a saída já está no formato PHC.
- **Negativas:**
  - é um módulo nativo. Se não houver binário pronto para a máquina, o `npm install` tenta compilar e pode falhar sem ferramentas de build;
  - cada hash em andamento usa 19 MiB de memória.
- **Neutras:** se a instalação falhar, a Geração de Código para e pergunta se troca por `hash-wasm` (alternativa 2), sem trocar sozinha.

#### Alternativas consideradas
- **Alternativa 1: `@node-rs/argon2`.**
  - Prós: binários prontos por plataforma, sem compilação; assíncrono.
  - Contras: depende de pacotes opcionais por plataforma, que alguns `npm install` pulam; menos usado.
- **Alternativa 2: `hash-wasm`.**
  - Prós: WebAssembly puro, instala em qualquer máquina sem binário nativo.
  - Contras: roda no laço de eventos principal, então cada hash bloqueia o servidor durante a sua execução; mais lento que o nativo.
- **Alternativa 3: `crypto.scrypt` do Node.js, sem dependência.**
  - Prós: nenhuma dependência nova.
  - Contras: não é Argon2id, então não cumpre FR5.1 nem A7.

### Parâmetros (NFR1)

| Parâmetro | Valor | Origem |
|---|---|---|
| Tipo | Argon2id | FR5.1 |
| Memória (`memoryCost`) | 19456 KiB (19 MiB) | mínimo da OWASP |
| Iterações (`timeCost`) | 2 | mínimo da OWASP |
| Paralelismo (`parallelism`) | 1 | mínimo da OWASP |
| Salt | 16 bytes aleatórios, gerados pela biblioteca a cada hash | FR5.1, NFR1 |
| Tamanho do hash (`hashLength`) | 32 bytes | padrão da biblioteca |

- Os parâmetros ficam numa única constante, `PASSWORD_HASH_OPTIONS`, usada pelo hash real e pelo hash simulado.
- O resultado guardado é o texto PHC completo, por exemplo `$argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>`.

### Hash simulado do login (D3, A3)

- **Geração na inicialização:** `src/server.ts` chama `initPasswordHasher()` e espera o resultado antes de `app.listen`. Essa função sorteia uma senha de 14 caracteres alfanuméricos com gerador criptográfico e calcula o hash dela com `PASSWORD_HASH_OPTIONS`. A senha sorteada é descartada na hora e não é guardada em lugar nenhum.
- **Consequência:** o servidor só aceita conexões, e portanto logins, depois que o hash simulado existe. A primeira tentativa inválida faz o mesmo trabalho das seguintes: uma única verificação.
- **Falha:** se a geração falhar, o servidor não sobe. A causa vai para `console.error` pelas regras da seção 4 e o processo termina com código de saída diferente de zero. Não há geração tardia nem nova tentativa durante o funcionamento.
- **Sem inicialização:** se o login for chamado sem o hash simulado pronto, o que só pode acontecer num teste que esqueceu a inicialização, a função de login lança um erro interno (500). Ela nunca gera o hash nessa hora.
- **Uso:** os três casos de falha de D3 chamam `verify` uma vez:

| Caso | Hash | Texto verificado |
|---|---|---|
| Número ou senha com formato inválido | simulado | um texto fixo de 14 caracteres, porque a senha enviada pode ter qualquer tamanho até o limite do corpo |
| Número inexistente | simulado | a senha enviada |
| Senha incorreta | real | a senha enviada |

- Nos três casos a resposta é a mesma 401 `INVALID_CREDENTIALS`, montada por uma única função, para que o corpo seja idêntico.
- Limite: isso iguala o trabalho principal dos três casos, inclusive da primeira tentativa. Não é garantia contra medições finas de tempo (A3).

### Onde o hash fica

- O hash não fica no objeto da conta. Ele fica num mapa separado dentro de `account-service`, de id interno da conta para o texto PHC.
- Assim, nenhuma conversão da conta para a resposta (`AccountView`, D6) ou para o log consegue levar o hash junto por engano.
- Só duas funções tocam esse mapa: a que grava no cadastro e a que devolve o hash para o login.

## 2. Sessão

### Identificador (NFR2)

- `crypto.randomBytes(32).toString("base64url")`: 256 bits, 43 caracteres.
- Um identificador novo em todo login. O servidor nunca aceita um identificador que ele mesmo não criou: um cookie com um valor desconhecido é tratado como sem sessão.
- O gerador fica numa função própria, que os testes podem trocar para conferir o tamanho e o formato.

### Tabela em memória

Duas estruturas no módulo `session-service`:
- `sessions`: mapa do identificador para `{ accountId, createdAt, lastUsedAt }`, com horários em milissegundos;
- `sessionByAccount`: mapa do id da conta para o identificador da sua sessão atual (FR4.6).

As duas mudam sempre juntas, em código síncrono, sem `await` entre a leitura e a escrita.

### Relógio injetável

- O módulo lê a hora por uma função `now()`, que por padrão é `Date.now`.
- Os testes trocam essa função por um relógio simulado e a restauram depois. O mesmo vale para o gerador de identificador.
- `resetSessionStore()` limpa as duas estruturas, como `resetAccountStore()` faz hoje.

### Validade, renovação e revalidação (FR4.4, D2)

Uma sessão é válida quando as três condições valem:
- o identificador está em `sessions`;
- `now - lastUsedAt < 15 min` (14 min 59 s ainda vale, 15 min já não);
- `now - createdAt < 8 h`.

O serviço oferece duas funções de checagem, com a mesma regra de validade:

| Função | Renova `lastUsedAt` | Onde é usada |
|---|---|---|
| `validateAndTouch(id)` | sim | `requireSession`, passo 2 de D1, em toda rota autenticada |
| `revalidate(id)` | não | só em `POST /transfers`, logo antes da transferência (seção 3) |

Regras:
- **Uso que renova:** `validateAndTouch` grava `lastUsedAt = now` antes de devolver a conta. Por isso a renovação vale também quando a requisição termina depois em erro de corpo, de campos ou de negócio.
- **Teto:** `createdAt` nunca muda, então a renovação não passa das 8 horas.
- **Expirada:** a checagem que encontra uma sessão vencida, qualquer das duas funções, apaga a sessão das duas estruturas e responde como sem sessão.
- **Limpeza:** cada login também percorre a tabela e apaga as sessões vencidas, para que sessões abandonadas não se acumulem na memória.

### Login (D2, FR4.6)

Depois de `verify` devolver verdadeiro, num único bloco síncrono:
1. Se o pedido trouxe um cookie de uma sessão válida, apaga essa sessão, de qualquer conta.
2. Apaga a sessão atual da conta que está entrando, se houver.
3. Cria a sessão nova e grava nas duas estruturas.

Num login que falha, nada disso roda. O `await` do `verify` acontece antes do passo 1, então dois logins simultâneos da mesma conta terminam com uma única sessão: a do último bloco síncrono que rodou.

### Sair (FR4.3)

`DELETE /session` passa pela verificação de sessão e então apaga a sessão das duas estruturas. O mesmo identificador passa a dar 401.

### Cookie

- **Leitura:** o servidor lê o cabeçalho `Cookie` com um analisador próprio e pequeno, sem dependência nova:
  1. separa os pares por `;` e conta todos os pares cujo nome, sem espaços nas pontas, é `sb_session`;
  2. com zero pares, não há sessão;
  3. com mais de um par, não há sessão, mesmo que algum deles seja válido;
  4. com exatamente um par, o valor precisa ter exatamente 43 caracteres de base64url (`A-Z`, `a-z`, `0-9`, `-`, `_`). Senão, não há sessão;
  5. o valor que passa no formato ainda precisa existir em `sessions` e estar dentro da validade.

  "Não há sessão" leva ao 401 `UNAUTHENTICATED`, com o cookie apagado na resposta.
- **Escrita:** `sb_session=<id>; HttpOnly; SameSite=Strict; Path=/`, sem `Max-Age`, sem `Expires` e sem `Secure` (A4).
- **Apagar:** `sb_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`, em `DELETE /session` e em toda resposta 401 `UNAUTHENTICATED`.

## 3. Autorização e ordem das verificações (D1)

### Peças

| Peça | O que faz |
|---|---|
| `noStore` | Grava `Cache-Control: no-store` na resposta. É a primeira peça do login e de toda rota autenticada, então vale para todas as respostas delas, inclusive as de erro e as 401. |
| `requireSession` | Lê o cookie (seção 2), chama `validateAndTouch` e guarda em `res.locals` o id da conta e o identificador da sessão. Sem sessão válida, lança `UNAUTHENTICATED`. Não lê o corpo. |
| `jsonBody()` | O leitor atual. Exige `Content-Type: application/json` e um JSON que se leia (NFR7). Só entra nas rotas com corpo. A leitura é assíncrona. |
| `validateFields` | O validador atual: exatamente os campos listados, com o tipo certo. |
| Revalidação da transferência | Só em `POST /transfers`. Chama `revalidate` com o identificador guardado em `res.locals`, sem renovar. Sem sessão válida, lança `UNAUTHENTICATED`. |
| Regras de negócio | Nos serviços, na ordem de D4, D5 e D8. |

### Ordem por rota

| Rota | Peças, nesta ordem |
|---|---|
| `POST /accounts` | `jsonBody`, `validateFields`, regras de D8 |
| `POST /session` | `noStore`, `jsonBody`, `validateFields`, regras de D3 |
| `DELETE /session` | `noStore`, `requireSession` |
| `GET /me`, `GET /me/transfers` | `noStore`, `requireSession` |
| `GET /me/transfers/{transferId}` | `noStore`, `requireSession`, `parseIdParam`, regra da transferência |
| `POST /me/close` | `noStore`, `requireSession`, regras do encerramento |
| `GET /destination-accounts/{accountNumber}` | `noStore`, `requireSession`, regras de D4 |
| `POST /transfers` | `noStore`, `requireSession`, `jsonBody`, `validateFields`, revalidação, regras de D5 |

- Rotas e métodos que não existem caem no 404 `NOT_FOUND` atual, antes de qualquer peça (passo 1 de D1).
- O tratamento central de erros acrescenta o cookie apagado quando o código é `UNAUTHENTICATED`.
- Os serviços recebem só o id da conta da sessão, vindo de `res.locals`, nunca um id ou número enviado pelo cliente como identidade (FR4.5).

### Revalidação na transferência

`jsonBody()` lê o corpo de forma assíncrona. Durante essa leitura, um `DELETE /session` ou um novo login da mesma conta pode apagar a sessão já aceita por `requireSession`. Por isso `POST /transfers` checa a sessão de novo depois de ler o corpo:

```ts
// handler de POST /transfers, depois de jsonBody e validateFields
const accountId = revalidate(res.locals.sessionId); // lança UNAUTHENTICATED
const result = transfer({ fromAccountId: accountId, ... }); // síncrona
res.status(201).json(toTransferView(result, accountId));
```

- A revalidação, a função `transfer()` e a montagem da resposta ficam no mesmo bloco síncrono, sem `await` entre elas. Nenhuma outra requisição roda entre a revalidação e a operação atômica.
- A revalidação não renova `lastUsedAt`. A renovação desta requisição já aconteceu em `requireSession`.
- Se a revalidação recusar, a resposta é 401 `UNAUTHENTICATED` com o cookie apagado e `Cache-Control: no-store`, e nenhum saldo muda. A recusa entra no log de transferência recusada (D5), com `code` e `amountCents`.
- As outras rotas autenticadas não têm `await` entre `requireSession` e a operação, então não precisam da revalidação.

### Isolamento entre contas (NFR3, FR7.2, FR7.4)

- `GET /me/transfers/{transferId}` devolve 404 `TRANSFER_NOT_FOUND`, com o mesmo corpo, para uma transferência inexistente e para uma de que a conta da sessão não faz parte.
- A chave de idempotência é procurada pelo par (conta de origem, chave) (A8). A mesma chave de outra conta nunca é encontrada.
- A busca de destino devolve só `holderName`, `agency` e `accountNumber` (D4).
- Conta encerrada: a sessão continua, mas a transferência e a busca de destino respondem 422 `ACCOUNT_CLOSED` e o encerramento responde 409 `ACCOUNT_ALREADY_CLOSED`, mesmo em chamada direta (FR7.3).

### Requisições forjadas de outros sites (A4)

As camadas, nenhuma delas suficiente sozinha:
- o cookie com `SameSite=Strict`;
- interface e API na mesma origem, sem CORS;
- `Content-Type: application/json` exigido nas rotas com corpo (NFR7);
- rotas que mudam estado nunca usam GET.

### Interface

- A interface não guarda senha, hash nem identificador de sessão. Ela não consegue ler o cookie, porque ele é `HttpOnly`.
- Depois do envio do cadastro ou do login, os campos de senha são limpos.
- Uma resposta 401 `UNAUTHENTICATED` em qualquer chamada leva ao login com a mensagem de D7.

## 4. O que nunca sai do servidor (FR5.2, NFR5)

| Dado | Respostas | Logs | Mensagens de erro |
|---|---|---|---|
| Senha e confirmação | nunca | nunca | nunca |
| Hash | nunca | nunca | nunca |
| Identificador de sessão | só no `Set-Cookie` do login | nunca | nunca |
| `Idempotency-Key` | nunca | nunca | nunca |
| UUID da conta | nunca (A12) | nunca | nunca |

- Nenhum `DomainError` ou `Error` criado no código de senha e sessão leva no texto a senha, o hash ou o identificador.

### Log central de erro 500

O tratamento central de erros (`toHttpError` e o erro da inicialização em `src/server.ts`) deixa de gravar a pilha bruta. Ele grava uma única linha `console.error` com um objeto de campos fechados:

| Campo | Conteúdo |
|---|---|
| `code` | sempre `INTERNAL_ERROR` |
| `name` | o nome da classe do erro (`error.name`), cortado em 50 caracteres, ou `"unknown"` quando o valor lançado não é um `Error` |
| `frames` | até 10 linhas de pilha que começam com `at `, só com o nome da função e o caminho do arquivo |

Nunca entram nessa linha:
- a mensagem do erro (`error.message`) e a primeira linha da pilha, que repete a mensagem;
- `error.cause` e qualquer outra propriedade do erro;
- o corpo do pedido, os cabeçalhos, o cookie, a URL completa e `res.locals`.

A linha de pilha é aceita só quando segue o formato `at <nome> (<arquivo>:<linha>:<coluna>)` ou `at <arquivo>:<linha>:<coluna>`. Qualquer outra linha é descartada. Assim, um texto com segredo dentro da mensagem não chega ao console por nenhuma das duas partes.

A resposta ao cliente continua a mesma: 500 `{ "error": "Erro interno do servidor.", "code": "INTERNAL_ERROR" }`.

A lista dos demais pontos de log está em `observability-design.md`.

## 5. `Cache-Control: no-store` no OpenAPI e nas verificações (D2)

O plano de código precisa registrar estes itens:
- **Código:** a peça `noStore` é a primeira do login (`POST /session`) e de cada rota autenticada: `DELETE /session`, `GET /me`, `GET /me/transfers`, `GET /me/transfers/{transferId}`, `POST /me/close`, `GET /destination-accounts/{accountNumber}` e `POST /transfers`.
- **OpenAPI:** em `docs/openapi.yaml`, toda resposta dessas operações declara `Cache-Control: { $ref: "#/components/headers/NoStore" }`, com todos os status listados: 200, 201, 204, 400, 401, 404, 409 e 422, conforme a operação. A resposta compartilhada `Unauthenticated` já o declara; as demais respostas passam a declará-lo também. O bloco do contrato não é copiado como está nesse ponto.
- **Verificações:** um teste automatizado e um roteiro de curl conferem o cabeçalho numa resposta de sucesso e numa de erro de cada uma dessas operações, inclusive a 401 sem cookie e a 401 do login.

## 6. Verificações para o plano de código

Cada item vira um teste unitário com `node:test` ou um passo manual com curl no Build and Test.

| Verificação | Tipo | O que confere |
|---|---|---|
| Parâmetros do hash | teste | prefixo `$argon2id$v=19$m=19456,t=2,p=1$`, salt de 16 bytes e um hash abaixo de 1 s (NFR1) |
| Hash simulado na inicialização | teste | depois de `initPasswordHasher()`, o primeiro e o segundo login com número inexistente chamam `verify` uma vez cada e nenhum chama `hash`; sem a inicialização, o login responde 500 sem gerar hash |
| Login nos três casos de falha | teste | `verify` uma vez em cada caso, hash simulado nos dois primeiros e real no terceiro; status e corpo iguais (D3, NFR4) |
| Revalidação da transferência | teste | apagar a sessão entre `requireSession` e a revalidação (por exemplo, com um leitor de corpo simulado que sai da sessão antes de terminar) dá 401 e não muda saldo; a revalidação não altera `lastUsedAt` |
| Cookie duplicado | teste | `sb_session=<válido>; sb_session=<válido>` dá 401 |
| Cookie inválido seguido de válido | teste | `sb_session=xyz; sb_session=<válido>` dá 401 |
| Cookie único inválido | teste | `sb_session=<42 caracteres>` e `sb_session=<43 caracteres com +>` dão 401 |
| Log de erro 500 sem segredos | teste | uma rota de teste lança `new Error("senha Abc123Def456Gh hash $argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA")`; a saída capturada de `console.error` não contém a senha fictícia, o hash fictício nem a mensagem, e a resposta é a 500 genérica |
| `Cache-Control: no-store` | teste e curl | seção 5 |
| Expiração e sessão única | teste | relógio simulado de D2 e FR4.4; dois logins da mesma conta (FR4.6) |

## Assumptions & Open Questions

- [assumption] O pacote `argon2` instala com binário pronto no Windows x64 com Node.js 22. Se não instalar, a Geração de Código para e pergunta.
- [assumption] Um texto fixo de 14 caracteres basta para a verificação simulada nos casos de formato inválido.
- [assumption] Dois logins simultâneos da mesma conta podem terminar com qualquer um dos dois vencendo, desde que reste uma única sessão.
- [assumption] O nome da classe do erro e as linhas `at ...` da pilha bastam para achar a causa de um erro 500 numa simulação local, mesmo sem a mensagem.
- [assumption] Sem limite de tentativas de login (A11, RA2).
