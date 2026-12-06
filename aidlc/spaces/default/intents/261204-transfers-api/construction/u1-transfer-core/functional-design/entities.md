# Entidades — U1 `u1-transfer-core`

## Sources

- [components](../../../inception/domain-design/components.md): entidades Account (Accounts), Transfer e IdempotencyRecord (Transfers)
- [contract-summary](../../../inception/contract-design/contract-summary.md): esquemas `Account` e `Transfer` dos contratos C1, C4 e C5
- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.3, FR1.7, FR2.2, FR3.2, FR3.5, FR4.4, FR6.1 a FR6.3, NFR3
- Respostas Q1 e Q5 em `functional-design-questions.md` [Q1] [Q5]

## Modelo (fonte de verdade)

```yaml
entities:
  - name: Account
    owner: Accounts
    description: Conta fictícia com saldo em centavos inteiros, guardada só em memória.
    attributes:
      - name: id
        type: identificador UUID (texto 8-4-4-4-12 em hexadecimal)
        required: true
        unique: true
        constraints: gerado pelo servidor; fixo nas contas de exemplo
      - name: holderName
        type: texto
        required: true
        constraints: não vazio depois de remover espaços das pontas; no máximo 100 caracteres
      - name: balanceCents
        type: inteiro
        required: true
        min: 0
        max: 9007199254740991
      - name: createdAt
        type: instante em UTC, formato ISO 8601
        required: true
        constraints: fixo e igual para as contas de exemplo; data real para contas criadas pela API (U2)
    constraints:
      - O saldo nunca fica negativo nem passa de 9007199254740991.
    relationships:
      - entity: Transfer
        cardinality: uma conta aparece em zero ou mais transferências, como origem ou destino

  - name: Transfer
    owner: Transfers
    description: Transferência concluída. Só transferências concluídas existem; tentativas recusadas não viram Transfer.
    attributes:
      - name: id
        type: identificador UUID
        required: true
        unique: true
        constraints: gerado pelo servidor
      - name: fromAccountId
        type: identificador UUID
        required: true
        references: Account.id
      - name: toAccountId
        type: identificador UUID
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
        constraints: data real da conclusão
      - name: insertionOrder
        type: inteiro
        required: true
        unique: true
        min: 1
        constraints: interno; cresce de 1 em 1 a cada transferência concluída; não sai na resposta da API nem nos contratos C4 e C5
    constraints:
      - Imutável depois de criada.
    relationships:
      - entity: Account
        cardinality: cada transferência tem exatamente uma conta de origem e uma de destino
      - entity: IdempotencyRecord
        cardinality: cada transferência está ligada a exatamente uma chave

  - name: IdempotencyRecord
    owner: Transfers
    description: Liga uma Idempotency-Key aos dados do pedido e à transferência concluída que ela criou.
    attributes:
      - name: key
        type: texto
        required: true
        unique: true
        constraints: não vazio; no máximo 255 caracteres; comparado exatamente como chegou
      - name: fromAccountId
        type: texto
        required: true
      - name: toAccountId
        type: texto
        required: true
      - name: amountCents
        type: inteiro
        required: true
      - name: transferId
        type: identificador UUID
        required: true
        references: Transfer.id
    constraints:
      - Só existe para uma transferência concluída; uma tentativa recusada não cria registro (FR3.5).
      - Os dados guardados são os do pedido, para comparar com um reenvio.
    relationships:
      - entity: Transfer
        cardinality: exatamente uma

seed:
  createdAt: "2026-01-01T00:00:00.000Z"
  accounts:
    - id: 3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01
      holderName: Ana Souza
      balanceCents: 100000
    - id: 3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02
      holderName: Bruno Lima
      balanceCents: 50000
    - id: 3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03
      holderName: Carla Dias
      balanceCents: 0
```

## Resumo

- **Account** é dono do saldo. As três contas de exemplo têm UUIDs fixos em ordem crescente e o mesmo `createdAt`, então a ordem da listagem pelo desempate de UUID é sempre Ana, Bruno, Carla. [Q1]
- **Transfer** só existe quando a transferência foi concluída. O campo `insertionOrder` serve só para o desempate de FR4.4 e nunca sai da aplicação. [Q5]
- **IdempotencyRecord** guarda os dados do pedido original para decidir entre devolver a resposta original e responder `IDEMPOTENCY_KEY_CONFLICT`.
- Tudo fica em memória e volta às contas de exemplo quando a aplicação reinicia (FR6.2).

## Assumptions & Open Questions

None.
