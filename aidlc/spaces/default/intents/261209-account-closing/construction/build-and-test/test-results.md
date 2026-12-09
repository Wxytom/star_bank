# Resultados de Build e Teste — Encerrar conta

Executado em 2026-12-09, no Windows, PowerShell 5.1. Segunda execução, depois das correções pedidas pela pessoa (Step 11: menu de conta encerrada sem "Criar conta fictícia"; estado vazio na tela de encerramento).

## Sources

- [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-generation-plan](../code-generation/code-generation-plan.md) (Testing Contract: test-after, Minimal, manter as suítes existentes verdes), [code-summary](../code-generation/code-summary.md)
- [requirements](../../inception/requirements-analysis/requirements.md) (rev1: FR5.6, FR6.2)

## Build

| Comando | Código | Resultado |
|---|---|---|
| `npm run build` | 0 | sem erros |
| `npm run lint` | 0 | sem erros |
| `npx prettier --check` (`src`, arquivos alterados de `public/`, testes novos, `docs/openapi.yaml`) | 0 | todos no estilo |

## Testes unitários

| Comando | Total | Passaram | Falharam |
|---|---|---|---|
| Backend: 5 arquivos de `src/services/` | 27 | 27 | 0 |
| Interface: 9 arquivos de `tests/web/` | 52 | 52 | 0 |

Novos desta tarefa: 5 no backend (4 de `account-closing-service`, 1 em `transfer-service`) e 10 na interface (8 de `account-status`, incluindo os 4 de `sessionMenu` e `closeScreenState` do Step 11, e 2 de `close-dialogs`). Os 22 do backend e os 42 da interface que já existiam continuam passando sem mudança.

## Verificação com a aplicação no ar (script descartável)

Na aplicação local (`npm run dev`, iniciada por esta tarefa), 9 verificações:

- Passaram 8: estado vazio `role="status"` com "Não há contas ativas para encerrar."; tela `screen-close` e confirmação na página; os 65 ids que `app.js` usa existem; `app.js` usa `sessionMenu` e `closeScreenState`, sem `alert()`; conta nova com saldo zero encerra com 200; de novo dá 409 `ACCOUNT_ALREADY_CLOSED`; transferência para conta encerrada dá 422 `ACCOUNT_CLOSED`; saldos sem mudança.
- 1 não conferiu por causa do estado do servidor: o script esperava 422 ao encerrar Ana Souza, mas Ana já estava encerrada (às 14:26, com o saldo transferido para Carla Dias antes), e a API respondeu corretamente com 409. Repetido à parte com Bruno Lima (saldo R$ 500,00): 422 `BALANCE_NOT_ZERO`, "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.".
- Na rodada anterior, também confirmados: 404 `ACCOUNT_NOT_FOUND`, 400 `INVALID_ID`, origem encerrada 422 `ACCOUNT_CLOSED`, extrato da encerrada com as transferências antigas e o reenvio idempotente antigo devolvendo a original.

## Navegador

Nenhum teste rodou num navegador real: o menu de conta encerrada, o estado vazio, a confirmação com Tab e Shift+Tab e as etiquetas ficam para a conferência da pessoa.

## Falhas

Nenhuma do código. A única verificação que não conferiu era do script, por causa do estado do servidor.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TC-SUITE | Testing Contract, `scope_floor` | suítes existentes verdes | 22 de 22 (backend) e 42 de 42 (interface) | comandos acima | build-and-test | Met |
| TC-UNIT | Testing Contract, `strategy_volume` | testes das regras novas | 15 de 15 | comandos acima | build-and-test | Met |
| BUILD | build-instructions | build, lint e Prettier sem erros | código 0 | tabela Build | build-and-test | Met |
| FR2.1 a FR2.4 | requirements | 200, 422, 409, 404, 400 | confirmados na API | script | build-and-test | Met |
| FR3.1, FR3.2 | requirements | 422 `ACCOUNT_CLOSED`; reenvio antigo devolve a original | confirmados na API | script | build-and-test | Met |
| FR4.1 | requirements | extrato da encerrada | confirmado | script e teste | build-and-test | Met |
| FR5.6, FR6.2 | requirements rev1 | estado vazio; menu só com saldo, extrato e encerrar sessão | funções testadas; marcação e ligação confirmadas | testes e script | build-and-test | Met no código; navegador pendente |
| NFR1, NFR2 | requirements | `{ error, code }`; OpenAPI e README | confirmados | script e arquivos | build-and-test | Met |
| UI-BROWSER | requirements FR5, FR6, NFR5 | telas, confirmação, etiquetas e foco no navegador | não executado num navegador real | só Node.js e HTML servido | build-and-test | Unverified (só falta a execução num navegador real) |
