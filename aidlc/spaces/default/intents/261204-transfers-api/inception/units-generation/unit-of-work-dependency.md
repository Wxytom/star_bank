# Dependências entre Units — API de Transferências Bancárias Simulada

## Sources

- [unit-of-work](unit-of-work.md): U1 a U5
- [components](../domain-design/components.md): dependências entre componentes
- Respostas Q1 a Q4 em `units-generation-questions.md` [Q1] [Q4]

## Grafo de dependências (topologia)

```yaml
units:
  - name: u1-transfer-core
    kind: service
    depends_on: []
  - name: u2-accounts
    kind: service
    depends_on: [u1-transfer-core]
  - name: u3-history
    kind: service
    depends_on: [u1-transfer-core]
  - name: u4-web-ui
    kind: ui
    depends_on: [u1-transfer-core, u2-accounts, u3-history]
  - name: u5-docs
    kind: spec
    depends_on: [u1-transfer-core, u2-accounts, u3-history]
```

```mermaid
graph TD
  U2["u2-accounts"] --> U1["u1-transfer-core"]
  U3["u3-history"] --> U1
  U4["u4-web-ui"] --> U1
  U4 --> U2
  U4 --> U3
  U5["u5-docs"] --> U1
  U5 --> U2
  U5 --> U3
```

Texto alternativo: cada seta vai de um Unit para o Unit de que ele depende. U2 e U3 dependem de U1. U4 e U5 dependem de U1, U2 e U3. Não há ciclos.

## Por que cada dependência existe

| Unit | Depende de | Motivo |
|---|---|---|
| u2-accounts | u1-transfer-core | usa a estrutura do projeto, o servidor, o formato de erro, o `Accounts` em memória e `GET /accounts` para conferir as contas criadas |
| u3-history | u1-transfer-core | lê o armazenamento de transferências de `Transfers` e usa o servidor e o formato de erro |
| u4-web-ui | u1-transfer-core, u2-accounts, u3-history | é servido pela rota estática de U1 e chama transferência e listagens (U1), criação de conta (U2) e histórico por conta (U3) |
| u5-docs | u1-transfer-core, u2-accounts, u3-history | descreve os endpoints já prontos dos três Units da API |

## Pontos de integração

| Entre | Forma | O que passa |
|---|---|---|
| U2 e U1 | Código no mesmo processo | rota nova registrada no servidor de U1; chamadas síncronas ao `Accounts` |
| U3 e U1 | Código no mesmo processo | rotas novas registradas no servidor de U1; leitura síncrona das transferências guardadas por `Transfers` |
| U4 e U1 | Arquivos na pasta estática | U4 coloca os arquivos na pasta que a rota estática de U1 serve |
| U4 e U1, U2, U3 | HTTP no mesmo endereço | pedidos JSON aos endpoints e respostas `{ error, code }` em erro |
| U5 e U1, U2, U3 | Documento | descrição dos endpoints, corpos e códigos de erro |

## Units que podem ser construídos ao mesmo tempo

- **U2 e U3:** não dependem um do outro. O código e os critérios de cada um passam com o próprio código, o de U1 e o projeto como está: U2 usa só a listagem de contas de U1, e U3 usa só o armazenamento e a listagem de transferências de U1.
- **U4 e U5:** não dependem um do outro; os dois precisam de U1, U2 e U3 prontos.

Construir em paralelo não é obrigatório. A ordem é decidida em Delivery Planning. [Q4]

## Walking skeleton

U1 (`u1-transfer-core`) é o primeiro Unit da ordem do grafo e a fatia integrada. Ele não depende de nenhum outro Unit e é verificado manualmente com curl, só com o código de U1, nestes passos (`<porta>` é a porta local configurada; `<origem>` e `<destino>` são UUIDs de contas de exemplo):

1. **Consultar as contas de exemplo e obter os UUIDs:** `curl -s http://localhost:<porta>/accounts` (as contas vêm em `items`, cada uma com `id`, `holderName`, `balanceCents` e `createdAt`)
2. **Consultar uma conta:** `curl -s http://localhost:<porta>/accounts/<origem>`
3. **Transferir:** `curl -s -X POST http://localhost:<porta>/transfers -H "Content-Type: application/json" -H "Idempotency-Key: skeleton-1" -d '{"fromAccountId":"<origem>","toAccountId":"<destino>","amountCents":2500}'`
4. **Reenviar com a mesma chave:** repetir o comando do passo 3 e conferir que a resposta é a mesma transferência, com o mesmo status 201 e o mesmo corpo.
5. **Conferir os saldos:** repetir o passo 1 e conferir que o `balanceCents` da origem diminuiu 2500 e o do destino aumentou 2500, uma vez só.
6. **Listar as transferências:** `curl -s http://localhost:<porta>/transfers` e conferir que `items` tem uma transferência só.

Os nomes dos campos (`fromAccountId`, `toAccountId`, `amountCents`, `balanceCents`) e o formato `{ "items": [ ... ] }` das listas seguem o contrato fixado em [contract-summary](../contract-design/contract-summary.md).

## Assumptions & Open Questions

None.
