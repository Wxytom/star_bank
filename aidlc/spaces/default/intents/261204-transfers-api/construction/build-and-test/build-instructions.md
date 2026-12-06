# Instruções de Build — API de Transferências Bancárias Simulada

## Sources

- [code-summary U1](../u1-transfer-core/code-generation/code-summary.md), [code-generation-plan U1](../u1-transfer-core/code-generation/code-generation-plan.md) (Step 1: `package.json`, `tsconfig.json`, `eslint.config.js`)
- [code-summary U2](../u2-accounts/code-generation/code-summary.md), [code-summary U3](../u3-history/code-generation/code-summary.md), [code-summary U4](../u4-web-ui/code-generation/code-summary.md), [code-summary U5](../u5-docs/code-generation/code-summary.md)
- [tech-stack-decisions U1](../u1-transfer-core/nfr-requirements/tech-stack-decisions.md): Node.js 22, TypeScript `strict`, Express, `tsx`, ESLint, Prettier

## Pré-requisitos

- Node.js 22 LTS ou mais novo, com o `npm` que vem com ele, no PATH (`node --version`).
- Nenhum banco, serviço externo, credencial ou `.env` obrigatório. A aplicação usa só dados fictícios em memória.

## Instalar dependências

```bash
npm install
```

Instala `express` e, em desenvolvimento, `typescript`, `tsx`, `@types/node`, `@types/express`, `eslint`, `@eslint/js`, `typescript-eslint` e `prettier`. O npm pode avisar que o script de instalação do `esbuild` não foi aprovado; o `tsx` funciona mesmo assim.

## Ambiente

| Variável | Uso | Padrão |
|---|---|---|
| `PORT` | Porta em que o servidor escuta, sempre em `127.0.0.1` | `3000` |

Bash: `PORT=3100 npm run dev`. PowerShell: `$env:PORT=3100; npm run dev`.

## Build

```bash
npm run build      # tsc: compila src/ para dist/
npm run lint       # eslint . (src/, public/, tests/web/, scripts/)
npx prettier --check README.md docs/openapi.yaml
```

A interface web (`public/`) é JavaScript simples em módulos ES e não passa por build.

## Executar

```bash
npm run dev        # tsx src/server.ts (desenvolvimento)
npm start          # node dist/server.js (depois do build)
```

Ao iniciar, o console mostra `Servidor escutando em http://127.0.0.1:3000`. A API e a página ficam no mesmo endereço.

## Verificar o build

1. `npm run build` e `npm run lint` terminam com código 0.
2. `npm run dev` mostra a linha do servidor no ar.
3. `curl http://127.0.0.1:3000/accounts` devolve as três contas de exemplo.

No PowerShell, os comandos rodam um de cada vez: o PowerShell 5.1 não aceita `&&`.

## Problemas comuns

| Sintoma | Causa | Solução |
|---|---|---|
| `node` não encontrado | Node.js não instalado ou fora do PATH | Instalar o Node.js 22 e reabrir o terminal |
| Servidor termina com código 1 ao iniciar | `PORT` inválida ou porta em uso | Usar uma porta livre de 1 a 65535 |
| `npm run lint` com centenas de erros em `.kiro/` ou `aidlc/` | `eslint.config.js` alterado sem os `ignores` | Manter `dist/`, `node_modules/`, `.kiro/` e `aidlc/` em `ignores` |
| Acentos quebrados num arquivo editado pelo PowerShell | `Set-Content` sem UTF-8 | Salvar em UTF-8 pelo editor |
