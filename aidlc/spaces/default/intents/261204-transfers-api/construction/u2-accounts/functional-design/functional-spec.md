# Especificação Funcional — U2 `u2-accounts`

## Sources

- [unit-of-work](../../../inception/units-generation/unit-of-work.md): fronteiras e responsabilidades de U2
- [unit-of-work-story-map](../../../inception/units-generation/unit-of-work-story-map.md): critérios que U2 verifica
- [stories](../../../inception/user-stories/stories.md): US1.1; AC1.2.2 (US1.2); AC2.1.9 e AC2.1.14 (US2.1); AC6.1.3 e AC6.1.6 (US6.1)
- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.1 a FR1.3, FR1.6, FR1.7, FR6.2, FR6.3
- [components](../../../inception/domain-design/components.md): HttpApi e Accounts
- [contract-summary](../../../inception/contract-design/contract-summary.md): C2, C4 e `u1-http-shared`
- [entities](entities.md) e [rules](rules.md) desta etapa

## Histórias que este Unit implementa

- **US1.1** (criar uma conta fictícia): todos os critérios.
- Critérios de outras histórias que só são verificáveis com contas criadas pela API, como diz o mapa de histórias:
  - **AC1.2.2**: listar contas criadas em momentos diferentes, da mais antiga para a mais recente.
  - **AC2.1.9 e AC2.1.14**: criar uma conta com saldo perto do limite seguro e provocar `BALANCE_LIMIT_EXCEEDED` (a regra é de U1).
  - **AC6.1.3**: contas criadas somem ao reiniciar.
  - **AC6.1.6**: a conta criada tem `createdAt` real.

## Integração com U1

- U2 exporta `registerAccountRoutes(router)` (contrato `u1-http-shared`). O arquivo de montagem de U1 (`src/app.ts`) passa a chamá-la no ponto marcado, depois das rotas de U1 e antes da pasta `public/`, do 404 e do tratamento central de erros.
- A rota `POST /accounts` usa o leitor compartilhado `jsonBody()` e `validateFields`. Os erros são lançados como `DomainError` e convertidos pelo tratamento central de U1 no corpo `{ error, code }`.
- A conta pronta é entregue a `addAccount` (C4), que só guarda.
- `GET /accounts` já existe em U1; U2 não muda essa rota.

## Fluxo — `POST /accounts`

1. Corpo JSON com `Content-Type` correto (BR1.1).
2. Campos e tipos (BR1.2).
3. Nome do titular (BR1.3).
4. Saldo inicial (BR1.4).
5. Criar a conta com UUID novo e `createdAt` real (BR1.6).
6. Guardar com `addAccount` e responder 201 com a conta (BR1.7).

O primeiro erro encerra o fluxo (BR1.5); em qualquer erro, nenhuma conta é guardada.

```mermaid
flowchart TD
  A["Pedido POST /accounts"] --> B{"JSON válido com Content-Type?"}
  B -- não --> E1["400 INVALID_JSON"]
  B -- sim --> C{"Campos e tipos certos?"}
  C -- não --> E2["400 VALIDATION_ERROR"]
  C -- sim --> D{"Nome válido?"}
  D -- não --> E3["400 VALIDATION_ERROR"]
  D -- sim --> F{"Saldo inicial válido?"}
  F -- não --> E4["400 INVALID_AMOUNT"]
  F -- sim --> G["Gerar id e createdAt, addAccount"]
  G --> OK["201 com a conta"]
```

Texto alternativo: o pedido passa pela leitura do JSON, pelos campos, pelo nome e pelo saldo inicial; o primeiro erro responde e encerra; se tudo passar, a conta é criada, guardada e devolvida com 201.

## Ciclo de vida

Uma conta criada por U2 existe só enquanto a aplicação roda. Ao reiniciar, só as contas de exemplo de U1 voltam (FR6.2).

```mermaid
stateDiagram-v2
  [*] --> Pedido
  Pedido --> Recusado: falha em BR1.1 a BR1.4
  Pedido --> Ativa: BR1.6 e BR1.7
  Ativa --> [*]: reinício da aplicação
  Recusado --> [*]
```

Texto alternativo: um pedido termina recusado, sem deixar conta, ou cria uma conta ativa, que existe até a aplicação reiniciar.

## Diagrama de entidades (derivado de entities.md)

```mermaid
erDiagram
  CREATE_ACCOUNT_REQUEST ||--o| ACCOUNT : "cria"
```

Texto alternativo: um pedido de criação válido cria uma conta; um pedido recusado não cria nenhuma.

## Resumo das regras (derivado de rules.md)

- Leitura e formato: BR1.1 e BR1.2.
- Regras de criação: BR1.3 e BR1.4, na ordem fixa de BR1.5.
- Criação e armazenamento: BR1.6 e BR1.7.

## Como verificar

Com curl (no PowerShell, `curl.exe`) contra `http://127.0.0.1:3000`:

- **US1.1:** criar `Ana` com 10000 e de novo `Ana` (dois UUIDs); nome vazio, só espaços ou com 101 caracteres; saldo `"100"`, `10.5`, `-1`, acima do limite e `0`; conferir em `GET /accounts` que as recusas não criaram contas.
- **AC1.2.2 e AC6.1.6:** criar duas contas com alguns segundos de intervalo e conferir em `GET /accounts` a ordem e o `createdAt` real.
- **AC2.1.9 e AC2.1.14:** criar uma conta com saldo `9007199254740991`, transferir 1 centavo de uma conta de exemplo para ela, receber `BALANCE_LIMIT_EXCEEDED` e conferir os saldos.
- **AC6.1.3:** criar uma conta, reiniciar a aplicação e conferir que ela sumiu.

## Assumptions & Open Questions

- [assumption] O nome é guardado sem os espaços das pontas (ver [rules](rules.md)).
