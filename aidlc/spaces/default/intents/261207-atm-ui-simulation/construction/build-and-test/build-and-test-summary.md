# Resumo de Build e Teste — Caixa eletrônico Star Bank

## Sources

- [code-generation-plan](../code-generation/code-generation-plan.md), [unit-test-instructions](../code-generation/unit-test-instructions.md), [code-summary](../code-generation/code-summary.md)
- [test-results](test-results.md), [build-instructions](build-instructions.md), [cross-unit-traceability](cross-unit-traceability.md)

## Estado

- Build, lint e Prettier: sem erros.
- Testes: 42 de 42 da interface (9 novos do mapa de erros) e 22 de 22 do backend.
- Só `public/` (e os testes desta tarefa em `tests/web/`) mudou.
- Step 11 conferido na página e na API: escolha de conta sem saldos; os 16 cenários de erro no popup Star Bank; mensagem de valor inválido sem `INVALID_AMOUNT`; foco preso e devolvido ao campo do erro; sucessos e avisos mantidos.

## Tipos de teste

| Tipo | Resultado |
|---|---|
| Unitário (Node.js) | 42 de 42 da interface; 22 de 22 do backend |
| Página e API no ar (script descartável) | 31 de 31 (só recusas à API, sem criar dados) |
| Navegador | não executado num navegador real |

## Cobertura esperada

Nenhum piso de cobertura (regra do projeto).

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TC-SUITE | Testing Contract | suíte existente verde | 13 de 13 e 22 de 22 | test-results.md | build-and-test | Met |
| TC-UNIT | Testing Contract | testes das regras novas | 29 de 29 | test-results.md | build-and-test | Met |
| BUILD | build-instructions | sem erros | código 0 | test-results.md | build-and-test | Met |
| NFR1 / NFR2 / NFR5 / NFR6 | requirements | API, limite de 10 s, texto seguro, nada novo | confirmados | test-results.md | build-and-test | Met |
| FR2.1 / FR8.1 a FR8.5 | requirements rev6 | escolha sem saldos; erros em popups | código, mapa e API confirmados | test-results.md | build-and-test | Met no código; E7, E9, E13 a E15 sem provocação real |
| UI-BROWSER | requirements FR1 a FR8, NFR3, NFR4, NFR7 | telas, popups e teclado no navegador | não executado num navegador real | só Node.js | build-and-test | Unverified (só falta a execução num navegador real) |

## Prontidão

- Build: pronto. Testes: prontos. Entrega: pronta, com a conferência no navegador a cargo da pessoa.

## Limitações

- As telas e os popups não foram abertos num navegador real.
- E7, E9, E13, E14 e E15 não foram provocados de verdade (dados fictícios ou servidor no ar); ficam cobertos pelo código e pelos testes do mapa.
- O servidor da porta 3000 foi reiniciado entre as rodadas e agora tem só as 3 contas de exemplo.
