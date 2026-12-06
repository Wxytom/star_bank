# Requisitos de Desempenho — U4 `u4-web-ui`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, FR7.1, FR7.9
- [functional-spec](../functional-design/functional-spec.md): UI3 (tempo limite de 10 segundos), UI4 e UI8
- Respostas Q1, Q2 e Q6 do Design Funcional [Q1] [Q2] [Q6]
- Requisito de desempenho já aprovado no U1: sem meta formal de tempo de resposta

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR1.11 | A página carrega só arquivos da pasta `public/`, do mesmo endereço local: nenhuma fonte, biblioteca ou imagem de fora, e nenhuma etapa de build. | Aba de rede do navegador: todos os pedidos vão para `127.0.0.1`. |
| NFR1.12 | Nenhuma chamada à API passa de 10 segundos sem resposta na tela: depois disso, a tela mostra a falha de comunicação (UI3). Não há outra meta formal de tempo, como no U1. | Limitação de rede com latência acima de 10 segundos (roteiro de "Como verificar" do Design Funcional). |
| NFR1.13 | As listas de contas e do histórico mostram todos os itens que a API devolve, sem paginação, e a tela continua respondendo com algumas centenas de itens. | Rodar o roteiro de envios simultâneos de U1 (100 transferências) e abrir o histórico de uma conta de exemplo. |

## Assumptions & Open Questions

None.
