# Star Bank: uso da API, exemplos de curl e interface

Este documento complementa o [README](../README.md). A especificação completa da API está em [`openapi.yaml`](openapi.yaml).

## Aplicação vazia: crie uma conta e entre

Ao iniciar, a aplicação **não tem nenhuma conta**: não há contas de exemplo, contas de demonstração nem senhas padrão. Os dados (contas, saldos, hashes de senha, sessões, transferências e chaves de idempotência) ficam só na memória do processo Node.js. Ao reiniciar o servidor, tudo volta ao vazio, e uma conta criada antes não consegue mais entrar.

1. Abra `http://127.0.0.1:3000/`. A tela inicial é o login.
2. Clique em **Não tem conta? Criar conta** e informe o nome do titular, o saldo inicial em reais, a senha e a confirmação da senha.
3. A tela mostra o **número da conta** (8 dígitos) e a agência `000-1` e volta ao login. Criar a conta **não abre sessão**.
4. Entre com o número da conta e a senha. Para testar transferências, crie pelo menos duas contas, uma de cada vez (use **Sair** entre elas).

### Regra da senha

Esta regra é **específica deste projeto acadêmico**, não um padrão do mercado, e vale só no **cadastro**. A senha tem de **12 a 64 caracteres** (contados depois da normalização Unicode NFC, um por ponto de código) e **pelo menos um símbolo de pontuação ASCII**, como `! ? . , @` ou `#`. Espaços e acentos são permitidos, mas o espaço não conta como símbolo. Caracteres de controle, como quebra de linha, não são aceitos. Maiúsculas e minúsculas fazem diferença. A confirmação precisa ser igual à senha. Use apenas senhas fictícias, por exemplo `frase de teste do caixa!`.

O **login** não aplica essa regra: ele normaliza o texto em NFC e confere com o hash da conta. Uma senha antiga de 14 letras ou números, por exemplo, continua entrando numa conta que já a tinha.

O nome do titular (`holderName`) também não pode ter caracteres de controle, como quebra de linha ou tabulação.

O servidor guarda só um hash Argon2id da senha (memória de 19 MiB, 2 iterações, paralelismo 1 e salt aleatório de 16 bytes). A senha, a confirmação e o hash nunca aparecem em respostas, logs ou mensagens de erro.

### Limite de tentativas de login

O `POST /session` tem um limite temporário, só na memória do processo: **5 falhas para o mesmo número de conta em 15 minutos** ou **20 falhas no total em 1 minuto**. Passado o limite, a resposta é `429` com `TOO_MANY_LOGIN_ATTEMPTS`, `Cache-Control: no-store` e `Retry-After` (segundos até o fim do bloqueio, no mínimo 1; quando os dois limites valem, o maior). Um corpo inválido continua recebendo `400` e não conta como falha. A `429` é igual para um número existente e para um inexistente, não cria nem apaga sessão e não envia `Set-Cookie`. Um login correto apaga a contagem do número. Reiniciar o servidor zera tudo.

### Sessão

- O servidor guarda a sessão e entrega ao navegador só um identificador aleatório de 256 bits, no cookie `sb_session` (`HttpOnly`, `SameSite=Strict`, `Path=/`). A interface não guarda senha nem identificador de sessão.
- A sessão expira depois de **15 minutos sem uso** e, de qualquer forma, **8 horas depois do login**.
- Só há **uma sessão ativa por conta**: um novo login na mesma conta encerra a anterior, que passa a receber `401`.
- **Sair** apaga a sessão no servidor e o cookie no navegador. O mesmo identificador não funciona mais.
- Uma conta **encerrada** ainda consegue entrar, em modo somente leitura (saldo e extrato).

> **Uso fora da máquina local:** o cookie não usa o atributo `Secure`, porque o acesso é por `http://127.0.0.1`. Se esta aplicação fosse exposta fora da máquina local, seria preciso servir por HTTPS e acrescentar `Secure` ao cookie.

**Todos os valores da API são inteiros em centavos** (`2500` são R$ 25,00). A API nunca usa números com vírgula ou ponto decimal.

## Endpoints

