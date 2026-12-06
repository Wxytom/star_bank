# Instruções de Teste de Integração — fronteiras entre as Units

## Sources

- [unit-test-instructions U1](../u1-transfer-core/code-generation/unit-test-instructions.md), [U2](../u2-accounts/code-generation/unit-test-instructions.md), [U3](../u3-history/code-generation/unit-test-instructions.md), [U4](../u4-web-ui/code-generation/unit-test-instructions.md), [U5](../u5-docs/code-generation/unit-test-instructions.md)
- [code-generation-plan U1](../u1-transfer-core/code-generation/code-generation-plan.md) (verificação manual do skeleton e `npm run check:concurrency`)
- [code-summary U5](../u5-docs/code-generation/code-summary.md): roteiro de curl do README
- Prática da equipe e regra do projeto: sem testes de integração HTTP automatizados; a validação principal é manual, com curl

## Postura

A estratégia Standard pede testes das fronteiras principais. A prática da equipe exclui testes de integração HTTP automatizados no repositório. Por isso, a verificação das fronteiras é manual: roda contra a aplicação real, recém-iniciada, e não acrescenta arquivo de teste ao projeto. Não há cobertura mínima (decisão Q1 deste estágio) nem CI.

## Fronteiras verificadas

| Fronteira | O que se confere |
|---|---|
| U2 para U1 (`addAccount`, `jsonBody`) | Conta criada por `POST /accounts` aparece em `GET /accounts` e pode receber transferência; recusas não criam conta |
| U3 para U1 (`findTransferById`, `listTransfers`, `findAccountById`) | Transferência criada por `POST /transfers` volta em `GET /transfers/{id}` e no histórico, na ordem de `GET /transfers` |
| U4 para U1 (servidor estático) | `GET /` e os módulos de `public/` são servidos no mesmo endereço da API, sem CORS |
| U5 para U1 a U3 (documentação) | O roteiro do README dá os status, corpos e saldos que ele promete |
| Tratamento central de erros (U1) para todas as rotas | Erros sempre em `{ error, code }`, com `Content-Type: application/json`, sem stack trace |

## Como rodar

1. Iniciar a aplicação recém-carregada: `npm run dev`.
2. Rodar o roteiro de curl do `README.md` em ordem (Bash ou PowerShell com `curl.exe`) e a seção de idempotência, conferindo cada status e trecho de corpo.
3. Conferir também, com `curl -i`:
   - `POST /accounts` com nome vazio, nome de 101 caracteres, campo a mais, saldo `10.5` e `-1`, sem `Content-Type`, corpo vazio e corpo de 200 kB;
   - `POST /transfers` sem `Idempotency-Key`, mesma conta, saldo insuficiente, valor 0, destino inexistente e destino perto do limite seguro (`BALANCE_LIMIT_EXCEEDED`);
   - `GET /transfers/abc` (400 `INVALID_ID`), `GET /transfers/%zz` (404 `NOT_FOUND`), histórico de conta inexistente (404);
   - ausência de `Access-Control-Allow-Origin` em todas as respostas.
4. Com a aplicação no ar, `npm run check:concurrency` (100 transferências simultâneas; soma dos saldos igual, nenhum saldo negativo, tempo total).
5. `netstat -ano -p TCP` (Windows) ou `ss -ltn` (Linux): a porta escuta só em `127.0.0.1`.
6. Parar a aplicação. Os dados somem ao reiniciar.

## Dados de teste

- As três contas de exemplo fixas (Ana 100000, Bruno 50000, Carla 0 centavos).
- Chaves de idempotência fixas por passo, para o roteiro ser repetível depois de reiniciar.

## O que fica fora

- Comportamento no navegador (formulários, estados de carregando, tempo limite de 10 segundos, teclado): verificação manual da U4 no Chrome, no Firefox e no Edge, em "Como verificar" de `construction/u4-web-ui/functional-design/functional-spec.md`.
