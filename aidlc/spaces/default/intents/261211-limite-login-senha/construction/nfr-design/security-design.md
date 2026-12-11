# Desenho de segurança: limite de login, política de senha e nome do titular

Este documento diz como o código cumpre os requisitos aprovados (`inception/requirements-analysis/requirements.md`) e o contrato aprovado (`inception/contract-design/contract-summary.md`, decisões E1 a E7). Continuam valendo, sem mudança, o desenho de segurança da tarefa `261210-cadastro-login`:
- Argon2id com os mesmos parâmetros e o hash simulado gerado antes de `listen`;
- sessões, cookie `sb_session` e revalidação da transferência;
- ordem de peças por rota e log de erro 500 sem segredos.

Não houve perguntas nesta etapa: as escolhas já vieram decididas dos requisitos e do contrato.

## 1. Limite de tentativas de login

### ADR-001: contagem por reserva antes do Argon2id

#### Status
Proposed.

#### Contexto
- **Momento da checagem:** o limite precisa ser checado antes do Argon2id (FR3.3), mas a falha só é conhecida depois do `await` do `verify`.
- **Escape por concorrência:** se a falha fosse contada só depois do `verify`, várias tentativas simultâneas passariam pela checagem antes de qualquer falha ser contada. Com o pool de 4 threads do Argon2id, uma rajada de 50 pedidos com o mesmo número verificaria 50 hashes, e o limite de 5 não valeria.

#### Decisão
Cada tentativa **reserva** uma falha no início, antes do `await`. O resultado depois **confirma** ou **desfaz** a reserva:

| Resultado | Por número | Global |
|---|---|---|
| Recusa pelo limite (429) | não reserva nada | não reserva nada |
| Senha errada, número inexistente ou número fora do formato (401) | a reserva fica como falha | a reserva fica como falha |
| Sucesso (200) | a entrada do número é apagada (FR3.6) | a reserva é desfeita: o sucesso não é uma falha |
| Erro interno (500) | a reserva é desfeita | a reserva é desfeita |

A checagem conta as reservas abertas como falhas. Assim, a 6ª tentativa simultânea com o mesmo número já recebe 429, mesmo que as 5 primeiras ainda estejam verificando o hash.

#### Consequências
- **Positivas:** o limite vale também sob concorrência.
  - Dentro da mesma janela, há no máximo 5 verificações em andamento por número e 20 no total.
  - As reservas ainda em andamento de uma janela expirada deixam de contar na janela nova, que começa zerada. Por isso o limite não garante um teto global de verificações simultâneas entre janelas: na troca de janela, as reservas antigas ainda abertas e as novas podem estar em andamento ao mesmo tempo. O impacto prático é baixo, porque o Argon2id leva menos de 1 segundo e uma reserva raramente atravessa o fim da janela.
  - As falhas confirmadas numa janela não passam de 5 por número nem de 20 no global.
  - O limite não é um teto de verificações por minuto: sucessos e erros desfazem a reserva e liberam a vaga (`performance-design.md`).
- **Negativas:**
  - **Por número:** um login correto que chega enquanto 5 tentativas do mesmo número estão em andamento recebe 429, mesmo que algumas delas terminem desfeitas. Isso é aceitável: não há nada a fazer com essa conta nesse momento.
  - **Global:** a reserva global é feita antes do Argon2id para toda tentativa, inclusive as que vão dar certo. Por isso logins corretos simultâneos também podem receber 429 quando as 20 vagas da janela global estão ocupadas por reservas abertas. Com 21 logins válidos ao mesmo tempo, o 21º recebe 429 sem nenhuma falha. Ou seja, o limite global de 20 conta **falhas confirmadas mais tentativas em andamento**. Ele não é só um limite de falhas confirmadas. As reservas de logins corretos são desfeitas ao terminar e liberam a vaga, então o bloqueio dura só enquanto as tentativas estão em andamento. Esse comportamento é aceito numa simulação local de uma pessoa.
- **Neutras:** a reserva é desfeita num bloco `finally`, para que um erro inesperado nunca deixe uma reserva presa.