A especificação completa (corpos, respostas e códigos de erro de cada operação) está em [`openapi.yaml`](openapi.yaml), na versão 3.0.0. Você pode colar o conteúdo num visualizador OpenAPI, como o Swagger Editor online.

| Método e caminho                            | Sessão | O que faz                                                                                    | Sucesso |
| ------------------------------------------- | ------ | -------------------------------------------------------------------------------------------- | ------- |
| `POST /accounts`                            | não    | Cadastra uma conta (`holderName`, `initialBalanceCents`, `password`, `passwordConfirmation`) | 201     |
| `POST /session`                             | não    | Entra (`accountNumber`, `password`); devolve a conta e o cookie `sb_session`                 | 200     |
| `DELETE /session`                           | sim    | Sai; apaga a sessão e o cookie                                                               | 204     |
| `GET /me`                                   | sim    | Conta da sessão, com o saldo atual                                                           | 200     |
| `GET /me/transfers`                         | sim    | Extrato da conta da sessão, da mais recente para a mais antiga                               | 200     |
| `GET /me/transfers/{transferId}`            | sim    | Uma transferência de que a conta da sessão faz parte                                         | 200     |
| `POST /me/close`                            | sim    | Encerra a conta da sessão (só com saldo zero); sem corpo                                     | 200     |
| `GET /destination-accounts/{accountNumber}` | sim    | Titular e agência de um destino ativo, para a revisão                                        | 200     |
| `POST /transfers`                           | sim    | Transfere da conta da sessão (`toAccountNumber`, `amountCents`); exige `Idempotency-Key`     | 201     |

Respostas de conta (`AccountView`) trazem `accountNumber`, `agency` (sempre `"000-1"`), `holderName`, `balanceCents`, `openedOn` (`AAAA-MM-DD`), `status` (`"active"` ou `"closed"`) e `closedAt` (ISO 8601 UTC ou `null`). Respostas de transferência (`TransferView`) trazem `id`, `direction` (`"sent"` ou `"received"`, visto da conta da sessão), `amountCents`, `createdAt` e `counterparty` (`holderName`, `agency`, `accountNumber`). Nenhuma resposta mostra o UUID interno da conta. O extrato vem como `{ "items": [ ... ] }`.

Regras que valem para todas as rotas:

- **Origem só pela sessão:** a conta de origem de uma transferência é sempre a da sessão. Um campo de origem no corpo é recusado como campo não aceito.
- **Sem cache:** a resposta do login e de toda rota autenticada, inclusive as de erro e as `401`, leva `Cache-Control: no-store`. Toda `401 UNAUTHENTICATED` também apaga o cookie.
- **Corpo JSON:** as rotas com corpo (`POST /accounts`, `POST /session` e `POST /transfers`) exigem `Content-Type: application/json`; senão, `400 INVALID_JSON`. As rotas sem corpo ignoram um corpo enviado.
- **Rotas removidas:** `GET /accounts`, `GET /accounts/{id}`, `GET /accounts/{id}/transfers`, `POST /accounts/{id}/close`, `GET /transfers` e `GET /transfers/{id}` não existem mais e respondem `404 NOT_FOUND`, como qualquer rota desconhecida.
- **Login com resposta única:** número com formato inválido, número inexistente e senha errada dão a **mesma** `401 INVALID_CREDENTIALS`, com o mesmo corpo. Ordem das verificações do login: corpo (`400`, sem contar falha), limite de tentativas (`429`), número e senha (`401`, conta como falha) e sucesso (`200`).
- **Destino indisponível:** número de destino inexistente e conta encerrada dão a mesma `404 DESTINATION_UNAVAILABLE`.
- **Encerrar conta:** só com saldo zero; o encerramento é lógico (o saldo e o extrato continuam disponíveis). Uma conta encerrada não transfere, não encerra de novo e não é destino de transferência, mas o reenvio idempotente de uma transferência já concluída continua devolvendo a resposta original.
- **Idempotência:** `POST /transfers` exige `Idempotency-Key` (1 a 255 caracteres). A chave vale **por conta de origem**: a mesma chave de outra conta é uma chave nova.

### Erros

Todo erro tem o formato `{ "error": "mensagem", "code": "CODIGO" }`.

