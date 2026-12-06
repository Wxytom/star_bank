# Especificação Funcional — U3 `u3-history`

## Sources

- [unit-of-work](../../../inception/units-generation/unit-of-work.md): fronteiras e responsabilidades de U3
- [unit-of-work-story-map](../../../inception/units-generation/unit-of-work-story-map.md): US4.2 e US4.3 são só de U3
- [stories](../../../inception/user-stories/stories.md): US4.2 (AC4.2.1 a AC4.2.3) e US4.3 (AC4.3.1 a AC4.3.4)
- [requirements](../../../inception/requirements-analysis/requirements.md): FR1.7, FR4.2, FR4.3, FR4.4, FR5.1
- [components](../../../inception/domain-design/components.md): HttpApi e Transfers
- [contract-summary](../../../inception/contract-design/contract-summary.md): C3, C5 e `u1-http-shared`
- [entities](entities.md) e [rules](rules.md) desta etapa

## Histórias que este Unit implementa

As histórias estão em [stories](../../../inception/user-stories/stories.md).

- **US4.2** (ver uma transferência): todos os critérios.
- **US4.3** (ver o histórico de uma conta): todos os critérios.

## Integração com U1

- U3 exporta `registerHistoryRoutes(router)` (contrato `u1-http-shared`). O arquivo de montagem de U1 (`src/app.ts`) passa a chamá-la no ponto já marcado, depois das rotas de U1 e U2 e antes da pasta `public/`, do 404 e do tratamento central de erros.
- As duas rotas usam `parseIdParam` para o id do caminho. Os erros são lançados como `DomainError` e convertidos pelo tratamento central de U1 no corpo `{ error, code }`.
- As leituras usam só o contrato C5: `findTransferById`, `listTransfers` e `findAccountById`.
- `GET /transfers` e `GET /accounts/{id}` já existem em U1; U3 não muda essas rotas.

## Fluxo — `GET /transfers/{id}`

1. O id é um UUID (BR1.1).
2. A transferência existe (BR1.2).
3. Responder 200 com a transferência (BR1.3).

```mermaid
flowchart TD
  A["Pedido GET /transfers/id"] --> B{"id é UUID?"}
  B -- não --> E1["400 INVALID_ID"]
  B -- sim --> C{"Transferência existe?"}
  C -- não --> E2["404 TRANSFER_NOT_FOUND"]
  C -- sim --> OK["200 com a transferência"]
```

Texto alternativo: o id passa pela verificação de formato e depois pela busca; um id mal formado recebe 400, um id que não existe recebe 404 e uma transferência encontrada é devolvida com 200.

## Fluxo — `GET /accounts/{id}/transfers`

1. O id é um UUID (BR1.4).
2. A conta existe (BR1.5).
3. Filtrar `listTransfers` pelas transferências em que a conta é origem ou destino, mantendo a ordem, e responder 200 com `{ items }` (BR1.6).

```mermaid
flowchart TD
  A["Pedido GET /accounts/id/transfers"] --> B{"id é UUID?"}
  B -- não --> E1["400 INVALID_ID"]
  B -- sim --> C{"Conta existe?"}
  C -- não --> E2["404 ACCOUNT_NOT_FOUND"]
  C -- sim --> D["Filtrar listTransfers por origem ou destino"]
  D --> OK["200 com items, que pode ser vazio"]
```

Texto alternativo: o id passa pela verificação de formato e depois pela busca da conta; uma conta encontrada recebe 200 com as transferências em que foi origem ou destino, da mais recente para a mais antiga, ou com a lista vazia.

O primeiro erro encerra cada fluxo (BR1.8). Nenhum fluxo muda dados (BR1.7).

## Ciclo de vida

U3 não cria nem altera entidades, então não há transição de estado nova. As transferências que U3 lê são as concluídas de U1 e somem quando a aplicação reinicia (FR6.2).

## Diagrama de entidades (derivado de entities.md)

```mermaid
erDiagram
  ACCOUNT ||--o{ TRANSFER : "origem"
  ACCOUNT ||--o{ TRANSFER : "destino"
```

Texto alternativo: cada conta pode ser origem de zero ou mais transferências e destino de zero ou mais transferências; cada transferência tem uma origem e um destino.

## Resumo das regras (derivado de rules.md)

- Busca de uma transferência: BR1.1, BR1.2 e BR1.3.
- Histórico de uma conta: BR1.4, BR1.5 e BR1.6.
- Só leitura e ordem das verificações: BR1.7 e BR1.8.

## Como verificar

Com curl (no PowerShell, `curl.exe`) contra `http://127.0.0.1:3000`, usando as contas de exemplo Ana (`3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01`), Bruno (`...5e02`) e Carla (`...5e03`):

- **AC4.2.1:** fazer uma transferência com `POST /transfers` e o cabeçalho `Idempotency-Key`, pegar o `id` da resposta e buscar `GET /transfers/{id}`; conferir contas, valor e data.
- **AC4.2.2:** buscar um UUID bem formado que não existe, como `00000000-0000-4000-8000-000000000000`, e receber 404 `TRANSFER_NOT_FOUND`.
- **AC4.2.3:** buscar `GET /transfers/abc` e receber 400 `INVALID_ID`.
- **AC4.3.1:** transferir de Ana para Bruno e depois de Bruno para Carla, com chaves diferentes; `GET /accounts/{id de Bruno}/transfers` traz as duas, a de Bruno para Carla primeiro.
- **AC4.3.2:** logo depois de iniciar a aplicação, `GET /accounts/{id de Carla}/transfers` recebe 200 com `items` vazio.
- **AC4.3.3:** consultar o histórico de um UUID bem formado que não é conta e receber 404 `ACCOUNT_NOT_FOUND`.
- **AC4.3.4:** consultar `GET /accounts/abc/transfers` e receber 400 `INVALID_ID`.

## Assumptions & Open Questions

- [assumption] Parâmetros de consulta na URL são ignorados nas duas rotas (ver [rules](rules.md)).
