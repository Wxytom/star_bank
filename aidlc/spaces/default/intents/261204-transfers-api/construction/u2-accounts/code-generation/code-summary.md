# Resumo da Geração de Código — U2 `u2-accounts`

## Arquivos
| Arquivo | Ação | O que faz |
|---|---|---|
| `src/services/account-creation-service.ts` | criado | `createAccount`: síncrona; remove espaços das pontas do nome, valida nome (1 a 100 caracteres) e saldo (inteiro seguro, não negativo), gera UUID e `createdAt`, guarda com `addAccount` |
| `src/services/account-creation-service.test.ts` | criado | 6 testes unitários opcionais com `node:test` |
| `src/controllers/account-creation-controller.ts` | criado | `validateFields` e `createAccount`; responde `201` com a conta |
| `src/routes/account-routes.ts` | criado | `registerAccountRoutes`: `POST /accounts` com `jsonBody()` |
| `src/app.ts` | alterado (U1) | chamada `registerAccountRoutes(api)` e o `import` correspondente |

## Regras cobertas
- BR1.1: `jsonBody()` na rota (`INVALID_JSON`).
- BR1.2: `validateFields` com `holderName` e `initialBalanceCents` (`VALIDATION_ERROR`).
- BR1.3: nome sem espaços nas pontas, não vazio, até 100 caracteres (`VALIDATION_ERROR`).
- BR1.4: saldo inteiro de 0 a 9007199254740991 (`INVALID_AMOUNT`); `-0` vira `0`.
- BR1.5: ordem de C2 (JSON, campos, nome, saldo); o primeiro erro encerra.
- BR1.6: `crypto.randomUUID()` e `new Date().toISOString()`; nomes repetidos permitidos.
- BR1.7: só a conta válida chega a `addAccount`; resposta `201`.

## Resultados
- Testes unitários (`node --import tsx --test src/services/account-creation-service.test.ts`): 6 testes, 6 passaram, 0 falharam.
- `npm run build`: sem erros.
- `npm run lint`: sem erros.

## Alterações no plano depois da aprovação
- As alterações no `code-generation-plan.md` depois da aprovação foram editoriais: caixas dos passos marcadas e o arquivo restaurado em UTF-8 depois de uma regravação que quebrou os acentos, com o mesmo texto e o mesmo Testing Contract (`contract_sha256` igual). Nenhum passo, arquivo, regra ou teste mudou.
- Decisão da pessoa: não reconstruir a U2 e manter o resultado verificado.
- Único ponto do código além da letra do plano: o plano falava em uma linha nova em `src/app.ts`, e entraram duas, a chamada `registerAccountRoutes(api)` e o `import` dela, sem o qual não compila. Não muda o comportamento.

## Como verificar manualmente
Com `npm run dev`, em `http://127.0.0.1:3000` (PowerShell, `curl.exe`):
- Criar: `curl.exe -i -X POST http://127.0.0.1:3000/accounts -H "Content-Type: application/json" -d "{\"holderName\":\"Ana\",\"initialBalanceCents\":10000}"` deve dar `201` com a conta. Repetir dá outro `id`.
- Recusas: nome `""`, `"   "` ou com 101 caracteres dão `400 VALIDATION_ERROR`; saldo `"100"` dá `400 VALIDATION_ERROR`; saldo `10.5`, `-1` e `9007199254741000` dão `400 INVALID_AMOUNT`; saldo `0` dá `201`. Corpo vazio ou sem `Content-Type` dá `400 INVALID_JSON`.
- `curl.exe http://127.0.0.1:3000/accounts` não mostra contas das tentativas recusadas e ordena por `createdAt`.
- AC2.1.9 e AC2.1.14: criar conta com saldo `9007199254740991`, transferir 1 centavo para ela com `POST /transfers` e o cabeçalho `Idempotency-Key`, e receber `422 BALANCE_LIMIT_EXCEEDED`.
- AC6.1.3: reiniciar a aplicação; as contas criadas somem.
