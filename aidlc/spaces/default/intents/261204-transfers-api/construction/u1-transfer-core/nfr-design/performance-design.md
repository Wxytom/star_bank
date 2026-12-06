# Desenho de Desempenho — U1 `u1-transfer-core`

## Sources

- [performance-requirements](../nfr-requirements/performance-requirements.md): NFR4.2
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): Node.js 22, Express

## Decisões

| Requisito | Desenho |
|---|---|
| NFR4.2 | Contas guardadas num mapa em memória indexado pelo UUID em minúsculas, para busca direta; transferências numa lista em memória na ordem de inserção. As listagens ordenam uma cópia da lista a cada pedido. Sem cache, sem pool de conexões e sem processamento em segundo plano: não há disco, banco nem rede a esperar. |

## Orçamento

- Referência: o roteiro de 100 envios simultâneos termina em menos de 5 segundos na máquina local. Cada pedido faz só operações em memória, então o tempo fica dominado pela própria rede local.

## Assumptions & Open Questions

None.
