# Resultados de Build e Teste

Executado em 2026-12-05T19:00:12Z, no Windows, PowerShell 5.1, Node.js 22.

## Sources

- Comandos de [unit-test-instructions U1](../u1-transfer-core/code-generation/unit-test-instructions.md), [U2](../u2-accounts/code-generation/unit-test-instructions.md), [U3](../u3-history/code-generation/unit-test-instructions.md), [U4](../u4-web-ui/code-generation/unit-test-instructions.md) e [U5](../u5-docs/code-generation/unit-test-instructions.md)
- [build-instructions](build-instructions.md) e [integration-test-instructions](integration-test-instructions.md)
- Testing Contract de cada [code-generation-plan](../u1-transfer-core/code-generation/code-generation-plan.md) e decisão Q1 em [build-and-test-questions](build-and-test-questions.md)
- [code-summary](../u1-transfer-core/code-generation/code-summary.md) de cada Unit

## Build

| Comando | Código de saída | Resultado |
|---|---|---|
| `npm run build` | 0 | `tsc` sem erros |
| `npm run lint` | 0 | `eslint .` sem erros |
| `npx prettier --check README.md docs/openapi.yaml` | 0 | Todos os arquivos no estilo do Prettier |

## Testes unitários (opcionais)

Cada comando distinto rodou uma vez.

| Unit | Comando | Total | Passaram | Falharam |
|---|---|---|---|---|
| U1 | `node --import tsx --test src/services/account-service.test.ts src/services/transfer-service.test.ts` | 10 | 10 | 0 |
| U2 | `node --import tsx --test src/services/account-creation-service.test.ts` | 6 | 6 | 0 |
| U3 | `node --import tsx --test src/services/history-service.test.ts` | 6 | 6 | 0 |
| U4 | `node --test "tests/web/*.test.js"` | 13 | 13 | 0 |
| U5 | (sem testes automatizados; verificação manual abaixo) | 0 | 0 | 0 |
| **Total** | | **35** | **35** | **0** |

Os testes de U4 rodam no Node.js, não num navegador: cobrem só `money.js` e `transfer-attempt.js`, que não usam a página.

## Cobertura (informativa)

`node --import tsx --test --experimental-test-coverage` com os 6 arquivos de teste: código 0, 35 de 35 testes passaram.

| Medida | Valor |
|---|---|
| Linhas (só arquivos carregados pelos testes) | 86,84% |
| Ramos | 90,29% |
| Funções | 86,05% |

Arquivos fora da conta, porque nenhum teste os carrega: controllers, rotas, `src/app.ts`, `src/server.ts`, `src/config/port.ts`, `public/api-client.js` e `public/app.js`. Não há piso de cobertura: a pessoa decidiu em Q1 que vale a decisão já tomada (prática da equipe, resposta Q7 dos Requisitos Não Funcionais do U1 e regra do projeto). A medição fica só como informação.

## Integração (manual, contra a aplicação real)

Aplicação iniciada com `npm run dev` em `http://127.0.0.1:3000`, recém-carregada. Um script descartável em Node.js (com `fetch`, fora do repositório, apagado depois) fez 42 verificações das fronteiras de [integration-test-instructions](integration-test-instructions.md): 42 passaram, 0 falharam. Entre elas:

