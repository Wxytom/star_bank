# API de Transferências Bancárias Simulada

> **Aviso:** este projeto é uma **simulação acadêmica local**. As contas e as transferências são fictícias, não há dinheiro real, não há integração com banco real e **não há login** nesta versão. Tudo roda só na sua máquina.

A API cria contas fictícias, consulta saldos e faz transferências entre contas, com `Idempotency-Key` para que um reenvio não duplique a transferência. Uma interface web simples, servida no mesmo endereço, usa a mesma API.

## Requisitos

- Node.js 22 ou mais novo
- npm (já vem com o Node.js)

## Instalar e rodar

Na pasta do projeto:

```bash
npm install
npm run dev
```

O terminal mostra `Servidor escutando em http://127.0.0.1:3000`. A API responde em `http://127.0.0.1:3000`.

Para rodar a versão compilada, em vez de `npm run dev`:

```bash
npm run build
npm start
```

Pontos importantes:

- A aplicação escuta **só em `127.0.0.1`**, ou seja, só a sua máquina a alcança.
- A porta padrão é `3000`. Para usar outra, defina `PORT` (um inteiro de 1 a 65535):

  ```bash
  # Bash
  PORT=4000 npm run dev
  ```

  ```powershell
  # PowerShell
  $env:PORT = 4000
  npm run dev
  ```

  Com outra porta, troque `3000` pelo número escolhido em todos os exemplos abaixo.

- Os dados ficam **em memória**. Ao reiniciar a aplicação, tudo volta às três contas de exemplo.

## Contas de exemplo

Toda vez que a aplicação inicia, estas contas existem, com os mesmos UUIDs:

| Titular    | UUID                                   | Saldo inicial (centavos) | Em reais    |
| ---------- | -------------------------------------- | -----------------------: | ----------- |
| Ana Souza  | `3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01` |                 `100000` | R$ 1.000,00 |
| Bruno Lima | `3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02` |                  `50000` | R$ 500,00   |
| Carla Dias | `3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03` |                      `0` | R$ 0,00     |

**Todos os valores da API são inteiros em centavos** (`2500` são R$ 25,00). A API nunca usa números com vírgula ou ponto decimal.

## Endpoints

A especificação completa (corpos, respostas e códigos de erro de cada operação) está em [`docs/openapi.yaml`](docs/openapi.yaml). Você pode colar o conteúdo num visualizador OpenAPI, como o Swagger Editor online.

| Método e caminho               | O que faz                                                     | Sucesso |
| ------------------------------ | ------------------------------------------------------------- | ------- |
| `GET /accounts`                | Lista todas as contas com o saldo                             | 200     |
| `POST /accounts`               | Cria uma conta fictícia (`holderName`, `initialBalanceCents`) | 201     |
| `GET /accounts/{id}`           | Consulta uma conta com o saldo atual                          | 200     |
| `GET /accounts/{id}/transfers` | Lista as transferências de uma conta, como origem ou destino  | 200     |
| `POST /accounts/{id}/close`    | Encerra a conta (só com saldo zero); sem corpo                | 200     |
| `GET /transfers`               | Lista todas as transferências concluídas                      | 200     |
| `POST /transfers`              | Faz uma transferência; exige o cabeçalho `Idempotency-Key`    | 201     |
| `GET /transfers/{id}`          | Busca uma transferência pelo id                               | 200     |

As listas vêm como `{ "items": [ ... ] }`, da mais recente para a mais antiga nas transferências.

Toda conta tem os campos `status` (`"active"` ou `"closed"`) e `closedAt` (data do encerramento em ISO 8601 UTC, ou `null` enquanto a conta está ativa). O encerramento é lógico: a conta não é apagada, e o saldo e o extrato dela continuam disponíveis.

**Encerrar conta:** `POST /accounts/{id}/close` só funciona com saldo igual a zero (senão, `422` `BALANCE_NOT_ZERO`) e uma conta já encerrada recebe `409` `ACCOUNT_ALREADY_CLOSED`. Uma conta encerrada não pode ser origem nem destino de transferência (`422` `ACCOUNT_CLOSED`), mas o reenvio idempotente de uma transferência já concluída continua devolvendo a resposta original.

Todo erro tem o formato `{ "error": "mensagem", "code": "CODIGO" }`. Os códigos principais:

