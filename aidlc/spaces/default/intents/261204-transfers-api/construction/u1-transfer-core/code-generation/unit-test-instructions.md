# Instruções de Teste — U1 `u1-transfer-core`

## Postura

Os testes são unitários, simples e **opcionais**, e servem de exemplo das regras centrais de negócio (prática da equipe). Não há testes de integração HTTP, não há cobertura mínima e não há CI. A validação principal do U1 é manual, com curl, pelo roteiro do walking skeleton.

## Ferramenta

- Executor de testes do próprio Node.js (`node:test`), com `tsx` carregado por `--import tsx` para rodar os arquivos `.test.ts` sem compilar.
- Nenhuma configuração ou dependência de teste além do `tsx`.
- Pré-requisito: Node.js 22 LTS ou mais novo e `npm install` já feito.

## Como rodar os testes deste Unit

Da raiz do projeto, só os arquivos de teste do U1:

```bash
node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts
```

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| `src/services/account-service.test.ts` | contas de exemplo, ordem da listagem, busca por UUID | 3 a 4 |
| `src/services/transfer-service.test.ts` | transferência concluída, idempotência, ordem de FR2.9, recusa sem efeito, limite do destino | 5 a 6 |

## Metas de cobertura

Nenhuma. A prática da equipe não define cobertura mínima; a decisão sobre o piso do escopo fica para o Build and Test.

## Dublês e dados de teste

- Nada a simular de fora: tudo roda em memória.
- Cada teste cria seu próprio armazenamento a partir das contas de exemplo fixas, para que um teste não dependa de outro.
- Para o limite seguro, os testes criam contas com saldo perto de `Number.MAX_SAFE_INTEGER` usando `addAccount`.
