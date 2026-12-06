# Especificação Funcional — U1 `u1-transfer-core` (walking skeleton)

## Sources

- [unit-of-work](../../../inception/units-generation/unit-of-work.md): fronteiras e responsabilidades de U1
- [unit-of-work-story-map](../../../inception/units-generation/unit-of-work-story-map.md): critérios atribuídos a U1
- [stories](../../../inception/user-stories/stories.md): US1.2, US1.3, US2.1, US3.1, US4.1, US5.1, US5.2 e US6.1
- [requirements](../../../inception/requirements-analysis/requirements.md): FR1 a FR6, NFR1, NFR3 a NFR6, NFR8
- [components](../../../inception/domain-design/components.md): HttpApi, Accounts e Transfers
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C4, C5, C6 e `u1-http-shared`
- [entities](entities.md) e [rules](rules.md) desta etapa
- Respostas Q1 a Q5 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5]

## Histórias que este Unit implementa

Conforme [stories](../../../inception/user-stories/stories.md) e o mapa de histórias:

- US1.2 (AC1.2.1, AC1.2.3), US1.3, US2.1 (todos menos AC2.1.9 e AC2.1.14 na verificação), US3.1, US4.1, US5.1, US5.2 e US6.1 (AC6.1.1, AC6.1.2, AC6.1.4, AC6.1.5).
- As regras de U1 também cobrem AC1.2.2, AC2.1.9, AC2.1.14 e AC6.1.3, mas esses critérios só são conferidos depois de U2, porque precisam de contas criadas pela API. AC6.1.6 é de U2.

## Decisões que fecham as questões em aberto do contrato

| Questão de [contract-summary](../../../inception/contract-design/contract-summary.md) | Decisão |
|---|---|
| UUIDs e `createdAt` fixos das contas de exemplo | três contas, com os valores de [entities](entities.md) [Q1] |
| `POST` sem `Content-Type: application/json` | 400 `INVALID_JSON` (BR2.1) [Q2] |
| Biblioteca do servidor HTTP | Express; o tipo `Router` de `u1-http-shared` passa a ser o roteador dessa biblioteca, e os tipos concretos de pedido, resposta e handler são publicados no contrato na geração de código de U1, antes de U2 e U3 [Q3] |
| Pasta estática | `public/` na raiz do projeto (C6) [Q4] |

## Fluxos

### F1 — Início da aplicação

1. Carregar as três contas de exemplo (BR1.1).
2. Começar o contador de `insertionOrder` em zero e as listas de transferências e chaves vazias.
3. Montar o servidor: rotas da API de U1, depois as funções de registro de U2 e U3 quando existirem (`u1-http-shared`), depois a pasta `public/`, depois o 404 `NOT_FOUND` (BR4.2) e por fim o tratamento central de erros (BR4.3).
4. Escutar na porta local configurada.

### F2 — `GET /accounts`

1. Ordenar as contas por BR1.2.
2. Responder 200 com `{ "items": [ ... ] }`.

### F3 — `GET /accounts/{id}`

1. Validar o formato do id do caminho (BR1.3); mal formado: 400 `INVALID_ID`.
2. Procurar a conta; inexistente: 404 `ACCOUNT_NOT_FOUND`.
3. Responder 200 com a conta.

### F4 — `POST /transfers`

1. Corpo JSON com `Content-Type` correto (BR2.1).
2. Campos e tipos (BR2.2).
3. `Idempotency-Key` (BR2.3).
4. Chave já usada (BR2.4): mesmos dados devolvem a resposta original; dados diferentes, 409. Fim.
5. Para chave nova, em ordem: formato dos IDs (BR2.5), contas existentes (BR2.6), mesma conta (BR2.7), valor (BR2.8), saldo (BR2.9), limite do destino (BR2.10).
6. Operação atômica (BR2.12) e resposta 201.
7. Em qualquer recusa: nada muda e a chave fica livre (BR2.13).
8. Registro no console (BR4.5).

O primeiro erro encerra o fluxo (BR2.11).

