# Resumo da Geração de Código — U3 `u3-history`

## Arquivos
| Arquivo | Ação | O que faz |
|---|---|---|
| `src/services/history-service.ts` | criado | `getTransfer` (`TRANSFER_NOT_FOUND` se não existe) e `listAccountTransfers` (`ACCOUNT_NOT_FOUND` se a conta não existe; filtra `listTransfers()` por origem ou destino, sem reordenar); síncronas, só leituras |
| `src/services/history-service.test.ts` | criado | 6 testes unitários opcionais com `node:test` |
| `src/controllers/history-controller.ts` | criado | `getTransferHandler` e `listAccountTransfersHandler`: `parseIdParam` primeiro, depois o serviço; respondem `200` |
| `src/routes/history-routes.ts` | criado | `registerHistoryRoutes`: `GET /transfers/:id` e `GET /accounts/:id/transfers` |
| `src/app.ts` | alterado (U1) | chamada `registerHistoryRoutes(api)` no lugar da linha comentada, e o `import` correspondente |

## Regras cobertas
- BR1.1: rotas `GET` registradas sem leitor de corpo.
- BR1.2: transferência inexistente dá `TRANSFER_NOT_FOUND`.
- BR1.3: transferência existente volta com os cinco campos, sem conversão.
- BR1.4: `parseIdParam` é o primeiro passo dos dois handlers (`INVALID_ID`).
- BR1.5: conta inexistente dá `ACCOUNT_NOT_FOUND`.
- BR1.6: histórico com enviadas e recebidas; conta sem transferências devolve `{ items: [] }`.
- BR1.7: serviço importa só leituras; nada é alterado.
- BR1.8: ordem fixa: id válido, depois existência, depois filtro.

## Resultados
- Testes unitários (`node --import tsx --test src/services/history-service.test.ts`): 6 testes, 6 passaram, 0 falharam.
- `npm run build`: sem erros.
- `npm run lint`: sem erros.

## Como verificar manualmente
Com `npm run dev`, em `http://127.0.0.1:3000` (PowerShell, `curl.exe`):
- Criar uma transferência: `curl.exe -i -X POST http://127.0.0.1:3000/transfers -H "Content-Type: application/json" -H "Idempotency-Key: demo-1" -d "{\"fromAccountId\":\"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01\",\"toAccountId\":\"3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02\",\"amountCents\":1000}"`.
- `curl.exe -i http://127.0.0.1:3000/transfers/<id>` com o `id` devolvido deve dar `200` com os cinco campos; um UUID desconhecido dá `404 TRANSFER_NOT_FOUND`; `abc` dá `400 INVALID_ID`.
- `curl.exe -i http://127.0.0.1:3000/accounts/3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02/transfers` deve listar a transferência, a mais recente primeiro; a conta de Carla sem transferências dá `{"items":[]}`; um UUID desconhecido dá `404 ACCOUNT_NOT_FOUND`.
- Os saldos em `GET /accounts` não mudam com as consultas.

## Alterações no plano depois da aprovação
- Nenhuma, além das caixas dos passos marcadas. Em `src/app.ts` entraram duas linhas (a chamada e o `import`), como o plano prevê.
