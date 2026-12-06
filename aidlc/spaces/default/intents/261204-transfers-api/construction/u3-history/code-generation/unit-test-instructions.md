# Instruções de Teste — U3 `u3-history`

## Postura

Testes unitários, simples e **opcionais**, só das regras centrais das consultas (regra do projeto). Não há testes de integração HTTP, não há cobertura mínima e não há CI. A validação principal do U3 é manual, com curl.

## Ferramenta

- Executor de testes do próprio Node.js (`node:test`), com `tsx` carregado por `--import tsx`, como no U1 e no U2.
- Nenhuma dependência nova.

## Como rodar os testes deste Unit

Da raiz do projeto, só o arquivo de teste do U3:

```bash
node --import tsx --test src/services/history-service.test.ts
```

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| `src/services/history-service.test.ts` | busca por id existente e inexistente, histórico como origem e destino na ordem de FR4.4, lista vazia, conta inexistente, consultas sem efeito nos dados | 5 a 6 |

## Metas de cobertura

Nenhuma. A regra do projeto não define cobertura mínima.

## Dublês e dados de teste

- Nada a simular de fora: tudo roda em memória.
- Cada teste começa com `resetAccountStore()` e `resetTransferStore()` de U1, para partir só das contas de exemplo e sem transferências.
- As transferências dos testes são criadas com `transfer()` de U1 entre as contas de exemplo, com chaves de idempotência fixas.