| Código                     | Status | Mensagem                                                                                  | Quando                                                       |
| -------------------------- | ------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `INVALID_JSON`             | 400    | O corpo da requisição precisa ser JSON válido, enviado com Content-Type application/json. | corpo ilegível ou sem `Content-Type: application/json`       |
| `VALIDATION_ERROR`         | 400    | (nomeia o campo)                                                                          | campo ausente, de tipo errado ou desconhecido                |
| `IDEMPOTENCY_KEY_REQUIRED` | 400    | O cabeçalho Idempotency-Key é obrigatório.                                                | `POST /transfers` sem o cabeçalho                            |
| `INVALID_ID`               | 400    | O id informado não é um UUID válido.                                                      | `transferId` que não é um UUID                               |
| `INVALID_AMOUNT`           | 400    | (explica a faixa)                                                                         | valor que não é um inteiro válido (zero, negativo, etc.)     |
| `INVALID_PASSWORD`         | 400    | A senha precisa ter de 12 a 64 caracteres e pelo menos um símbolo de pontuação, como ! ? . , @ ou #. | cadastro com a senha fora da regra                           |
| `PASSWORD_MISMATCH`        | 400    | A confirmação da senha é diferente da senha.                                              | cadastro com a confirmação diferente                         |
| `INVALID_ACCOUNT_NUMBER`   | 400    | Informe o número da conta com 8 dígitos.                                                  | busca de destino ou transferência com número inválido        |
| `UNAUTHENTICATED`          | 401    | Sua sessão terminou. Entre de novo.                                                       | rota protegida sem sessão válida                             |
| `INVALID_CREDENTIALS`      | 401    | Número da conta ou senha inválidos.                                                       | login, nos três casos de falha                               |
| `TOO_MANY_LOGIN_ATTEMPTS`  | 429    | Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.                      | login com o número ou o limite global travado (`Retry-After`) |
| `DESTINATION_UNAVAILABLE`  | 404    | Conta de destino indisponível.                                                            | destino inexistente ou encerrado                             |
| `TRANSFER_NOT_FOUND`       | 404    | Transferência não encontrada.                                                             | inexistente ou de outras contas                              |
| `NOT_FOUND`                | 404    | Rota não encontrada.                                                                      | rota inexistente, inclusive as removidas                     |
| `IDEMPOTENCY_KEY_CONFLICT` | 409    | Esta Idempotency-Key já foi usada em outra transferência com dados diferentes.            | a chave já foi usada com outros dados                        |
| `SAME_ACCOUNT`             | 422    | A conta de destino deve ser diferente da origem.                                          | origem e destino são a mesma conta                           |
| `INSUFFICIENT_BALANCE`     | 422    | Saldo insuficiente na conta de origem.                                                    | saldo da origem menor que o valor                            |
| `BALANCE_LIMIT_EXCEEDED`   | 422    | (cita o limite)                                                                           | o saldo do destino passaria de 9007199254740991 centavos     |
| `BALANCE_NOT_ZERO`         | 422    | A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.        | encerrar uma conta com saldo diferente de zero               |
| `ACCOUNT_ALREADY_CLOSED`   | 409    | Esta conta já está encerrada.                                                             | encerrar uma conta que já está encerrada                     |
| `ACCOUNT_CLOSED`           | 422    | A conta da sessão está encerrada. Ela só consulta saldo e extrato.                        | transferir ou buscar destino com a conta da sessão encerrada |
| `INTERNAL_ERROR`           | 500    | Erro interno do servidor.                                                                 | falha inesperada, sem detalhes internos na resposta          |

## Exemplos de curl

O roteiro abaixo cria duas contas fictícias, entra numa delas e transfere. Execute em ordem, com a aplicação recém-iniciada. Cada passo aparece em Bash e em PowerShell.

Observações:

- **Bash** usa `curl`. **PowerShell** usa `curl.exe` (no PowerShell, `curl` sozinho é um apelido de outro comando).
- No PowerShell, o JSON vai por entrada padrão (`'{...}' | curl.exe ... --data-binary '@-'`), o que funciona igual no Windows PowerShell 5.1 e no PowerShell 7.
- A sessão vai no cookie. `-c cookies.txt` guarda o cookie e `-b cookies.txt` o envia de volta. O arquivo `cookies.txt` é criado na pasta atual: apague-o ao terminar.
- O `-i` mostra a linha de status e os cabeçalhos antes do corpo.
- Os números das contas são sorteados: troque `NUMERO_DA_ANA` e `NUMERO_DO_BRUNO` pelos números que o cadastro devolver. Os `id` e `createdAt` mudam a cada execução.

