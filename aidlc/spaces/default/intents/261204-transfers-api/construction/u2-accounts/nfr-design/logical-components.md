# Componentes Lógicos — U2 `u2-accounts`

## Sources

- [components](../../../inception/domain-design/components.md): HttpApi e Accounts
- [contract-summary](../../../inception/contract-design/contract-summary.md): C2, C4 e `u1-http-shared`
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): camadas routes, controllers, services

## Inventário

| Componente lógico | Camada | O que faz | Padrões de NFR |
|---|---|---|---|
| `registerAccountRoutes(router)` | routes | registra `POST /accounts` com `jsonBody()` | NFR5.4 |
| Controlador de criação | controllers | `validateFields`, chama o serviço, responde 201 | NFR5.5, NFR5.6 |
| Serviço de criação (`createAccount`) | services (Accounts) | nome, saldo, id, `createdAt` e `addAccount`, numa função síncrona | NFR4.6, NFR4.7, NFR3.3 |
| Ponto de montagem em `src/app.ts` (U1) | HttpApi | uma linha nova chamando `registerAccountRoutes(api)` | — |

## Domínio de falha e recursos compartilhados

O mesmo processo único de U1. O único recurso compartilhado é o mapa de contas de U1, alterado por U2 só através de `addAccount`.

## Assumptions & Open Questions

None.
