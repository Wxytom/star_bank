# Regras de Negócio — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.1, FR1.2, FR1.3, FR1.6, FR1.7, FR5.2, FR5.3, FR6.2, FR6.3
- [stories](../../../inception/user-stories/stories.md): US1.1 e os critérios de US1.2, US2.1 e US6.1 que o mapa de histórias dá a U2
- [contract-summary](../../../inception/contract-design/contract-summary.md): C2 (`POST /accounts` e ordem das verificações), C4 (`addAccount` só guarda) e `u1-http-shared` (`jsonBody`, `validateFields`, `registerAccountRoutes`)
- [components](../../../inception/domain-design/components.md): regras de criação em Accounts, validação de tipo em HttpApi
- Desenho aprovado de U1: leitor compartilhado `jsonBody()` (corpo vazio, JSON inválido e corpo acima de 100 kB viram `INVALID_JSON`)

## Regras (fonte de verdade)

```yaml
rules:
  - id: BR1.1
    statement: O corpo de POST /accounts precisa ser JSON válido, enviado com Content-Type application/json.
    category: validation
    applies_to: pedido de criação de conta
    trigger: passo 1 da ordem de C2
    logic: >
      Usar o leitor compartilhado jsonBody() de u1-http-shared. SE falta o Content-Type
      application/json, OU o corpo está vazio, OU não é JSON válido, OU passa de 100 kB
      ENTÃO 400 INVALID_JSON.
    violation: 400 INVALID_JSON
    source: FR5.2
  - id: BR1.2
    statement: O corpo tem exatamente holderName (texto) e initialBalanceCents (número JSON).
    category: validation
    applies_to: pedido de criação de conta
    trigger: passo 2 da ordem de C2
    logic: >
      Usar validateFields com holderName como texto e initialBalanceCents como número. SE o
      corpo não é um objeto, OU falta um desses campos, OU um deles tem tipo errado, OU há um
      campo a mais ENTÃO 400 VALIDATION_ERROR, com a mensagem nomeando o campo. Um
      initialBalanceCents em texto, como "100", cai aqui.
    violation: 400 VALIDATION_ERROR
    source: FR1.3, FR5.3
  - id: BR1.3
    statement: O nome do titular não pode ficar vazio depois de remover espaços das pontas e tem no máximo 100 caracteres.
    category: validation
    applies_to: Account.holderName
    trigger: passo 3 da ordem de C2
    logic: >
      Remover os espaços das pontas. SE o resultado está vazio OU tem mais de 100 caracteres
      ENTÃO 400 VALIDATION_ERROR, com a mensagem nomeando holderName.
    violation: 400 VALIDATION_ERROR
    source: FR1.2
  - id: BR1.4
    statement: O saldo inicial é um inteiro de 0 até o limite seguro.
    category: validation
    applies_to: Account.balanceCents
    trigger: passo 4 da ordem de C2
    logic: >
      SE initialBalanceCents não é inteiro, OU é negativo, OU passa de 9007199254740991
      ENTÃO 400 INVALID_AMOUNT. O valor 0 é aceito.
    violation: 400 INVALID_AMOUNT
    source: FR1.3
  - id: BR1.5
    statement: As verificações seguem sempre a ordem de C2, e vale o erro da primeira que falhar.
    category: policy
    applies_to: pedido de criação de conta
    trigger: todo POST /accounts
    logic: Ordem BR1.1, BR1.2, BR1.3, BR1.4 e, só então, BR1.6. Ao primeiro erro, responder com ele e parar.
    violation: o erro da primeira verificação que falhar
    source: FR1.2, FR1.3
  - id: BR1.6
    statement: A conta nova recebe um UUID novo e o createdAt com a data real da criação; nomes repetidos são permitidos.
    category: calculation
    applies_to: Account
    trigger: depois de BR1.4
    logic: >
      Gerar o id com crypto.randomUUID (minúsculas) e o createdAt com a data e hora atuais em
      UTC no formato ISO 8601. Guardar holderName já sem os espaços das pontas e balanceCents
      igual a initialBalanceCents. Não procurar contas com o mesmo nome.
    violation: não se aplica
    source: FR1.1, FR1.6, FR1.7, FR6.3
  - id: BR1.7
    statement: Só uma conta que passou por todas as verificações é guardada, e a resposta é 201 com a conta.
    category: policy
    applies_to: Account
    trigger: depois de BR1.6
    logic: >
      Chamar addAccount (contrato C4) com a conta pronta e responder 201 com
      { id, holderName, balanceCents, createdAt }. Uma tentativa recusada não chama addAccount,
      então nenhuma conta nova aparece em GET /accounts. Como o armazenamento de U1 é só em
      memória, contas criadas somem quando a aplicação reinicia.
    violation: não se aplica
    source: FR1.1, FR6.2
```

## Resumo

| Regra | O que garante | Erro |
|---|---|---|
| BR1.1 | corpo JSON com `Content-Type`, pelo leitor compartilhado | `INVALID_JSON` |
| BR1.2 | campos e tipos | `VALIDATION_ERROR` |
| BR1.3 | nome não vazio, até 100 caracteres | `VALIDATION_ERROR` |
| BR1.4 | saldo inicial inteiro, de 0 ao limite seguro | `INVALID_AMOUNT` |
| BR1.5 | ordem fixa de C2 | o primeiro que falhar |
| BR1.6 | UUID novo e `createdAt` real; nomes repetidos permitidos | — |
| BR1.7 | só a conta válida é guardada; resposta 201 | — |

## Assumptions & Open Questions

- [assumption] O nome é guardado sem os espaços das pontas, e o limite de 100 caracteres vale para o nome já sem esses espaços. Os requisitos só dizem que o nome não pode ficar vazio depois de remover os espaços das pontas.