| Código                     | Status | Quando                                                   |
| -------------------------- | ------ | -------------------------------------------------------- |
| `INVALID_JSON`             | 400    | o corpo não é um JSON válido                             |
| `VALIDATION_ERROR`         | 400    | campo ausente, de tipo errado ou desconhecido            |
| `IDEMPOTENCY_KEY_REQUIRED` | 400    | `POST /transfers` sem o cabeçalho `Idempotency-Key`      |
| `INVALID_ID`               | 400    | id que não é um UUID                                     |
| `INVALID_AMOUNT`           | 400    | valor que não é um inteiro válido (zero, negativo, etc.) |
| `ACCOUNT_NOT_FOUND`        | 404    | a conta não existe                                       |
| `TRANSFER_NOT_FOUND`       | 404    | a transferência não existe                               |
| `NOT_FOUND`                | 404    | rota inexistente                                         |
| `IDEMPOTENCY_KEY_CONFLICT` | 409    | a chave já foi usada com outros dados                    |
| `SAME_ACCOUNT`             | 422    | origem e destino são a mesma conta                       |
| `INSUFFICIENT_BALANCE`     | 422    | saldo da origem menor que o valor                        |
| `BALANCE_LIMIT_EXCEEDED`   | 422    | o saldo do destino passaria de 9007199254740991 centavos |
| `BALANCE_NOT_ZERO`         | 422    | encerrar uma conta com saldo diferente de zero           |
| `ACCOUNT_ALREADY_CLOSED`   | 409    | encerrar uma conta que já está encerrada                 |
| `ACCOUNT_CLOSED`           | 422    | transferência com origem ou destino encerrado            |
| `INTERNAL_ERROR`           | 500    | falha inesperada, sem detalhes internos na resposta      |

## Exemplos de curl

O roteiro abaixo foi feito para ser executado **em ordem, com a aplicação recém-iniciada** (`npm run dev`), porque os saldos e as listas de cada passo dependem dos passos anteriores. Cada passo aparece em Bash e em PowerShell.

Observações sobre os blocos:

- **Bash** usa `curl`. **PowerShell** usa `curl.exe` (no PowerShell, `curl` sozinho é um apelido de outro comando).
- No PowerShell, o JSON vai por entrada padrão (`'{...}' | curl.exe ... --data-binary '@-'`), o que funciona igual no Windows PowerShell 5.1 e no PowerShell 7.
- O `-i` mostra a linha de status e os cabeçalhos antes do corpo. O corpo vem numa linha só; abaixo mostramos só o trecho que importa.
- Os `id` e `createdAt` das contas e transferências criadas mudam a cada execução; os das contas de exemplo não mudam.

### 1. Listar as contas

```bash
# Bash
curl -s -i http://127.0.0.1:3000/accounts
```

```powershell
# PowerShell
curl.exe -s -i http://127.0.0.1:3000/accounts
```

Esperado: status `200`, e `items` com três contas, em ordem: Ana Souza (`balanceCents` 100000), Bruno Lima (50000) e Carla Dias (0).

```json
{
  "items": [
    {
      "id": "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01",
      "holderName": "Ana Souza",
      "balanceCents": 100000,
      "createdAt": "2026-01-01T00:00:00.000Z",
      "status": "active",
      "closedAt": null
    },
    "..."
  ]
}
```

### 2. Consultar a conta da Ana

```bash
# Bash
curl -s -i http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01
```

```powershell
# PowerShell
curl.exe -s -i http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01
```

Esperado: status `200` e `"holderName":"Ana Souza"` com `"balanceCents":100000`.

### 3. Criar uma conta

```bash
# Bash (saldo inicial de 1000 centavos = R$ 10,00)
curl -s -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" -d '{"holderName":"Teste Docs","initialBalanceCents":1000}'
```

```powershell
# PowerShell (saldo inicial de 1000 centavos = R$ 10,00)
'{"holderName":"Teste Docs","initialBalanceCents":1000}' | curl.exe -s -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" --data-binary '@-'
```

Esperado: status `201` e a conta nova, com um UUID novo no `id`:

```json
{
  "id": "<UUID novo>",
  "holderName": "Teste Docs",
  "balanceCents": 1000,
  "createdAt": "<data de agora>"
}
```

### 4. Transferir R$ 25,00 de Ana para Bruno

Este exemplo usa a `Idempotency-Key` fixa `exemplo-ana-bruno-001`.

```bash
# Bash (2500 centavos = R$ 25,00)
curl -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" -d '{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","amountCents":2500}'
```

```powershell
# PowerShell (2500 centavos = R$ 25,00)
'{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","amountCents":2500}' | curl.exe -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" --data-binary '@-'
```

Esperado: status `201` e a transferência, com um `id` novo:

```json
{
  "id": "<UUID novo>",
  "fromAccountId": "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01",
  "toAccountId": "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02",
  "amountCents": 2500,
  "createdAt": "<data de agora>"
}
```

