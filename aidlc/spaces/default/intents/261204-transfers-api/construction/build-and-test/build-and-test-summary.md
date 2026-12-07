# Resumo de Build e Teste

## Sources

- [code-generation-plan](../u1-transfer-core/code-generation/code-generation-plan.md), [unit-test-instructions](../u1-transfer-core/code-generation/unit-test-instructions.md) e [code-summary](../u1-transfer-core/code-generation/code-summary.md) de U1, e os mesmos três arquivos de [U2](../u2-accounts/code-generation/code-summary.md), [U3](../u3-history/code-generation/code-summary.md), [U4](../u4-web-ui/code-generation/code-summary.md) e [U5](../u5-docs/code-generation/code-summary.md)
- Requisitos e desenhos não funcionais em `construction/*/nfr-requirements/` e `construction/*/nfr-design/`
- [test-results](test-results.md), [build-instructions](build-instructions.md), [integration-test-instructions](integration-test-instructions.md), [cross-unit-traceability](cross-unit-traceability.md)
- Decisão Q1 em [build-and-test-questions](build-and-test-questions.md)

## Estado do build

- `npm run build`, `npm run lint` e `npx prettier --check README.md docs/openapi.yaml`: código 0.
- Pré-requisito: Node.js 22 ou mais novo e `npm install`.

## Tipos de teste

| Tipo | Onde | Resultado |
|---|---|---|
| Unitário (opcional) | `src/services/*.test.ts` (U1 a U3), `tests/web/*.test.js` (U4), no Node.js | 35 de 35 passaram |
| Integração (manual) | Aplicação real em `127.0.0.1:3000`, [integration-test-instructions](integration-test-instructions.md) | 42 de 42 verificações; roteiro do README em PowerShell sem diferenças |
| Concorrência (manual) | `npm run check:concurrency` | 100 de 100; soma igual; 40 ms |
| Navegador | Verificação manual da U4 | Não executado num navegador real |
| Desempenho e segurança dedicados | Não gerados: a estratégia é Standard e os requisitos de desempenho e segurança são verificados acima | Não se aplica |

## Cobertura esperada

Sem piso de cobertura, nem para o projeto nem por Unit: a pessoa confirmou em Q1 a decisão já tomada (prática da equipe, NFR7.1 [Q7] do U1 e regra do projeto). Medição informativa: 86,84% de linhas nos arquivos carregados pelos testes. Por Unit: U1 a U3 têm testes das regras de serviço; U4 tem testes de `money.js` e `transfer-attempt.js`; U5 não tem testes automatizados.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TC-COV-80 | Testing Contract, `scope_floor` | 80% de linhas | Sem piso por decisão da pessoa (86,84% informativo) | Q1; `team.md`; NFR7.1 | build-and-test | N/A (a pessoa confirmou que não há piso de cobertura) |
| TC-CI | Testing Contract, `scope_floor` | Testes em CI antes do merge | Sem CI: CI Pipeline pulado a pedido da pessoa | `aidlc-state.md` | build-and-test | N/A (o plano não roda o CI Pipeline) |
| TC-UNIT | Testing Contract, `strategy_volume` | Testes unitários passando | 35 de 35 | test-results.md | build-and-test | Met |
| TC-INT | Testing Contract, `strategy_volume` | Fronteiras verificadas | 42 de 42 | test-results.md | build-and-test | Met |
| BUILD | build-instructions | build e lint sem erros | Código 0 | test-results.md | build-and-test | Met |
| NFR6.15 | U5 tech-stack-decisions | Prettier sem diferenças | Código 0 | test-results.md | build-and-test | Met |
| NFR4.2 | U1 performance-requirements | Menos de 5 s para 100 envios | 40 ms | `check:concurrency` | build-and-test | Met |
| NFR4.4 | U1 reliability-requirements | Soma igual, nenhum negativo | Igual | `check:concurrency` | build-and-test | Met |
| NFR4.1 | U1 scalability-requirements | Uma transferência por chave | Confirmado | test-results.md | build-and-test | Met |
| NFR4.5 | U1 reliability-requirements | Recusa sem efeito | Confirmado | test-results.md | build-and-test | Met |
| NFR4.7 | U2 reliability-requirements | Recusa não cria conta | Confirmado | test-results.md | build-and-test | Met |
| NFR4.10 | U3 reliability-requirements | Ordem do histórico | Confirmado | test-results.md | build-and-test | Met |
| NFR1.2 | U1 security-requirements | Só `127.0.0.1` | Confirmado | `netstat` | build-and-test | Met |
| NFR1.4 / NFR1.14 | U1 e U4 security-requirements | Sem CORS | Confirmado | test-results.md | build-and-test | Met |
| NFR5.1 / NFR5.6 / NFR5.8 | U1, U2 e U3 security-requirements | JSON em sucesso e erro | Confirmado | test-results.md | build-and-test | Met |
| NFR5.2 / NFR5.4 | U1 e U2 security-requirements | 200 kB dá `INVALID_JSON` | Confirmado | test-results.md | build-and-test | Met |
| NFR5.3 / NFR5.5 / NFR5.7 | U1, U2 e U3 security-requirements | Validação na fronteira | Confirmado | test-results.md | build-and-test | Met |
| NFR8.2 | U1 security-requirements | Erro sem detalhes internos | Confirmado | test-results.md | build-and-test | Met |
| NFR8.1 / NFR8.3 / NFR8.5 | U1 observability-requirements | Linhas de console | Confirmado | Console do servidor | build-and-test | Met |
| NFR1.1 / NFR1.6 / NFR1.10 | U1, U2 e U3 security-requirements | Sem chamadas externas | Confirmado | Busca no código | build-and-test | Met |
| NFR1.11 | U4 performance-requirements | Só arquivos de `public/` | Confirmado | test-results.md | build-and-test | Met |
| NFR1.15 / NFR5.9 (código) | U4 security-requirements | Sem armazenamento nem `innerHTML` | Confirmado | Busca no código | build-and-test | Met |
| NFR3.5 | U4 security-requirements | Conversão sem ponto flutuante | 8 testes no Node.js | test-results.md | build-and-test | Met |
| UI-BROWSER | U4 NFR1.12, NFR1.13, NFR4.11, NFR5.9 na tela, NFR5.10, NFR9.1, NFR9.2 | Comportamento da página nos três navegadores | Não executado num navegador real | Só testes no Node.js | build-and-test | Unverified (só falta a execução num navegador real) |

## Prontidão

- **Build**: pronto.
- **Testes**: prontos. Todos os comandos passaram; todas as metas aplicáveis estão `Met`, exceto o comportamento da página no navegador, que só falta verificar num navegador real.
- **Entrega**: pronta para as próximas etapas (o CI Pipeline foi pulado a pedido da pessoa), com a verificação manual da interface no navegador ainda pendente.

## Limitações e pendências

- A interface web não foi verificada num navegador real. Os testes da U4 rodaram no Node.js e cobrem só a conversão de valores e a regra da `Idempotency-Key`.
- O roteiro de curl do README em Bash não foi executado nesta máquina (só a versão PowerShell).
- Ponto em aberto do U3, mantido como está: um id com codificação percentual inválida (`/transfers/%zz`) recebe 404 `NOT_FOUND`, e não 400 `INVALID_ID`.