- contas, consulta por UUID em maiúsculas, `INVALID_ID` e `ACCOUNT_NOT_FOUND`;
- criação de conta válida (nome sem espaços nas pontas, saldo 0) e as recusas `VALIDATION_ERROR`, `INVALID_AMOUNT` e `INVALID_JSON` (sem `Content-Type`, corpo vazio, 200 kB), sem conta nova;
- transferência 201, reenvio idêntico com o mesmo id, 409 `IDEMPOTENCY_KEY_CONFLICT`, `IDEMPOTENCY_KEY_REQUIRED`, `SAME_ACCOUNT`, `INSUFFICIENT_BALANCE`, valor 0, destino inexistente e `BALANCE_LIMIT_EXCEEDED`; uma chave usada numa recusa é aceita depois;
- busca da transferência com os cinco campos, `TRANSFER_NOT_FOUND`, `/transfers/abc` 400, `/transfers/%zz` 404 `NOT_FOUND`, histórico de Bruno na ordem de `GET /transfers`, histórico vazio de Carla, histórico de conta inexistente 404, rota inexistente 404;
- `GET /` serve a página (`text/html`) e os cinco arquivos de `public/`; `index.html` sem recurso externo;
- todas as respostas sem `Access-Control-Allow-Origin`; erros com `Content-Type: application/json` e sem stack trace ou caminho de arquivo;
- soma dos saldos igual à de antes, somadas as contas novas, e nenhum saldo negativo.

| Verificação | Resultado |
|---|---|
| `npm run check:concurrency` | Soma igual: SIM; nenhum saldo negativo: SIM; 100 de 100 respostas 201; 100 transferências novas; tempo total 40 ms |
| `netstat -ano -p TCP` | Só `127.0.0.1:3000` em `LISTENING` |
| Console do servidor | `Servidor escutando em http://127.0.0.1:3000`; uma linha `Transferência concluída` por transferência e `Transferência recusada` com `code` e os campos, sem a `Idempotency-Key` |
| Roteiro de curl do README (PowerShell, execução da U5) | Todos os passos e a seção de idempotência deram os status, corpos e saldos do README (Ana 97500, Bruno 51500, Carla 1000 no fim) |

O roteiro do README na versão Bash não foi executado nesta máquina.

## Navegador

Nenhum teste rodou num navegador real. O comportamento da página (formulários, estados, tempo limite de 10 segundos, reenvio com a mesma chave, texto como texto, teclado, Chrome, Firefox e Edge) fica para a verificação manual da pessoa, em "Como verificar" de `construction/u4-web-ui/functional-design/functional-spec.md`.

## Falhas

