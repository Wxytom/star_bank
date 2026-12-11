# Instruções de build

Comandos rodados da raiz do projeto, no Windows PowerShell 5.1 ou em qualquer shell com Node.js 22 ou mais novo.

## Dependências

```
npm install
```

Esta mudança não acrescenta nenhuma dependência (NFR7). `package.json` e `package-lock.json` não mudaram.

## Ambiente

- Nenhuma variável de ambiente obrigatória. `PORT` é opcional (padrão do projeto). O servidor escuta só em `127.0.0.1`.
- Nenhum serviço externo, banco de dados ou arquivo de configuração novo. O limite de tentativas fica só na memória do processo e zera ao reiniciar.

## Build

```
npm run build
```

Compila o TypeScript com `tsc` (modo `strict`) para `dist/`.

## Verificação do build

```
npm run lint
```

ESLint com `@typescript-eslint/recommended`. O build e o lint precisam terminar com código de saída 0 e sem avisos.

Para subir a aplicação localmente e conferir à mão:

```
npm run dev
```

## Problemas comuns

- **`tsx` não encontrado:** rode `npm install` de novo; `tsx` está nas dependências de desenvolvimento.
- **Login recebe 429 durante testes manuais:** o limite de tentativas vale também no servidor de desenvolvimento (5 falhas por número em 15 minutos, 20 falhas globais por minuto). Reinicie o servidor para zerar os contadores ou aguarde o tempo de `Retry-After`.
- **Senhas antigas de 14 letras ou números recusadas no cadastro:** é a regra nova (FR1). Use uma senha de 12 a 64 caracteres com um símbolo, como `frase de teste do caixa!`.
- **`prettier --check` acusa muitos arquivos:** o repositório usa fim de linha CRLF; é uma diferença anterior a esta mudança e não afeta o build.
