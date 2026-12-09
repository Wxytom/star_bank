# Pilha tecnológica
| Item | Versão | Uso |
|---|---|---|
| Node.js | >=22 | runtime (`engines` em `package.json`) |
| TypeScript | ^6.0.3 | backend (`strict` e alvo ES2022 vêm do store anterior; `tsconfig.json` não foi reaberto) |
| Express | ^5.3.0 | API e arquivos estáticos (`express.static`) |
| JavaScript ES modules | sem build | UI em `public/` e testes em `tests/web/` |
| HTML5 e CSS puro | sem pré-processador | `public/index.html` e `public/styles.css` (variáveis CSS, grid, flexbox, `<dialog>`) |
| SVG inline | sem biblioteca | ícones por `<symbol>` e `<use>`, logo e `favicon.svg` |
| tsx | ^4.23.15 | `npm run dev` e scripts |
| ESLint, typescript-eslint, @eslint/js | ^10.16.0, ^8.74.0, ^10.0.1 | lint (flat config) |
| Prettier | ^3.10.2 | formatação (ao salvar no VS Code) |
| @types/express, @types/node | ^5.0.6, ^26.6.11 | tipos |
| node:test | embutido | testes |
| OpenAPI | 3.0.3 | contrato em `docs/openapi.yaml` |
Versões lidas de `package.json` nesta varredura.

Scripts (`package.json`): `build` (`tsc`), `start` (`node dist/server.js`), `dev` (`tsx src/server.ts`), `lint` (`eslint .`), `format` (`prettier --write .`), `check:concurrency`. Não há script `test`; o store anterior registra que o README roda os testes com `node --import tsx --test`.

Navegador: usa `fetch`, `AbortController`, `crypto.randomUUID`, `BigInt`, `Intl.DateTimeFormat`, `<dialog>` com `showModal()` e `::backdrop`, `:focus-visible` e CSS grid. Sem framework de UI, sem bundler, sem biblioteca de terceiros, sem fonte web e sem CDN. Bootstrap e Bootstrap Icons ainda não existem no projeto (nem em `package.json`, nem em `public/`).

Tipografia: `system-ui, sans-serif`; tamanho base `1.0625rem`. Tema escuro único.

Dependências listadas em [dependencies.md](dependencies.md).