Saldos depois deste passo: **Ana 97500**, **Bruno 52500**, **Carla 0**.

Guarde o `id` da resposta para o passo seguinte:

```bash
# Bash: copie o id da resposta (ou use jq, se estiver instalado)
TRANSFER_ID="<id da resposta>"
# Com jq, tudo de uma vez (sem repetir o passo 4 depois):
# TRANSFER_ID=$(curl -s -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-ana-bruno-001" -d '{...}' | jq -r .id)
```

```powershell
# PowerShell: copie o id da resposta
$TransferId = "<id da resposta>"
# Ou, no lugar do curl.exe do passo 4, com Invoke-RestMethod:
# $r = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/transfers -ContentType "application/json" -Headers @{ "Idempotency-Key" = "exemplo-ana-bruno-001" } -Body '{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","amountCents":2500}'
# $TransferId = $r.id
```

### 5. Buscar a transferência pelo id

```bash
# Bash
curl -s -i http://127.0.0.1:3000/transfers/$TRANSFER_ID
```

```powershell
# PowerShell
curl.exe -s -i "http://127.0.0.1:3000/transfers/$TransferId"
```

Esperado: status `200` e o mesmo corpo do passo 4 (`"amountCents":2500`, mesmo `id`). Se a variável ficar com o texto `<id da resposta>`, a resposta é 400 `INVALID_ID`: troque pelo `id` real.

### 6. Ver o histórico do Bruno

```bash
# Bash
curl -s -i http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02/transfers
```

```powershell
# PowerShell
curl.exe -s -i http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02/transfers
```

Esperado: status `200` e `items` com **uma** transferência, a do passo 4 (Bruno é o destino).

### 7. Listar todas as transferências

```bash
# Bash
curl -s -i http://127.0.0.1:3000/transfers
```

```powershell
# PowerShell
curl.exe -s -i http://127.0.0.1:3000/transfers
```

Esperado: status `200` e `items` com **uma** transferência (`"amountCents":2500`).

### 8. Uma recusa: Carla não tem saldo

Carla tem saldo `0`, então não consegue transferir. A chave deste passo é `exemplo-carla-ana-001`.

```bash
# Bash (1000 centavos = R$ 10,00)
curl -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-carla-ana-001" -d '{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01","amountCents":1000}'
```

```powershell
# PowerShell (1000 centavos = R$ 10,00)
'{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01","amountCents":1000}' | curl.exe -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-carla-ana-001" --data-binary '@-'
```

Esperado: status `422` e o corpo:

```json
{
  "error": "Saldo insuficiente na conta de origem.",
  "code": "INSUFFICIENT_BALANCE"
}
```

Nada muda: os saldos continuam **Ana 97500**, **Bruno 52500**, **Carla 0**, e a recusa não aparece nas listas de transferências.

### 9. Encerrar uma conta

Ana ainda tem saldo, então não pode ser encerrada. Este passo não muda nada.

```bash
# Bash
curl -s -i -X POST http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01/close
```

```powershell
# PowerShell
curl.exe -s -i -X POST http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01/close
```

Esperado: status `422` e o corpo:

```json
{
  "error": "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.",
  "code": "BALANCE_NOT_ZERO"
}
```

Para encerrar com sucesso, crie uma conta com saldo inicial `0` (como no passo 3, com `"initialBalanceCents":0`) e use o `id` dela no lugar de `<id da conta>`. As contas de exemplo ficam como estão para não atrapalhar o roteiro de idempotência abaixo.

```bash
# Bash
curl -s -i -X POST http://127.0.0.1:3000/accounts/<id da conta>/close
```

```powershell
# PowerShell
curl.exe -s -i -X POST http://127.0.0.1:3000/accounts/<id da conta>/close
```

Esperado: status `200` e a conta com `"status": "closed"` e `closedAt` preenchido. Repetir o mesmo pedido devolve `409` com `ACCOUNT_ALREADY_CLOSED`, e uma transferência para essa conta devolve `422` com `ACCOUNT_CLOSED`.

## Idempotência

`POST /transfers` exige o cabeçalho `Idempotency-Key` (texto de 1 a 255 caracteres). Cada chave corresponde a **exatamente uma** transferência. Assim, repetir o pedido depois de uma falha de comunicação não transfere duas vezes.

Rode estes passos **depois do roteiro acima**, na mesma aplicação. Numa aplicação recém-iniciada, sem o roteiro, os saldos esperados no fim são Ana 100000, Bruno 49000 e Carla 1000, e o passo D lista só uma transferência. Eles usam outra chave fixa, `exemplo-idempotencia-001`, e transferem R$ 10,00 de Bruno para Carla.