#### Alternativas consideradas
- **Contar depois do `verify`.** Prós: mais simples. Contras: rajadas simultâneas furam o limite, e FR3.3 deixa de valer na prática. Rejeitada.
- **Fila por número, uma tentativa de cada vez.** Prós: contagem exata. Contras: mais código, e uma rajada fica presa na fila em vez de receber 429. Rejeitada.

### Estrutura em memória

Novo módulo `src/services/login-throttle.ts`:

```ts
interface Counter { windowId: number; windowStart: number; failures: number } // failures inclui reservas abertas
const byNumber = new Map<string, Counter>(); // ordem de inserção = ordem de windowStart
let global: Counter | undefined;
```

- **Constantes:**
  - `PER_NUMBER_LIMIT = 5` e `PER_NUMBER_WINDOW_MS = 15 min`;
  - `GLOBAL_LIMIT = 20` e `GLOBAL_WINDOW_MS = 60 s`;
  - `MAX_ENTRIES = 10 000`.
- **Chave:** o texto exato do número quando ele tem 8 dígitos (`^[0-9]{8}$`). Um número fora do formato não ganha entrada, e sua falha conta só no global (FR3.5).
- **Janela fixa:** cada janela começa na primeira falha e dura o tempo inteiro, sem deslizar (A1). Um número está **travado** quando `failures >= 5` e `now < windowStart + 15 min`. O global está travado quando `failures >= 20` e `now < windowStart + 60 s`.
- **Ordem do mapa:** uma entrada só é criada quando a janela começa, e uma entrada vencida é apagada antes de qualquer recriação. Por isso a ordem de inserção do `Map` é sempre a ordem de `windowStart`, da mais antiga para a mais nova.

### Operações

| Função | O que faz |
|---|---|
| `reserveLoginAttempt(accountNumber)` | Limpa as vencidas. Se o número ou o global está travado, devolve `{ blocked: true, retryAfterSeconds }` sem reservar nada. Senão, abre ou atualiza as janelas, soma 1 nas duas e devolve um `ticket`. |
| `settleLoginAttempt(ticket, outcome)` | `"failure"` mantém a reserva. `"success"` apaga a entrada do número e tira 1 do global. `"error"` tira 1 do número e do global. Um ticket só é liquidado uma vez, e só altera um contador se a entrada e a janela dele ainda forem as reservadas (veja abaixo). |
| `setThrottleClock(clock?)`, `setThrottleCapacity(n?)`, `resetLoginThrottle()` | Só para os testes, como em `session-service` (FR3.10). |

Todas as operações são síncronas. Entre a checagem e a reserva não há `await`.

### O ticket identifica a entrada e a janela exatas

Cada `Counter` recebe um identificador de janela, `windowId`, tirado de um contador crescente do módulo. Ele muda a cada janela nova, inclusive quando duas janelas começam no mesmo milissegundo:

```ts
interface Counter { windowId: number; windowStart: number; failures: number }
interface Ticket {
  number?: { key: string; windowId: number };   // ausente quando o número não ganhou entrada
  global: { windowId: number };
  settled: boolean;
}
```

Na liquidação, cada lado é tratado separadamente:
- **Por número:** só altera `byNumber.get(key)` se a entrada existir e tiver o mesmo `windowId` do ticket. Sem entrada, com outro `windowId` ou sem `number` no ticket, o lado do número não muda nada.
- **Global:** só altera o contador global se o `windowId` atual for o do ticket.

Assim, uma liquidação antiga nunca altera uma janela nova. Exemplos:
- um login correto apaga a entrada do número enquanto outra tentativa ainda verifica o hash; uma falha seguinte cria uma janela nova; o `"error"` ou o `"success"` atrasado da tentativa antiga não tira nada da janela nova;
- uma reserva aberta atravessa o fim da janela global e é liquidada depois que uma janela nova começou: ela não mexe na janela nova;
- um número que ficou sem entrada, porque a tabela estava cheia de travas, liquida só o lado global.

Uma reserva da janela antiga que é liquidada depois da troca de janela simplesmente some com ela. Como a janela antiga já venceu, isso não muda nenhuma trava.

