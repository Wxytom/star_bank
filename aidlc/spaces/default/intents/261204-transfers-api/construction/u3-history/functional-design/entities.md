# Entidades — U3 `u3-history`

## Sources

- [components](../../../inception/domain-design/components.md): entidade Transfer, de Transfers, e Account, de Accounts
- [contract-summary](../../../inception/contract-design/contract-summary.md): esquemas `Transfer` e `TransferList` (C3) e o tipo `Transfer` de C5
- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.7, FR4.2, FR4.3, FR4.4
- Entidades Transfer e Account já definidas no desenho de U1 (`construction/u1-transfer-core/functional-design/entities.md`); U3 não cria entidade nova

## Modelo (fonte de verdade)

```yaml
entities:
  - name: Transfer
    owner: Transfers
    description: A mesma entidade de U1. U3 só lê transferências concluídas.
    attributes:
      - name: id
        type: identificador UUID em minúsculas
        required: true
        unique: true
      - name: fromAccountId
        type: identificador UUID em minúsculas
        required: true
        references: Account.id
      - name: toAccountId
        type: identificador UUID em minúsculas
        required: true
        references: Account.id
        constraints: diferente de fromAccountId
      - name: amountCents
        type: inteiro
        required: true
        min: 1
        max: 9007199254740991
      - name: createdAt
        type: instante em UTC, formato ISO 8601
        required: true
    constraints:
      - A ordem interna de inserção de U1 decide empates de createdAt (FR4.4) e não sai nas respostas.
    relationships:
      - entity: Account
        cardinality: cada transferência tem exatamente uma conta de origem e uma de destino

  - name: Account
    owner: Accounts
    description: A mesma entidade de U1. U3 só verifica se a conta existe antes de listar o histórico.
    attributes:
      - name: id
        type: identificador UUID em minúsculas
        required: true
        unique: true
    relationships:
      - entity: Transfer
        cardinality: uma conta pode ser origem ou destino de zero ou mais transferências

  - name: TransferList
    owner: HttpApi
    description: Corpo de resposta do histórico de uma conta. Não é guardado.
    attributes:
      - name: items
        type: lista de Transfer
        required: true
        constraints: da mais recente para a mais antiga (FR4.4); pode ser vazia
```

## Resumo

- U3 não acrescenta campos nem entidades ao armazenamento e não escreve nada.
- `TransferList` é só a forma da resposta `{ items }`, a mesma de `GET /transfers` de U1.
