# Componentes Lógicos — U3 `u3-history`

## Sources

- [components](../../../inception/domain-design/components.md): HttpApi e Transfers
- [contract-summary](../../../inception/contract-design/contract-summary.md): C3, C5 e `u1-http-shared`
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): camadas routes, controllers, services

## Inventário

| Componente lógico | Camada | O que faz | Padrões de NFR |
|---|---|---|---|
| `registerHistoryRoutes(router)` | routes | registra `GET /transfers/:id` e `GET /accounts/:id/transfers` | NFR2.3 |
| Controladores de consulta | controllers | `parseIdParam`, chamam o serviço, respondem 200 | NFR5.7, NFR5.8 |
| Serviço de consultas | services (Transfers) | busca por id e histórico filtrado, em funções síncronas que só leem | NFR1.8, NFR1.9, NFR3.4, NFR4.8, NFR4.9, NFR4.10 |
| Ponto de montagem em `src/app.ts` (U1) | HttpApi | troca a linha comentada pela chamada `registerHistoryRoutes(api)`, com o `import` dela | — |

## Tecnologia, camadas e testes

| Requisito | Desenho |
|---|---|
| NFR6.10 | Os componentes acima usam só o que U1 já instalou (Express, TypeScript, `tsx`, `node:test`); o `package.json` não ganha dependência nova. |
| NFR6.11 | Cada componente fica na camada da tabela acima: rotas em `src/routes/`, controladores em `src/controllers/` e o serviço de consultas em `src/services/`. |
| NFR7.3 | Os testes opcionais ficam num arquivo `.test.ts` ao lado do serviço de consultas, com `node:test`, e chamam o serviço diretamente (busca por id e filtro do histórico), sem subir o servidor HTTP. |

## Ordem das rotas

`GET /transfers/:id` não conflita com `GET /transfers` de U1, porque o caminho tem um segmento a mais. `GET /accounts/:id/transfers` também não conflita com `GET /accounts/:id`, pelo mesmo motivo. As rotas de U3 entram depois das de U1 e U2 e antes da pasta estática e do 404.

## Domínio de falha e recursos compartilhados

O mesmo processo único de U1. Os recursos compartilhados são os armazenamentos de contas e de transferências de U1, que U3 só lê.

## Assumptions & Open Questions

None.