### 1. Criar as contas da Ana (R$ 100,00) e do Bruno (R$ 50,00)

```bash
# Bash (10000 centavos = R$ 100,00)
curl -s -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" -d '{"holderName":"Ana","initialBalanceCents":10000,"password":"frase de teste do caixa!","passwordConfirmation":"frase de teste do caixa!"}'
# 5000 centavos = R$ 50,00
curl -s -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" -d '{"holderName":"Bruno","initialBalanceCents":5000,"password":"outra frase do caixa?","passwordConfirmation":"outra frase do caixa?"}'
```

```powershell
# PowerShell (10000 centavos = R$ 100,00)
'{"holderName":"Ana","initialBalanceCents":10000,"password":"frase de teste do caixa!","passwordConfirmation":"frase de teste do caixa!"}' | curl.exe -s -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" --data-binary '@-'
# 5000 centavos = R$ 50,00
'{"holderName":"Bruno","initialBalanceCents":5000,"password":"outra frase do caixa?","passwordConfirmation":"outra frase do caixa?"}' | curl.exe -s -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" --data-binary '@-'
```

Esperado: status `201` e a conta, **sem senha, sem hash e sem `Set-Cookie`**:

```json
{
  "accountNumber": "OITO_DIGITOS_SORTEADOS",
  "agency": "000-1",
  "holderName": "Ana",
  "balanceCents": 10000,
  "openedOn": "DATA_DE_HOJE",
  "status": "active",
  "closedAt": null
}
```

### 2. Entrar na conta da Ana

```bash
# Bash
curl -s -i -c cookies.txt -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" -d '{"accountNumber":"NUMERO_DA_ANA","password":"frase de teste do caixa!"}'
```

```powershell
# PowerShell
'{"accountNumber":"NUMERO_DA_ANA","password":"frase de teste do caixa!"}' | curl.exe -s -i -c cookies.txt -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" --data-binary '@-'
```

Esperado: status `200`, `Cache-Control: no-store`, o cabeçalho `Set-Cookie: sb_session=...; HttpOnly; SameSite=Strict; Path=/` e a conta no corpo.

#### Limite de tentativas (429)

Para ver o limite, mande a senha errada 5 vezes para o mesmo número de conta e tente de novo (a senha certa também é recusada enquanto o bloqueio vale):

```bash
# Bash: 6 tentativas seguidas; a última mostra a resposta completa
for i in 1 2 3 4 5; do curl -s -o /dev/null -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" -d '{"accountNumber":"NUMERO_DA_ANA","password":"senha errada!"}'; done
curl -s -i -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" -d '{"accountNumber":"NUMERO_DA_ANA","password":"frase de teste do caixa!"}'
```

```powershell
# PowerShell
1..5 | ForEach-Object { '{"accountNumber":"NUMERO_DA_ANA","password":"senha errada!"}' | curl.exe -s -o NUL -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" --data-binary '@-' }
'{"accountNumber":"NUMERO_DA_ANA","password":"frase de teste do caixa!"}' | curl.exe -s -i -X POST http://127.0.0.1:3000/session -H "Content-Type: application/json" --data-binary '@-'
```

Esperado: status `429`, `Cache-Control: no-store`, `Retry-After` com um valor próximo de `900` (segundos até o fim do bloqueio, no máximo 15 minutos), **sem** `Set-Cookie` e o corpo:

```json
{
  "error": "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.",
  "code": "TOO_MANY_LOGIN_ATTEMPTS"
}
```

Reiniciar o servidor zera a contagem.

### 3. Consultar a conta da sessão

```bash
# Bash
curl -s -i -b cookies.txt http://127.0.0.1:3000/me
```

```powershell
# PowerShell
curl.exe -s -i -b cookies.txt http://127.0.0.1:3000/me
```

Esperado: status `200` e `"balanceCents":10000`. Sem o `-b cookies.txt`, a resposta é `401` com `UNAUTHENTICATED`.

