# Instruções de Teste — U4 `u4-web-ui`

## Postura

Testes unitários, simples e **opcionais**, só das regras centrais da interface que não dependem da página: a conversão de valores e a regra da `Idempotency-Key` (regra do projeto). Não há testes de integração HTTP nem de navegador, não há cobertura mínima e não há CI. A validação principal da U4 é manual, no navegador.

## Ferramenta

- Executor de testes do próprio Node.js (`node:test`), sem `tsx`, porque os arquivos são JavaScript simples.
- Nenhuma dependência nova.

## Como rodar os testes deste Unit

Da raiz do projeto:

```bash
node --test "tests/web/*.test.js"
```

## Testes

| Arquivo | Regras | Testes |
|---|---|---|
| `tests/web/money.test.js` | UI1 (formatos aceitos e recusados, limite, zero) e UI2 (formatação em reais) | 7 a 8 |
| `tests/web/transfer-attempt.test.js` | UI7 (chave nova, reutilizada após falha de comunicação, nova após mudança de dados ou resposta definitiva) | 4 |

## Metas de cobertura

Nenhuma. A regra do projeto não define cobertura mínima.

## Dublês e dados de teste

- Nada a simular: os dois módulos não usam a página nem a rede.
- `crypto.randomUUID` vem do próprio Node.js, que o expõe como global.
- Os testes ficam em `tests/web/`, fora de `public/`, para o servidor não os servir.
