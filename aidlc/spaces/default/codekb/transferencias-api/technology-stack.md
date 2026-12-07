# Pilha tecnológica

| Item | Versão | Uso |
|---|---|---|
| Node.js | >=22 | runtime (campo `engines`) |
| TypeScript | ^6.0.3 | backend, `strict`, alvo ES2022, módulo NodeNext |
| Express | ^5.3.0 | API e arquivos estáticos |
| JavaScript ES modules | sem build | UI em `public/` e testes em `tests/web/` |
| tsx | ^4.23.15 | `npm run dev` e scripts |
| ESLint, typescript-eslint, @eslint/js | ^10.16.0, ^8.74.0, ^10.0.1 | lint (flat config) |
| Prettier | ^3.10.2 | formatação (ao salvar no VS Code) |
| node:test | embutido | testes |

Scripts: `build`, `start`, `dev`, `lint`, `format`, `check:concurrency`. Não há script `test`.
Navegador: usa `fetch`, `AbortController`, `crypto.randomUUID`, `BigInt` e `Intl.DateTimeFormat`. Sem framework de UI e sem bundler.
Dependências listadas em [dependencies.md](dependencies.md).