### 4. Buscar o titular do destino

```bash
# Bash
curl -s -i -b cookies.txt http://127.0.0.1:3000/destination-accounts/NUMERO_DO_BRUNO
```

```powershell
# PowerShell
curl.exe -s -i -b cookies.txt http://127.0.0.1:3000/destination-accounts/NUMERO_DO_BRUNO
```

Esperado: status `200` e `{"holderName":"Bruno","agency":"000-1","accountNumber":"NUMERO_DO_BRUNO"}`. Um número que não existe, ou de uma conta encerrada, dá `404` com `DESTINATION_UNAVAILABLE`.

### 5. Transferir R$ 25,00 de Ana para Bruno

Este exemplo usa a `Idempotency-Key` fixa `exemplo-ana-bruno-001`. O corpo não leva a conta de origem: ela vem da sessão.

```bash
# Bash (2500 centavos = R$ 25,00)
curl -s -i -b cookies.txt -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" -d '{"toAccountNumber":"NUMERO_DO_BRUNO","amountCents":2500}'
```

```powershell
# PowerShell (2500 centavos = R$ 25,00)
'{"toAccountNumber":"NUMERO_DO_BRUNO","amountCents":2500}' | curl.exe -s -i -b cookies.txt -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" --data-binary '@-'
```

Esperado: status `201` e a transferência, vista da Ana:

```json
{
  "id": "UUID_NOVO",
  "direction": "sent",
  "amountCents": 2500,
  "createdAt": "DATA_DE_AGORA",
  "counterparty": {
    "holderName": "Bruno",
    "agency": "000-1",
    "accountNumber": "NUMERO_DO_BRUNO"
  }
}
```

Saldos depois deste passo: **Ana 7500** e **Bruno 7500**.

### 6. Ver o extrato

```bash
# Bash
curl -s -i -b cookies.txt http://127.0.0.1:3000/me/transfers
```

```powershell
# PowerShell
curl.exe -s -i -b cookies.txt http://127.0.0.1:3000/me/transfers
```

Esperado: status `200` e `items` com **uma** transferência (a do passo 5, com `"direction":"sent"`). Para ver uma só, use `GET /me/transfers/ID_DA_TRANSFERENCIA`. Uma transferência de que a conta da sessão não faz parte dá a mesma `404 TRANSFER_NOT_FOUND` de uma inexistente.

### 7. Uma recusa: saldo insuficiente

```bash
# Bash (900000 centavos = R$ 9.000,00)
curl -s -i -b cookies.txt -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-002" -d '{"toAccountNumber":"NUMERO_DO_BRUNO","amountCents":900000}'
```

```powershell
# PowerShell (900000 centavos = R$ 9.000,00)
'{"toAccountNumber":"NUMERO_DO_BRUNO","amountCents":900000}' | curl.exe -s -i -b cookies.txt -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-002" --data-binary '@-'
```

Esperado: status `422` e o corpo:

```json
{
  "error": "Saldo insuficiente na conta de origem.",
  "code": "INSUFFICIENT_BALANCE"
}
```

Nada muda: os saldos continuam **Ana 7500** e **Bruno 7500**.

### 8. Encerrar a conta

A Ana ainda tem saldo, então não pode ser encerrada:

```bash
# Bash
curl -s -i -b cookies.txt -X POST http://127.0.0.1:3000/me/close
```

```powershell
# PowerShell
curl.exe -s -i -b cookies.txt -X POST http://127.0.0.1:3000/me/close
```

Esperado: status `422` e `BALANCE_NOT_ZERO`. Uma conta com saldo zero é encerrada com status `200` e `"status":"closed"`; repetir o pedido dá `409` com `ACCOUNT_ALREADY_CLOSED`. Depois de encerrada, a sessão continua em modo somente leitura: `GET /me` e `GET /me/transfers` funcionam, e uma transferência dá `422` com `ACCOUNT_CLOSED`.

### 9. Sair

```bash
# Bash
curl -s -i -b cookies.txt -X DELETE http://127.0.0.1:3000/session
```

```powershell
# PowerShell
curl.exe -s -i -b cookies.txt -X DELETE http://127.0.0.1:3000/session
```

