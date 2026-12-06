# Entidades — U2 `u2-accounts`

## Sources

- [components](../../../inception/domain-design/components.md): entidade Account, de Accounts
- [contract-summary](../../../inception/contract-design/contract-summary.md): esquemas `Account` e `CreateAccountRequest` (C2) e o tipo `Account` de C4
- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.1 a FR1.3, FR1.6, FR1.7, FR6.3
- Entidade Account já definida no desenho de U1 (`construction/u1-transfer-core/functional-design/entities.md`); U2 não cria entidade nova

## Modelo (fonte de verdade)

```yaml
entities:
  - name: CreateAccountRequest
    owner: HttpApi
    description: Corpo de POST /accounts. Não é guardado; vira uma Account quando passa nas regras.
    attributes:
      - name: holderName
        type: texto
        required: true
        constraints: não vazio depois de remover espaços das pontas; no máximo 100 caracteres (BR1.3)
      - name: initialBalanceCents
        type: número JSON inteiro
        required: true
        min: 0
        max: 9007199254740991
    constraints:
      - Nenhum outro campo é aceito (BR1.2).
    relationships:
      - entity: Account
        cardinality: um pedido válido cria exatamente uma conta

  - name: Account
    owner: Accounts
    description: A mesma entidade de U1. U2 só cria contas novas e as entrega a addAccount.
    attributes:
      - name: id
        type: identificador UUID em minúsculas
        required: true
        unique: true
        constraints: gerado por U2 com crypto.randomUUID
      - name: holderName
        type: texto
        required: true
        constraints: guardado sem os espaços das pontas
      - name: balanceCents
        type: inteiro
        required: true
        min: 0
        max: 9007199254740991
        constraints: igual a initialBalanceCents na criação
      - name: createdAt
        type: instante em UTC, formato ISO 8601
        required: true
        constraints: data real da criação (diferente do createdAt fixo das contas de exemplo)
    constraints:
      - Nomes repetidos são permitidos; contas com o mesmo nome se distinguem pelo id.
    relationships:
      - entity: Transfer
        cardinality: uma conta criada pode ser origem ou destino de transferências de U1
```

## Resumo

- U2 não acrescenta campos nem entidades ao armazenamento: a conta criada tem os mesmos quatro campos de U1.
- O pedido (`CreateAccountRequest`) é só a forma do corpo; ele não é guardado.

## Assumptions & Open Questions

- [assumption] O nome é guardado sem os espaços das pontas (ver [rules](rules.md)).
