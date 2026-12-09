# Instruções de build: renovação visual do Star Bank

## Pré-requisitos

- Node.js 22 ou mais novo e npm.
- Nenhuma variável de ambiente é obrigatória. `PORT` é opcional; o padrão é 3000, e o servidor escuta em `127.0.0.1`.

## Dependências

```
npm install
```

Instala, entre outras, as dependências de desenvolvimento `bootstrap` 5.3.9 e `bootstrap-icons` 1.13.2, ambas com versão exata. O npm também traz `@popperjs/core`, que o Bootstrap declara como dependência par. Ele não é copiado nem servido.

## Arquivos locais do Bootstrap

Os arquivos que a página usa já ficam em `public/vendor/`, que vai para o repositório. Para refazer a cópia a partir de `node_modules/`, por exemplo depois de trocar uma versão:

```
npm run vendor:copy
```

O script `scripts/copy-vendor.ts` confere as versões e copia 7 arquivos:

- `bootstrap.min.css` e o `.map`;
- `bootstrap-icons.min.css`;
- as fontes `.woff2` e `.woff`;
- as duas licenças.

Se uma versão não bater ou um arquivo faltar, ele para com código de saída 1.

## Build e verificação

| Passo | Comando | Esperado |
|---|---|---|
| Compilar o backend | `npm run build` | `tsc` sem erros |
| Lint | `npx eslint public tests/web scripts` | 0 erros |
| Formatação | `npx prettier --check public/index.html public/styles.css public/app.js tests/web/markup-integration.test.js scripts/copy-vendor.ts package.json` | "All matched files use Prettier code style!" |
| Rodar | `npm run dev` | Interface em http://127.0.0.1:3000/ |

A interface não tem passo de build: os arquivos de `public/` são servidos como estão pelo `express.static` de `src/app.ts`.

## Problemas comuns

- **Ícones aparecem como quadrados:** a fonte não carregou. Confira se `public/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2` existe e rode `npm run vendor:copy` de novo.
- **Página sem estilo do Bootstrap:** `public/vendor/bootstrap/css/bootstrap.min.css` está faltando. Rode `npm run vendor:copy`.
- **`npm run format` mexendo em `public/vendor/`:** confira se `.prettierignore` contém `public/vendor/`.