Esperado: status `204`, sem corpo, e um `Set-Cookie` que apaga o cookie (`Max-Age=0`). Usar o mesmo `cookies.txt` de novo, num `GET /me`, dá `401` com `UNAUTHENTICATED`. Apague o arquivo `cookies.txt` ao terminar.

## Idempotência

`POST /transfers` exige o cabeçalho `Idempotency-Key` (texto de 1 a 255 caracteres). Cada chave corresponde a **exatamente uma** transferência **por conta de origem**. Assim, repetir o pedido depois de uma falha de comunicação não transfere duas vezes. Faça estes passos depois do roteiro acima, ainda com a sessão da Ana (se ela já saiu, entre de novo no passo 2).

### A. Reenvio idêntico (mesma chave, mesmos dados)

Repita **exatamente** o comando do passo 5.

Esperado: o **mesmo** status `201` e o **mesmo corpo** (mesmo `id` e mesmo `createdAt`). Nenhuma transferência nova é criada e os saldos não mudam.

### B. Mesma chave com outro valor

```bash
# Bash (2600 centavos = R$ 26,00)
curl -s -i -b cookies.txt -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" -d '{"toAccountNumber":"NUMERO_DO_BRUNO","amountCents":2600}'
```

```powershell
# PowerShell (2600 centavos = R$ 26,00)
'{"toAccountNumber":"NUMERO_DO_BRUNO","amountCents":2600}' | curl.exe -s -i -b cookies.txt -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" --data-binary '@-'
```

Esperado: status `409` e o corpo:

```json
{
  "error": "Esta Idempotency-Key já foi usada em outra transferência com dados diferentes.",
  "code": "IDEMPOTENCY_KEY_CONFLICT"
}
```

Conferindo `GET /me/transfers`, continua **uma** transferência com essa chave.

## Interface web

Com a aplicação rodando, abra `http://127.0.0.1:3000/` no navegador. A página é servida no mesmo endereço da API, sem CORS. As telas são:

- **Login:** número da conta, senha (com botão para mostrar ou ocultar), agência `000-1` e o link **Não tem conta? Criar conta**.
- **Cadastro:** nome, saldo inicial, senha e confirmação; a agência e a data de abertura aparecem como informação.
- **Menu, saldo e extrato:** só da conta da sessão. **Sair** apaga a sessão.
- **Transferência:** informe o número da conta de destino (a agência `000-1` é fixa) e o valor. A revisão mostra a origem, o titular do destino, a agência, o número da conta de destino e o valor; **Confirmar** envia e **Cancelar** volta ao formulário.
- **Encerrar conta:** só a conta da sessão, só com saldo zero, depois de uma confirmação. Depois de encerrada, a sessão continua em modo somente leitura.

Se a sessão terminar (15 minutos sem uso, 8 horas no total, saída em outra aba ou novo login da mesma conta), a interface volta ao login com a mensagem "Sua sessão terminou. Entre de novo."

Na interface, os valores são digitados **em reais**, no formato brasileiro (por exemplo `123,45`), e a página os converte para centavos antes de chamar a API. Valores com formato inválido são recusados na própria página.

Foi pensada para as versões atuais do Chrome, do Firefox e do Edge, e pode ser usada só pelo teclado.

## Console do servidor

O terminal onde a aplicação roda mostra só linhas de campos fechados, sem senha, hash, sessão, `Idempotency-Key`, número de conta nem UUID de conta:

```text
Transferência concluída {"id":"UUID_DA_TRANSFERENCIA","amountCents":2500}
Transferência recusada {"code":"INSUFFICIENT_BALANCE","amountCents":900000}
Cadastro recusado {"code":"PASSWORD_MISMATCH"}
Login recusado {"code":"INVALID_CREDENTIALS"}
Login recusado {"code":"TOO_MANY_LOGIN_ATTEMPTS"}
```

Um erro inesperado (500) grava só `code`, `name` e as linhas de pilha, sem a mensagem do erro. Cadastro, login e saída com sucesso não geram log.

## Observações

- Um id com codificação percentual inválida no caminho (por exemplo `/me/transfers/%zz`) é recusado antes de chegar à API e recebe `404` com `NOT_FOUND`, como as rotas inexistentes.
