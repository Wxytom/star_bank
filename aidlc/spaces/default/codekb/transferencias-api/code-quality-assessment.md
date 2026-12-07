# Avaliação da qualidade do código

- **Testes**: 4 arquivos de serviço em `src/services/*.test.ts` e 2 em `tests/web/`, todos com `node:test`. Sem script `npm test`, sem cobertura, sem testes HTTP e sem testes de DOM (`public/app.js`). A equipe tornou os testes opcionais.
- **Lint e formatação**: ESLint com typescript-eslint recommended; Prettier. Os globais do navegador permitidos em `public/` são só `AbortController, clearTimeout, crypto, document, fetch, Option, setTimeout` (`eslint.config.js`).
- **Tipos**: `strict` no backend. `public/` e `tests/` ficam fora do `tsconfig.json`.
- **CI/CD**: ausente.
- **Documentação**: README completo e OpenAPI; comentários de rastreabilidade.
- **Segurança da UI**: texto da API entra no DOM sem `innerHTML`.

## Dívida técnica
- Estado só em memória (decisão do escopo acadêmico).
- Ausência de `npm test`.
- `app.js` acopla a lógica aos ids do HTML; renomear um id quebra o carregamento do módulo.
- Mensagens de erro do backend aparecem na tela sem tradução própria da UI.
