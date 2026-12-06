# Instruções de Teste — U2 `u2-accounts`

## Postura

Testes unitários, simples e **opcionais**, só das regras centrais de criação de conta (regra do projeto). Não há testes de integração HTTP, não há cobertura mínima e não há CI. A validação principal do U2 é manual, com curl.

## Ferramenta

- Executor de testes do próprio Node.js (`node:test`), com `tsx` carregado por `--import tsx`, como no U1.
- Nenhuma dependência nova.

## Como rodar os testes deste Unit

Da raiz do projeto, só o arquivo de teste do U2:

```bash
node --import tsx --test src/services/account-creation-service.test.ts
```

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| `src/services/account-creation-service.test.ts` | criação válida com UUID novo e `createdAt` real, nome repetido, nome vazio ou longo, saldo inválido, saldo zero, recusa sem conta nova | 5 a 6 |

## Metas de cobertura

Nenhuma. A regra do projeto não define cobertura mínima.

## Dublês e dados de teste

- Nada a simular de fora: tudo roda em memória.
- Cada teste começa com `resetAccountStore()` de U1, para partir só das contas de exemplo.
