# Regras de Negócio — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.4, FR1.5, FR1.7, FR2.1 a FR2.9, FR3.1 a FR3.5, FR4.1, FR4.4, FR5.1 a FR5.5, FR6.1 a FR6.3, FR7.1, NFR1, NFR3, NFR4, NFR5, NFR8
- [stories](../../../inception/user-stories/stories.md): critérios das histórias atribuídas a U1
- [contract-summary](../../../inception/contract-design/contract-summary.md): ordem de FR2.9, tabela de erros, `u1-http-shared`, C4, C5 e C6
- [components](../../../inception/domain-design/components.md): divisão entre HttpApi, Accounts e Transfers
- Respostas Q1 a Q5 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5]

## Regras (fonte de verdade)

```yaml
rules:
  # BR1 - Contas
  - id: BR1.1
    statement: Ao iniciar, a aplicação carrega as três contas de exemplo, com UUIDs fixos e o mesmo createdAt fixo.
    category: policy
    applies_to: Account
    trigger: início da aplicação
    logic: >
      Carregar Ana Souza (100000), Bruno Lima (50000) e Carla Dias (0) com os UUIDs e o createdAt
      de entities.md. Os dados ficam só em memória; ao reiniciar, contas e transferências criadas
      somem e só as contas de exemplo voltam, com os saldos iniciais. Nada é buscado fora da máquina.
    violation: não se aplica
    source: FR6.1, FR6.2, FR6.3, NFR1
  - id: BR1.2
    statement: A listagem de contas segue createdAt crescente e, em empate, o UUID crescente.
    category: calculation
    applies_to: Account
    trigger: GET /accounts
    logic: >
      Ordenar todas as contas por createdAt crescente; em empate, comparar os UUIDs como texto em
      minúsculas, em ordem crescente. Devolver todas, sem paginação, dentro de items.
    violation: não se aplica
    source: FR1.4
  - id: BR1.3
    statement: A consulta de conta valida o formato do UUID do caminho e a existência da conta.
    category: validation
    applies_to: Account
    trigger: GET /accounts/{id}
    logic: >
      SE o id do caminho não tem o formato 8-4-4-4-12 em hexadecimal ENTÃO 400 INVALID_ID.
      SE tem o formato mas não existe conta com ele ENTÃO 404 ACCOUNT_NOT_FOUND.
      SENÃO 200 com a conta e o saldo atual.
    violation: 400 INVALID_ID ou 404 ACCOUNT_NOT_FOUND
    source: FR1.5, FR1.7
  - id: BR1.4
    statement: Débito e crédito nunca deixam um saldo negativo nem acima do limite seguro.
    category: constraint
    applies_to: Account
    trigger: débito e crédito dentro da transferência
    logic: >
      O débito só acontece se o saldo da origem for maior ou igual ao valor. O crédito só acontece
      se o saldo do destino mais o valor for no máximo 9007199254740991.
    violation: a transferência é recusada antes de qualquer alteração (BR2.9 e BR2.10)
    source: FR2.4, FR2.6, NFR3

  # BR2 - Transferências
  - id: BR2.1
    statement: O corpo de POST /transfers precisa ser JSON válido, enviado com Content-Type application/json.
    category: validation
    applies_to: pedido de transferência
    trigger: passo 1 de FR2.9
    logic: >
      SE falta o cabeçalho Content-Type application/json OU o corpo não é JSON válido ENTÃO 400
      INVALID_JSON, com mensagem dizendo que o corpo precisa ser JSON.
    violation: 400 INVALID_JSON
    source: FR5.2, FR2.9
  - id: BR2.2
    statement: O corpo tem exatamente fromAccountId (texto), toAccountId (texto) e amountCents (número JSON).
    category: validation
    applies_to: pedido de transferência
    trigger: passo 2 de FR2.9
    logic: >
      SE o corpo não é um objeto, OU falta um desses campos, OU um deles tem tipo errado, OU há um
      campo a mais ENTÃO 400 VALIDATION_ERROR, com a mensagem nomeando o primeiro campo com
      problema. Um amountCents em texto, como "100", cai aqui.
    violation: 400 VALIDATION_ERROR
    source: FR5.3, FR2.2, FR2.9
  - id: BR2.3
    statement: O cabeçalho Idempotency-Key é obrigatório e tem de 1 a 255 caracteres.
    category: validation
    applies_to: pedido de transferência
    trigger: passo 3 de FR2.9
    logic: >
      SE o cabeçalho falta ENTÃO 400 IDEMPOTENCY_KEY_REQUIRED.
      SE está vazio ou tem mais de 255 caracteres ENTÃO 400 VALIDATION_ERROR.
    violation: 400 IDEMPOTENCY_KEY_REQUIRED ou 400 VALIDATION_ERROR
    source: FR3.1, FR3.2, FR2.9
  - id: BR2.4
    statement: Uma chave já ligada a uma transferência concluída devolve a resposta original ou é recusada como conflito.
    category: policy
    applies_to: IdempotencyRecord
    trigger: passo 4 de FR2.9
    logic: >
      SE a chave existe E fromAccountId, toAccountId e amountCents são iguais aos guardados ENTÃO
      devolver 201 com o mesmo corpo da transferência original, sem revalidar IDs, contas nem
      saldo, sem criar transferência e sem alterar saldos.
      SE a chave existe E algum desses dados é diferente ENTÃO 409 IDEMPOTENCY_KEY_CONFLICT, sem
      criar transferência nem alterar saldos.
      SE a chave não existe ENTÃO seguir para o passo 5.
    violation: 409 IDEMPOTENCY_KEY_CONFLICT
    source: FR3.3, FR3.4, FR2.9
  - id: BR2.5
    statement: Para uma chave nova, fromAccountId e toAccountId precisam ter o formato de UUID.
    category: validation
    applies_to: pedido de transferência
    trigger: passo 5 de FR2.9 (primeira verificação)
    logic: SE algum dos dois não tem o formato 8-4-4-4-12 em hexadecimal ENTÃO 400 INVALID_ID.
    violation: 400 INVALID_ID
    source: FR1.7, FR2.9
  - id: BR2.6
    statement: As duas contas precisam existir.
    category: validation
    applies_to: pedido de transferência
    trigger: passo 5 de FR2.9 (depois de BR2.5)
    logic: SE a origem ou o destino não existe ENTÃO 404 ACCOUNT_NOT_FOUND.
    violation: 404 ACCOUNT_NOT_FOUND
    source: FR2.5, FR2.9
  - id: BR2.7
    statement: A origem precisa ser diferente do destino.
    category: validation
    applies_to: pedido de transferência
    trigger: passo 5 de FR2.9 (depois de BR2.6)
    logic: SE fromAccountId é igual a toAccountId ENTÃO 422 SAME_ACCOUNT.
    violation: 422 SAME_ACCOUNT
    source: FR2.3, FR2.9
  - id: BR2.8
    statement: O valor precisa ser um inteiro maior que zero e no máximo o limite seguro.
    category: validation
    applies_to: pedido de transferência
    trigger: passo 5 de FR2.9 (depois de BR2.7)
    logic: SE amountCents não é inteiro, OU é zero ou negativo, OU passa de 9007199254740991 ENTÃO 400 INVALID_AMOUNT.
    violation: 400 INVALID_AMOUNT
    source: FR2.2, FR2.9
  - id: BR2.9
    statement: O saldo da origem precisa cobrir o valor.
    category: validation
    applies_to: Account
    trigger: passo 5 de FR2.9 (depois de BR2.8)
    logic: SE o saldo da origem é menor que amountCents ENTÃO 422 INSUFFICIENT_BALANCE.
    violation: 422 INSUFFICIENT_BALANCE
    source: FR2.4, FR2.9
  - id: BR2.10
    statement: O crédito não pode deixar o destino acima do limite seguro.
    category: validation
    applies_to: Account
    trigger: passo 5 de FR2.9 (última verificação)
    logic: SE saldo do destino mais amountCents passa de 9007199254740991 ENTÃO 422 BALANCE_LIMIT_EXCEEDED.
    violation: 422 BALANCE_LIMIT_EXCEEDED
    source: FR2.6, FR2.9
  - id: BR2.11
    statement: As verificações seguem sempre a ordem de FR2.9, e vale o erro da primeira que falhar.
    category: policy
    applies_to: pedido de transferência
    trigger: todo POST /transfers
    logic: >
      Ordem: BR2.1, BR2.2, BR2.3, BR2.4, BR2.5, BR2.6, BR2.7, BR2.8, BR2.9, BR2.10 e, só então,
      BR2.12. Ao primeiro erro, responder com ele e parar.
    violation: o erro da primeira verificação que falhar
    source: FR2.9
  - id: BR2.12
    statement: Débito, crédito, registro da transferência e ligação da chave acontecem juntos, num único trecho sem pausas.
    category: constraint
    applies_to: Account, Transfer, IdempotencyRecord
    trigger: passo 6 de FR2.9
    logic: >
      Num único trecho síncrono, sem nenhuma espera no meio: rechecar BR2.9 e BR2.10 com os saldos
      atuais, debitar a origem, creditar o destino, criar a Transfer com novo UUID, createdAt real e
      o próximo insertionOrder, e criar o IdempotencyRecord. Responder 201 com a transferência.
      Nenhuma outra operação vê um estado com só o débito ou só o crédito feito.
    violation: não se aplica
    source: FR2.1, FR2.7, NFR4
  - id: BR2.13
    statement: Uma tentativa recusada não altera nada e não registra a chave.
    category: policy
    applies_to: pedido de transferência
    trigger: qualquer recusa de BR2.1 a BR2.10
    logic: >
      Nenhum saldo muda, nenhuma Transfer é criada e nenhum IdempotencyRecord é criado. A chave
      continua livre para um novo pedido, com os mesmos dados ou com dados corrigidos.
    violation: não se aplica
    source: FR2.8, FR3.5

  # BR3 - Histórico
  - id: BR3.1
    statement: A listagem de transferências mostra só as concluídas, da mais recente para a mais antiga, com desempate pela inserção mais recente.
    category: calculation
    applies_to: Transfer
    trigger: GET /transfers
    logic: >
      Ordenar por createdAt decrescente; em empate, por insertionOrder decrescente. Devolver todas,
      sem paginação, dentro de items. Tentativas recusadas nunca aparecem, porque não viram Transfer.
    violation: não se aplica
    source: FR4.1, FR4.4
  - id: BR3.2
    statement: O insertionOrder cresce de 1 em 1 a cada transferência concluída e não sai da aplicação.
    category: calculation
    applies_to: Transfer
    trigger: BR2.12
    logic: O próximo insertionOrder é o maior já usado mais 1; começa em 1 a cada início da aplicação.
    violation: não se aplica
    source: FR4.4

  # BR4 - HTTP, erros e registro
  - id: BR4.1
    statement: Toda resposta da API é JSON, e todo erro usa o corpo { error, code }.
    category: policy
    applies_to: todas as respostas da API
    trigger: toda resposta de /accounts e /transfers
    logic: >
      Content-Type application/json. Em erro, error é uma mensagem em português e code é um dos
      códigos da tabela de erros do contrato, com o status HTTP dessa tabela.
    violation: não se aplica
    source: FR5.1, NFR5
  - id: BR4.2
    statement: Um caminho que não é da API nem é um arquivo de public/ recebe 404 NOT_FOUND.
    category: policy
    applies_to: roteamento
    trigger: qualquer pedido
    logic: >
      Tratar primeiro os caminhos da API; depois procurar um arquivo em public/; SENÃO 404
      NOT_FOUND no formato { error, code }, com qualquer método.
    violation: 404 NOT_FOUND
    source: FR5.4
  - id: BR4.3
    statement: Um erro inesperado vira 500 INTERNAL_ERROR sem detalhes internos, e a causa vai para o console.
    category: policy
    applies_to: todas as respostas da API
    trigger: qualquer erro que não seja um erro de domínio
    logic: >
      Responder 500 INTERNAL_ERROR sem stack trace nem caminho de arquivo; registrar a causa com
      console.error.
    violation: 500 INTERNAL_ERROR
    source: FR5.5
  - id: BR4.4
    statement: A pasta public/ é servida no mesmo endereço da API, sem CORS.
    category: policy
    applies_to: arquivos estáticos
    trigger: pedido que não é de um caminho da API
    logic: Servir o arquivo de public/ quando existe; não enviar cabeçalhos CORS em nenhuma resposta.
    violation: não se aplica
    source: FR7.1
  - id: BR4.5
    statement: Transferências concluídas e recusadas são registradas no console.
    category: policy
    applies_to: pedido de transferência
    trigger: fim de cada POST /transfers
    logic: >
      Concluída: console.log com id, contas e valor. Recusada: console.warn com o code e os dados
      do pedido. Só dados fictícios.
    violation: não se aplica
    source: NFR8
```