### A. Primeiro envio

```bash
# Bash (1000 centavos = R$ 10,00)
curl -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-idempotencia-001" -d '{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03","amountCents":1000}'
```

```powershell
# PowerShell (1000 centavos = R$ 10,00)
'{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03","amountCents":1000}' | curl.exe -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-idempotencia-001" --data-binary '@-'
```

Esperado: status `201` e uma transferência nova de `"amountCents":1000`. Saldos: **Ana 97500**, **Bruno 51500**, **Carla 1000**.

### B. Reenvio idêntico (mesma chave, mesmos dados)

Repita **exatamente** o comando do passo A.

Esperado: o **mesmo** status `201` e o **mesmo corpo** (mesmo `id` e mesmo `createdAt`). Nenhuma transferência nova é criada e os saldos não mudam: **Ana 97500**, **Bruno 51500**, **Carla 1000**.

### C. Mesma chave com outro valor

```bash
# Bash (2000 centavos = R$ 20,00)
curl -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-idempotencia-001" -d '{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03","amountCents":2000}'
```

```powershell
# PowerShell (2000 centavos = R$ 20,00)
'{"fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03","amountCents":2000}' | curl.exe -s -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: exemplo-idempotencia-001" --data-binary '@-'
```

Esperado: status `409` e o corpo:

```json
{
  "error": "Esta Idempotency-Key já foi usada em outra transferência com dados diferentes.",
  "code": "IDEMPOTENCY_KEY_CONFLICT"
}
```

### D. Conferir que só uma transferência foi criada com essa chave

```bash
# Bash
curl -s -i http://127.0.0.1:3000/transfers
```

```powershell
# PowerShell
curl.exe -s -i http://127.0.0.1:3000/transfers
```

Esperado: status `200` e `items` com **duas** transferências: a de Bruno para Carla de `1000` (da chave `exemplo-idempotencia-001`, primeira da lista, por ser a mais recente) e a de Ana para Bruno de `2500` do roteiro. Só **uma** delas tem a chave de idempotência deste exemplo, mesmo depois do reenvio e do conflito.

## Interface web

Com a aplicação rodando, abra [http://127.0.0.1:3000/](http://127.0.0.1:3000/) no navegador. A página é servida no mesmo endereço da API, e tem as seções:

- **Contas:** lista as contas com o saldo e permite criar uma conta.
- **Transferência:** escolha a conta de origem e a de destino e informe o valor.
- **Histórico:** mostra as transferências de uma conta escolhida.

Na interface, os valores são digitados **em reais**, no formato brasileiro (por exemplo `123,45`), e a página os converte para centavos antes de chamar a API. Valores com formato inválido são recusados na própria página.

Foi pensada para as versões atuais do Chrome, do Firefox e do Edge, e pode ser usada só pelo teclado.

## Console do servidor

O terminal onde a aplicação roda mostra uma linha para cada transferência concluída, sem a `Idempotency-Key`. Depois do passo 4 do roteiro, aparece:

```text
Transferência concluída {"id":"<UUID da transferência>","fromAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01","toAccountId":"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02","amountCents":2500}
```

As transferências recusadas também aparecem no terminal, como `Transferência recusada {"code":"INSUFFICIENT_BALANCE",...}`.

## Testes opcionais

Os testes são **opcionais**: simples, unitários, e servem de exemplo das regras de negócio. Não há cobertura mínima, não há testes de integração HTTP e não há CI. A validação principal é manual, com curl ou Postman, como no roteiro acima.

Da raiz do projeto, depois de `npm install`:

```bash
# U1: contas de exemplo e transferências
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts

# U2: criação de contas
node --import tsx --test src/services/account-creation-service.test.ts

# U3: busca e histórico
node --import tsx --test src/services/history-service.test.ts

# U4: regras da interface web (conversão de valores e Idempotency-Key)
node --test "tests/web/*.test.js"
```

Para o roteiro de 100 envios simultâneos, com a aplicação já rodando em **outro terminal**:

```bash
npm run check:concurrency
```

Ele usa a porta `3000`, ou a definida em `PORT`. Outros comandos úteis: `npm run lint` e `npx prettier --check .`.

## Observações

- Um id com codificação percentual inválida no caminho (por exemplo `/transfers/%zz`) é recusado antes de chegar à API e recebe `404` com `NOT_FOUND`, como as rotas inexistentes.#   s t a r _ b a n k  
 