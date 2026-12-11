# API de Transferências Bancárias Simulada (Star Bank)

> **Aviso:** simulação acadêmica local: sem dinheiro real, sem banco real, contas e senhas fictícias guardadas só na memória. Tudo se perde quando o servidor reinicia.

API de transferência entre contas, com interface web de caixa eletrônico: cadastro, login, saldo, extrato, transferência por número da conta e encerramento de conta.

## Requisitos

- Node.js 22 ou mais novo (o npm vem junto)

## Instalar e rodar

```bash
npm install
npm run dev
```

Para a versão compilada: `npm run build` e depois `npm start`.

A porta padrão é `3000`, só em `127.0.0.1`. Para usar outra, defina a variável `PORT` (no PowerShell: `$env:PORT = 4000`).

## Primeiro uso

A aplicação inicia vazia, sem contas de exemplo. Abra `http://127.0.0.1:3000` no navegador, clique em **Não tem conta? Criar conta** e cadastre uma conta fictícia. A senha tem exatamente 14 letras ou números.

## Testes

```bash
# Backend
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts src/services/account-creation-service.test.ts src/services/history-service.test.ts src/services/account-closing-service.test.ts src/services/password-hasher.test.ts src/services/session-service.test.ts src/services/auth-service.test.ts src/http/session-middleware.test.ts src/http/shared.test.ts src/app.test.ts

# Interface web
node --test "tests/web/*.test.js"

# 100 transferências simultâneas, com a aplicação rodando em outro terminal
npm run check:concurrency
```

## Estrutura de pastas

- `src/`: API em Express e TypeScript (rotas, controladores, serviços, modelos) e seus testes
- `tests/`: testes da interface web
- `public/`: interface web do caixa eletrônico
- `docs/`: especificação OpenAPI e exemplos de uso da API
- `scripts/`: roteiro de concorrência e cópia dos arquivos do Bootstrap
- `aidlc/`: perguntas, respostas e artefatos do AI-DLC
- `.kiro/`: configuração e artefatos do AI-DLC no Kiro

## Documentação

- [Exemplos de uso, curl, erros e interface](docs/exemplos-curl.md)
- [Especificação OpenAPI](docs/openapi.yaml)

## Sobre o projeto

Projeto acadêmico gerado com AI-DLC no Kiro.

- **Disciplina:**
- **Integrantes:**
  -
