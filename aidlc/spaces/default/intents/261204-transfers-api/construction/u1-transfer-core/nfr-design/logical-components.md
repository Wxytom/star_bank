# Componentes Lógicos — U1 `u1-transfer-core`

## Sources

- [components](../../../inception/domain-design/components.md): HttpApi, Accounts e Transfers
- [contract-summary](../../../inception/contract-design/contract-summary.md): C4, C5, C6 e `u1-http-shared`
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): camadas routes, controllers, services e models
- Desenhos desta etapa: [security-design](security-design.md), [scalability-design](scalability-design.md), [reliability-design](reliability-design.md), [observability-design](observability-design.md)

## Inventário

| Componente lógico | Camada | O que faz | Padrões de NFR aplicados |
|---|---|---|---|
| Inicialização do servidor | — | lê `PORT`, carrega as contas de exemplo, monta as rotas, escuta em `127.0.0.1` | falha ao iniciar com código 1; linha de servidor no ar |
| Leitura do corpo | HttpApi, só nas rotas `POST` da API | JSON com `Content-Type`, até 100 kB | NFR5.2 |
| Validação de entrada (`validateFields`, `parseIdParam`) | HttpApi, routes e controllers | campos, tipos, chave e IDs do caminho (passos 1 a 3) | NFR5.3 |
| Validação dos IDs do corpo | serviço de transferências | formato de `fromAccountId` e `toAccountId` no passo 5, depois da chave | NFR5.3 |
| Tratamento central de erros (`toHttpError`) | HttpApi | erro de domínio para `{ error, code }`; erros da leitura para `INVALID_JSON`; o resto para 500 | NFR5.1, NFR8.2, NFR8.4 |
| Rota estática | HttpApi | serve `public/`, depois o 404 `NOT_FOUND` | NFR1.4 (sem CORS) |
| Serviço de contas | services e models (Accounts) | mapa em memória, listagem, consulta, débito e crédito | NFR3.1 |
| Serviço de transferências | services e models (Transfers) | passos 4 a 6 numa função síncrona, histórico, chaves | NFR4.1, NFR3.2, NFR4.4, NFR4.5 |
| Registro | serviço de transferências (concluídas) e tratamento central de erros (recusas e erros inesperados) | linhas de console com lista fechada | NFR8.1, NFR8.3, NFR8.4 |

## Domínio de falha

Há um único domínio de falha: o processo Node.js. Se ele cair, tudo para e os dados em memória se perdem, o que é aceito (FR6.2). Um erro num pedido fica restrito a esse pedido e vira 500.

## Recursos compartilhados

O estado em memória (contas, transferências e chaves) é o único recurso compartilhado entre pedidos. Ele só é alterado dentro da função síncrona do serviço de transferências e, depois, pelo U2 através de `addAccount` (C4).

## Assumptions & Open Questions

None.
