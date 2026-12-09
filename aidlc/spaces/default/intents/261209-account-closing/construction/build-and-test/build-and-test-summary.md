# Resumo de Build e Teste — Encerrar conta

## Sources

- [code-generation-plan](../code-generation/code-generation-plan.md), [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-summary](../code-generation/code-summary.md)
- [test-results](test-results.md), [build-instructions](build-instructions.md), [cross-unit-traceability](cross-unit-traceability.md)

## Estado

- Build, lint e Prettier: sem erros (o aviso do Prettier no `README.md` vem do texto solto em UTF-16 que já existia no fim do arquivo).
- Testes: 27 de 27 do backend (5 novos) e 52 de 52 da interface (10 novos, 4 deles do Step 11).
- Correções do Step 11 conferidas: menu de conta encerrada só com saldo, extrato e encerrar sessão; estado vazio "Não há contas ativas para encerrar." com "Encerrar" desativado.
- API e página conferidas na aplicação local; a única verificação que não conferiu foi do script (Ana já estava encerrada no servidor), repetida com Bruno: 422 `BALANCE_NOT_ZERO`.

## Tipos de teste

| Tipo | Resultado |
|---|---|
| Unitário backend (Node.js com tsx) | 27 de 27 |
| Unitário interface (Node.js) | 52 de 52 |
| API e página no ar (script descartável) | 8 de 9, mais a repetição com Bruno (a que não conferiu era do estado do servidor) |
| Navegador | não executado num navegador real |

## Cobertura esperada

Nenhum piso de cobertura (regra do projeto).

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TC-SUITE | Testing Contract | suítes existentes verdes | 22 de 22 e 42 de 42 | test-results.md | build-and-test | Met |
| TC-UNIT | Testing Contract | testes das regras novas | 11 de 11 | test-results.md | build-and-test | Met |
| BUILD | build-instructions | sem erros | código 0 | test-results.md | build-and-test | Met |
| FR1 a FR4, NFR1 | requirements | encerramento lógico, códigos e recusa de transferência | confirmados na API | test-results.md | build-and-test | Met |
| NFR2 | requirements | OpenAPI e README | documentados | test-results.md | build-and-test | Met |
| FR5, FR6, NFR5 | requirements | tela, confirmação, etiquetas no navegador | página e código conferidos; navegador não | test-results.md | build-and-test | Unverified (só falta a execução num navegador real) |

## Prontidão

- Build: pronto. Testes: prontos. Entrega: pronta, com a conferência no navegador a cargo da pessoa.

## Limitações

- A tela de encerramento, a confirmação e as etiquetas não foram usadas num navegador real.
- A aplicação local foi iniciada por esta tarefa (`npm run dev`) e continua no ar. As verificações deixaram as contas fictícias "Conta Para Encerrar" e "Conta Teste Encerramento", ambas encerradas, cada uma com duas transferências de centavos com Ana ou Bruno. Somem ao reiniciar.