Testes da condição de corrida, com verificador espião controlado e relógio simulado:
- **Sucesso que apaga a entrada:** a tentativa A (senha errada) e a tentativa B (senha certa) do mesmo número ficam abertas. B termina primeiro e apaga a entrada. Uma falha C cria uma janela nova. Quando A termina com `"error"`, a contagem da janela nova continua 1.
- **Janela por número vencida:** uma tentativa fica aberta até depois dos 15 minutos. Uma falha nova abre outra janela. A liquidação atrasada não altera a janela nova.
- **Janela global vencida:** o mesmo caso para o lado global, com o fim do minuto.
- **Número sem entrada:** com a tabela reduzida e cheia de travas, um número novo reserva só no global. Ao liquidar com `"error"`, as travas continuam intactas e o global volta ao valor anterior.
- **Liquidação repetida:** o mesmo ticket liquidado duas vezes muda os contadores uma vez só.

### Limpeza, capacidade e travas (FR3.9)

1. **Expiração:** toda entrada expira em `windowStart + 15 min`, travada ou não.
2. **Limpeza antes de inserir:** `reserveLoginAttempt` percorre o mapa do começo e apaga as entradas vencidas. Ele para na primeira que ainda vale, porque o mapa está em ordem de `windowStart`. A janela global vencida é zerada no mesmo passo.
3. **Capacidade:** se, depois da limpeza, o mapa tiver `MAX_ENTRIES` entradas e o número precisar de uma nova, sai a entrada **não travada** mais antiga.
4. **Trava preservada:** uma entrada travada nunca sai para dar lugar a outra. Se todas estiverem travadas, o número novo fica sem entrada própria e a reserva vale só no global.
5. **Por que isso não acontece no uso:** só uma reserva cria entrada, e o global trava em 20 por minuto. Em 15 minutos isso dá no máximo 300 entradas vivas, contra 10 000 de capacidade. Os itens 3 e 4 são só uma trava de segurança. Os testes os exercitam com `setThrottleCapacity` reduzida.

### `Retry-After` (FR3.7, E2)

- `retryAfterSeconds` é o tempo restante da trava que vale, arredondado para cima: `Math.max(1, Math.ceil(ms / 1000))`. Quando o número e o global estão travados ao mesmo tempo, vale o maior dos dois.
- O cálculo usa só as janelas, nunca a conta. Por isso um número existente e um inexistente no mesmo estado recebem o mesmo valor (NFR2).

### Onde o limite entra no login

`auth-service.login` muda só no início e no fim:

```ts
const reservation = reserveLoginAttempt(accountNumber);  // antes de tudo
if (reservation.blocked) throw new TooManyLoginAttemptsError(reservation.retryAfterSeconds);
let outcome: "failure" | "success" | "error" = "error";
try { /* D3 como hoje: formato do número, conta, verify; em falha: outcome = "failure" */ }
finally { settleLoginAttempt(reservation.ticket, outcome); }
```

- A recusa vem antes de `findAccountByNumber` e de qualquer `verify` (FR3.3).
- `jsonBody` e `validateFields` continuam antes, no controlador: um corpo inválido recebe o 400 e não reserva nada (E1).

### Erro e resposta HTTP

- **Erro novo:** `TooManyLoginAttemptsError extends DomainError`, com o código `TOO_MANY_LOGIN_ATTEMPTS` e o campo `retryAfterSeconds`.
- **Tabela de status:** `HTTP_STATUS_BY_CODE` recebe `TOO_MANY_LOGIN_ATTEMPTS: 429`.
- **Cabeçalho:** o `errorHandler` de `src/app.ts` grava `Retry-After` quando o erro é desse tipo. `noStore` já é a primeira peça de `POST /session`, então a resposta leva `Cache-Control: no-store` (NFR1).
- **Sessão:** a 429 não chama nada de `session-service` nem grava `Set-Cookie` (E2).

## 2. Política de senha no cadastro (FR1, E3)

Novo módulo `src/services/password-policy.ts`, com a mesma regra em `public/password-rules.js`:

