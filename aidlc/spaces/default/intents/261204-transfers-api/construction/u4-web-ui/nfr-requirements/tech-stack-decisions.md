# Decisões de Tecnologia — U4 `u4-web-ui`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR6, NFR7, NFR8, NFR9, FR7.1
- [functional-spec](../functional-design/functional-spec.md) e [frontend-components](../functional-design/frontend-components.md)
- Respostas Q1 e Q2 do Design Funcional [Q1] [Q2]
- Configuração aprovada no U1: `eslint.config.js` (ESLint com `@typescript-eslint/recommended`), Prettier, `node:test` com `tsx`
- Regra do projeto em `memory/project.md`: só testes unitários opcionais das regras centrais, sem testes de integração HTTP, sem cobertura mínima e sem CI

## Decisões

| ID | Item | Escolha | Por quê |
|---|---|---|---|
| NFR6.12 | Linguagem e entrega | HTML, CSS e JavaScript simples em módulos ES (`<script type="module">`) dentro de `public/`, sem framework, sem dependência nova e sem etapa de build | Resposta Q2; o servidor de U1 já serve `public/` |
| NFR6.13 | Estilo e verificação | Os arquivos de `public/` são formatados pelo Prettier e verificados pelo `npm run lint`. Para isso, `eslint.config.js` (de U1) ganha um bloco só para `public/**/*.js` que declara todos os globais do navegador que o código da interface usar (por exemplo `window`, `document`, `fetch`, `AbortController`, `crypto`, `setTimeout`, `clearTimeout`), sem instalar pacote novo; a lista acompanha o código e é conferida pelo próprio `npm run lint` | Sem esse bloco, a regra `no-undef` recusaria os globais do navegador e o lint falharia |
| NFR7.4 | Testes opcionais | `node:test`, só testes unitários de `money.js` (conversão e formatação) e `transfer-attempt.js` (regra da chave), importados direto de `public/`; os arquivos de teste ficam fora de `public/` (em `tests/web/`), para o servidor não os servir como página; sem testes de integração HTTP nem de navegador | Regra do projeto; esses dois módulos não usam a página. É a única exceção à prática de testes ao lado do código |
| NFR8.8 | Registro em console | A interface não escreve no console; NFR8 trata do registro das transferências no servidor, que é de U1 | Os erros ficam visíveis na própria tela |
| NFR9.1 | Navegadores | Versão atual do Chrome, do Firefox e do Edge; só recursos que os três já têm (`fetch`, `AbortController`, `crypto.randomUUID`, módulos ES, `BigInt`) | NFR9 |
| NFR9.2 | Teclado | Elementos nativos de formulário e botões, com rótulos e sem atalhos próprios (UI9) | NFR9 |

## Assumptions & Open Questions

None.