```mermaid
flowchart TD
  A["Pedido POST /transfers"] --> B{"JSON válido com Content-Type?"}
  B -- não --> E1["400 INVALID_JSON"]
  B -- sim --> C{"Campos e tipos certos?"}
  C -- não --> E2["400 VALIDATION_ERROR"]
  C -- sim --> D{"Idempotency-Key válida?"}
  D -- não --> E3["400 IDEMPOTENCY_KEY_REQUIRED ou VALIDATION_ERROR"]
  D -- sim --> K{"Chave já usada?"}
  K -- "sim, mesmos dados" --> R["201 com a resposta original"]
  K -- "sim, outros dados" --> E4["409 IDEMPOTENCY_KEY_CONFLICT"]
  K -- não --> V["Passo 5: IDs, contas, mesma conta, valor, saldo, limite"]
  V -- falha --> E5["Erro da primeira verificação que falhou"]
  V -- ok --> T["Operação atômica: debita, credita, registra, liga a chave"]
  T --> OK["201 com a transferência"]
```

Texto alternativo: o pedido passa por JSON, campos e chave. Se a chave já foi usada, a resposta é a original (mesmos dados) ou 409 (outros dados). Se a chave é nova, passa pelas verificações do passo 5 e, se todas passarem, pela operação atômica, que responde 201.

### F5 — `GET /transfers`

1. Ordenar as transferências por BR3.1.
2. Responder 200 com `{ "items": [ ... ] }`, sem `insertionOrder`.

### F6 — Arquivos estáticos e rota inexistente

1. Um caminho fora da API que corresponde a um arquivo de `public/` recebe o arquivo (BR4.4).
2. Qualquer outro caminho recebe 404 `NOT_FOUND` (BR4.2). Enquanto U4 não entrega arquivos, `public/` fica vazia.

### F7 — Erro inesperado

1. Qualquer erro que não seja de domínio vira 500 `INTERNAL_ERROR` sem detalhes internos (BR4.3).
2. A causa vai para `console.error`.

## Ciclo de vida

Uma transferência não tem estados intermediários visíveis: ou ela foi concluída (existe como Transfer, com chave registrada), ou foi recusada (não deixa rastro além do registro no console).

```mermaid
stateDiagram-v2
  [*] --> Recebida
  Recebida --> Recusada: falha em BR2.1 a BR2.10 ou conflito de chave
  Recebida --> Repetida: chave já usada com os mesmos dados
  Recebida --> Concluida: operação atômica
  Recusada --> [*]
  Repetida --> [*]
  Concluida --> [*]
```

Texto alternativo: um pedido recebido termina recusado, repetido (resposta original devolvida) ou concluído. Só o concluído cria uma transferência.

## Diagrama de entidades (derivado de entities.md)

```mermaid
erDiagram
  ACCOUNT ||--o{ TRANSFER : "origem"
  ACCOUNT ||--o{ TRANSFER : "destino"
  TRANSFER ||--|| IDEMPOTENCY_RECORD : "ligada a"
```

Texto alternativo: uma conta aparece em zero ou mais transferências como origem e como destino; cada transferência está ligada a exatamente um registro de chave.

## Resumo das regras (derivado de rules.md)

- Contas: BR1.1 a BR1.4.
- Transferência, na ordem de FR2.9: BR2.1 a BR2.10, com ordem fixa em BR2.11, operação atômica em BR2.12 e recusa sem efeito em BR2.13.
- Histórico: BR3.1 e BR3.2.
- HTTP, erros e registro: BR4.1 a BR4.5.

## Como verificar

- **Skeleton:** os 6 passos curl de [unit-of-work-dependency](../../../inception/units-generation/unit-of-work-dependency.md).
- **Envios simultâneos (US5.2):** o roteiro local de 100 pedidos, com somas em `BigInt`.
- **AC1.2.3:** iniciar sem criar contas e conferir, em `GET /accounts`, Ana, Bruno e Carla nessa ordem, com o mesmo `createdAt`.
- **AC4.1.2:** por revisão do código de ordenação, se as datas não coincidirem localmente; um teste unitário com relógio fixo é opcional.
- **AC5.1.6:** por revisão do tratamento central de erros.

## Assumptions & Open Questions

None.