```ts
const ASCII_PUNCTUATION = /[!-\/:-@\[-`{-~]/;          // os 32 símbolos de U+0021 a U+007E
const FORBIDDEN = /[\p{Cc}\u2028\u2029]/u;
export function normalizePassword(p: string) { return p.normalize("NFC"); }
export function isValidRegistrationPassword(p: string): boolean {
  const n = normalizePassword(p);
  const length = [...n].length;                          // pontos de código, sem agrupar
  return length >= 12 && length <= 64 && ASCII_PUNCTUATION.test(n) && !FORBIDDEN.test(n);
}
```

- **Contagem de pontos de código:** `[...n]` percorre por ponto de código, não por unidade UTF-16. A interface usa a mesma expressão (FR1.1).
- **Espaço:** U+0020 está fora das faixas de pontuação. Ele é aceito e não conta como símbolo (FR1.2).
- **Sem `trim`:** a senha nunca passa por `trim` (FR1.5).
- **Cadastro (`account-creation-service`):**
  1. normaliza a senha e a confirmação;
  2. valida a senha normalizada;
  3. compara as duas normalizadas;
  4. só então calcula o hash da forma normalizada.

  A ordem de D8 não muda.
- **Mensagem:** a de FR1.7.

### Mesma regra nos dois lados

O servidor (TypeScript) e a interface (módulo ES sem build) não compartilham arquivo. A mesma expressão é escrita nos dois. Para que eles não se afastem, os testes dos dois lados usam a mesma tabela de casos:
- 11, 12, 64 e 65 caracteres;
- emoji simples;
- a família 👨‍👩‍👧, que conta 5;
- uma bandeira, que conta 2;
- uma letra acentuada em NFD;
- sem símbolo;
- só com espaço como "símbolo";
- com `¿` como único símbolo;
- com quebra de linha, `U+2028` e `U+2029`.

## 3. Senha no login (FR2, E4)

- `auth-service.login` deixa de usar `PASSWORD_PATTERN`. A senha recebida é normalizada em NFC e verificada:
  - contra o hash real, quando o número tem 8 dígitos e a conta existe;
  - contra o hash simulado, quando o número está fora do formato ou a conta não existe.
- A constante `FIXED_DUMMY_PASSWORD` sai. O texto verificado contra o hash simulado passa a ser a própria senha enviada, limitada pelos 100 kB do corpo.
- As três falhas continuam com a mesma resposta montada por `invalidCredentials()` (FR2.3).
- **Interface:** o formulário de login só confere se o campo não está vazio (FR2.4).

## 4. Nome do titular (FR4, E5)

- **Ordem no `account-creation-service`:**
  1. tamanho de 1 a 100 depois de `trim`, como hoje;
  2. `FORBIDDEN.test(input.holderName)` no texto **original**, antes do `trim`.
- **Por que no texto original:** o `trim` do JavaScript remove quebra de linha, tabulação, `U+2028` e `U+2029` das pontas. Checar só o texto já aparado deixaria passar `"Ana\n"`, e a regra pede a recusa em qualquer posição.
- **Nome só com caracteres recusados:** um nome como `"\n"` fica vazio depois do `trim` e recebe a mensagem de tamanho atual. Isso mantém a ordem de E5.
- **Recusa:** 400 `VALIDATION_ERROR` com a mensagem de FR4.2.
- **Interface:** `public/holder-name-rules.js` (novo) aplica a mesma expressão antes do envio, no popup E11.

## 5. O que nunca sai do servidor (NFR5)

- O módulo do limite não registra log. O número informado só existe como chave do mapa em memória.
- A recusa pelo limite passa pelo log atual do `errorHandler`: `Login recusado {"code":"TOO_MANY_LOGIN_ATTEMPTS"}`.
- Nenhuma mensagem de erro nova leva a senha, o nome enviado ou o número.

## Assumptions & Open Questions

- [assumption] O relógio do limite usa `Date.now`, como o de sessões. Um ajuste no relógio do sistema pode encurtar ou alongar uma janela. Isso é aceito numa simulação local.
- [assumption] A reserva pode fazer um login correto receber 429 enquanto 5 tentativas do mesmo número, ou 20 tentativas no total, ainda estão em andamento (ADR-001).
- [assumption] A tabela de casos de senha, igual nos dois lados, basta para manter a interface e o servidor alinhados, sem um arquivo compartilhado.
