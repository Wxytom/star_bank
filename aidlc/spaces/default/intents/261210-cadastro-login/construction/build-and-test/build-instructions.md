# Instruções de build

## Pré-requisitos

- Node.js 22 ou mais novo. Esta verificação rodou no Node.js v26.14.0, no Windows, com PowerShell 5.1.
- npm, que vem com o Node.js.
- Sem banco de dados, Redis, variáveis de ambiente obrigatórias ou serviços externos (FR1.2).

## Dependências

```
npm install
```

- `argon2` (^0.45.2) é a única dependência nova. Ela traz binário pronto para Windows x64 e não precisa de ferramentas de compilação.
- O `npm install` pode avisar que `esbuild` e `argon2` têm scripts de instalação fora de `allowScripts`. O aviso não impede o uso: o binário carregou e calculou hashes normalmente.

## Build

```
npm run build
```

Compila `src/` para `dist/` com `tsc` em modo `strict`. `dist/` é ignorado pelo git.

## Conferências estáticas

```
npm run lint
```

## Rodar

- Desenvolvimento: `npm run dev`. O servidor escuta em `http://127.0.0.1:3000`.
- Compilado: `npm run build` e depois `npm start`.
- Para usar outra porta, defina `PORT`. No PowerShell: `$env:PORT = 4000`, depois `npm run dev`.
- Na subida, o servidor calcula o hash simulado do login antes de aceitar conexões. Se esse cálculo falhar, o processo sai com código 1, sem escutar a porta.

## Problemas comuns

- **`EADDRINUSE`:** a porta já está em uso. Pare o outro servidor ou use outra `PORT`.
- **`PORT` herdado:** um terminal com `PORT` definido sobe o servidor em outra porta. A mensagem "Servidor escutando em ..." mostra a porta usada. Ajuste os comandos de verificação, como `npm run check:concurrency`, para essa porta.
- **Falha ao carregar o `argon2`:** confira a versão do Node.js e rode `npm install` de novo. Sem o `argon2` o servidor não sobe.