## Resumo

| Regra | O que garante | Erro |
|---|---|---|
| BR1.1 | contas de exemplo fixas, em memória | — |
| BR1.2 | ordem da listagem de contas | — |
| BR1.3 | consulta de conta | `INVALID_ID`, `ACCOUNT_NOT_FOUND` |
| BR1.4 | saldo entre 0 e o limite seguro | — |
| BR2.1 | corpo JSON com `Content-Type` [Q2] | `INVALID_JSON` |
| BR2.2 | campos e tipos | `VALIDATION_ERROR` |
| BR2.3 | `Idempotency-Key` | `IDEMPOTENCY_KEY_REQUIRED`, `VALIDATION_ERROR` |
| BR2.4 | reenvio e conflito de chave | `IDEMPOTENCY_KEY_CONFLICT` |
| BR2.5 a BR2.10 | IDs, contas, mesma conta, valor, saldo, limite | `INVALID_ID`, `ACCOUNT_NOT_FOUND`, `SAME_ACCOUNT`, `INVALID_AMOUNT`, `INSUFFICIENT_BALANCE`, `BALANCE_LIMIT_EXCEEDED` |
| BR2.11 | ordem fixa de FR2.9 | o primeiro que falhar |
| BR2.12 | operação atômica | — |
| BR2.13 | recusa sem efeito e chave livre | — |
| BR3.1, BR3.2 | ordem do histórico com `insertionOrder` [Q5] | — |
| BR4.1 a BR4.5 | formato de resposta, 404, 500, `public/` sem CORS [Q4], registro em console | `NOT_FOUND`, `INTERNAL_ERROR` |

## Assumptions & Open Questions

None.
