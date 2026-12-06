# Desenho de Desempenho — U4 `u4-web-ui`

## Sources

- [performance-requirements](../nfr-requirements/performance-requirements.md): NFR1.11, NFR1.12, NFR1.13
- [functional-spec](../functional-design/functional-spec.md): UI3, UI4, UI8
- [frontend-components](../functional-design/frontend-components.md): módulos `api-client.js` e `app.js`

## Decisões

| Requisito | Desenho |
|---|---|
| NFR1.11 | `index.html` carrega só `styles.css` e `app.js` por caminhos relativos; `app.js` importa os outros módulos de `public/` também por caminhos relativos. Não há fonte, biblioteca nem imagem de fora, e nenhum arquivo passa por build. |
| NFR1.12 | `api-client.js` cria um `AbortController` por chamada e o aborta depois de 10 segundos com `setTimeout`; o `clearTimeout` só acontece depois de o corpo da resposta ser lido por inteiro, para o limite valer também para a leitura do corpo. Um aborto vira falha de comunicação (UI3), e nunca fica um "carregando" sem fim. |
| NFR1.13 | As listas são montadas de uma vez a cada resposta: a tela limpa a lista e insere um item por conta ou transferência, sem paginação nem cache. Cada lista guarda o número da última requisição, e uma resposta mais antiga que chega depois é descartada (UI8), para não montar a lista duas vezes com dados velhos. |

## Assumptions & Open Questions

None.