Nenhuma. Nenhum comando falhou.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TC-COV-80 | Testing Contract, `obligations.scope_floor` (5 planos) | 80% de linhas | 86,84% só nos arquivos carregados; sem piso por decisão da pessoa | Q1 de `build-and-test-questions.md`; `team.md` Testing Posture; NFR7.1 [Q7] do U1 | build-and-test | N/A (a pessoa confirmou que não há piso de cobertura) |
| TC-CI | Testing Contract, `obligations.scope_floor` | Testes em CI antes do merge | Pendente para o CI Pipeline | `aidlc-state.md`: CI Pipeline ainda à frente | ci-pipeline | N/A (CI Pipeline, mais adiante neste plano, configura o CI para rodar estes testes antes do merge) |
| TC-UNIT | Testing Contract, `strategy_volume` e unit-test-instructions de U1 a U4 | Testes unitários das regras centrais passando | 35 de 35 | Comandos da tabela de testes unitários | build-and-test | Met |
| TC-INT | Testing Contract, `strategy_volume` (fronteiras principais) | Fronteiras entre Units verificadas | 42 de 42 verificações manuais | Seção Integração | build-and-test | Met |
| BUILD | build-instructions | build e lint sem erros | Código 0 nos dois | Tabela Build | build-and-test | Met |
| NFR6.15 | `u5-docs/nfr-requirements/tech-stack-decisions.md` | Prettier sem diferenças | Código 0 | `npx prettier --check` | build-and-test | Met |
| NFR4.2 | `u1-transfer-core/nfr-requirements/performance-requirements.md` | 100 envios simultâneos em menos de 5 s | 40 ms | `npm run check:concurrency` | build-and-test | Met |
| NFR4.4 | `u1-transfer-core/nfr-requirements/reliability-requirements.md` | Soma dos saldos igual, nenhum negativo | Igual; nenhum negativo | `npm run check:concurrency` e script de integração | build-and-test | Met |
| NFR4.1 | `u1-transfer-core/nfr-requirements/scalability-requirements.md` | Uma transferência por chave, sem `await` entre os passos 4 e 6 | Reenvio devolve o mesmo id; 100 chaves, 100 transferências | Integração e `check:concurrency`; teste unitário de idempotência | build-and-test | Met |
| NFR4.5 | `u1-transfer-core/nfr-requirements/reliability-requirements.md` | Recusa sem efeito | Chave de uma recusa aceita depois; soma igual | Integração; teste unitário de recusa | build-and-test | Met |
| NFR4.7 | `u2-accounts/nfr-requirements/reliability-requirements.md` | Recusa não cria conta | 4 contas depois de 9 recusas | Integração | build-and-test | Met |
| NFR4.10 | `u3-history/nfr-requirements/reliability-requirements.md` | Histórico na ordem de `GET /transfers` | Mesma ordem | Integração | build-and-test | Met |
| NFR1.2 | `u1-transfer-core/nfr-requirements/security-requirements.md` | Escuta só em `127.0.0.1` | Só `127.0.0.1:3000` | `netstat` | build-and-test | Met |
| NFR1.4 / NFR1.14 | Requisitos de segurança de U1 e U4 | Sem `Access-Control-Allow-Origin` | Ausente em todas as respostas | Integração | build-and-test | Met |
| NFR5.1 / NFR5.6 / NFR5.8 | Requisitos de segurança de U1, U2 e U3 | `Content-Type: application/json` em sucesso e erro | Presente | Integração | build-and-test | Met |
| NFR5.2 / NFR5.4 | Requisitos de segurança de U1 e U2 | Corpo de 200 kB dá 400 `INVALID_JSON` | 400 `INVALID_JSON` | Integração | build-and-test | Met |
| NFR5.3 / NFR5.5 / NFR5.7 | Requisitos de segurança de U1, U2 e U3 | Entrada validada na fronteira | Recusas esperadas | Integração | build-and-test | Met |
| NFR8.2 | `u1-transfer-core/nfr-requirements/security-requirements.md` | Erro sem stack trace nem caminho | Nenhum encontrado | Integração | build-and-test | Met |
| NFR8.1 / NFR8.3 / NFR8.5 | `u1-transfer-core/nfr-requirements/observability-requirements.md` | Linhas de console da transferência, da recusa e do servidor no ar | Linhas presentes, sem a chave | Console do servidor | build-and-test | Met |
| NFR1.1 / NFR1.6 / NFR1.10 | Requisitos de segurança de U1, U2 e U3 | Nenhuma chamada externa | Só `fetch` relativo em `public/api-client.js` e o roteiro local | Busca em `src/`, `public/` e `scripts/` | build-and-test | Met |
| NFR1.11 | `u4-web-ui/nfr-requirements/performance-requirements.md` | Página só com arquivos de `public/` | Sem `src` ou `href` externos; 5 arquivos servidos | Integração | build-and-test | Met |
| NFR1.15 / NFR5.9 (código) | `u4-web-ui/nfr-requirements/security-requirements.md` | Sem `localStorage`, `sessionStorage`, cookies nem `innerHTML` | Nenhuma ocorrência | Busca no código | build-and-test | Met |
| NFR3.5 | `u4-web-ui/nfr-requirements/security-requirements.md` | Reais para centavos sem ponto flutuante | 8 testes de `money.js` passaram (no Node.js) | `node --test "tests/web/*.test.js"` | build-and-test | Met |
| UI-BROWSER | `u4-web-ui/nfr-requirements/performance-requirements.md` (NFR1.12, NFR1.13), `security-requirements.md` (NFR4.11, NFR5.9 na tela, NFR5.10), `tech-stack-decisions.md` (NFR9.1, NFR9.2) | Comportamento na página no Chrome, no Firefox e no Edge | Não executado num navegador real | Só testes no Node.js; verificação manual pendente | build-and-test | Unverified (só falta a execução num navegador real) |
