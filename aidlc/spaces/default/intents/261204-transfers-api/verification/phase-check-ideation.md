# Verificação de fase — Ideation para Inception

**Feita em:** 2026-12-04, segunda execução. A primeira execução, também neste dia, foi feita depois do fim da Ideation: a verificação deveria ter rodado no Approval & Handoff (Step 4) e foi esquecida. Esta execução repete a checagem depois que os artefatos da Ideation foram atualizados com a mudança de escopo D-24 (interface web, PU-08), a pedido da pessoa.

**Artefatos verificados (lidos até o fim):**
- `ideation/intent-capture/intent-statement.md`
- `ideation/intent-capture/stakeholder-map.md`
- `ideation/scope-definition/scope-document.md`
- `ideation/scope-definition/intent-backlog.md`
- `ideation/approval-handoff/initiative-brief.md`
- `ideation/approval-handoff/decision-log.md`

## Checagens da fronteira

| Checagem | Resultado | Evidência |
|---|---|---|
| Intenção registrada | OK | `intent-statement.md` aprovado em Intent Capture; mudança de escopo anotada em Initial Scope Signal |
| Escopo definido | OK | `scope-document.md` aprovado em Scope Definition; seção Mudança de escopo registra a PU-08 |
| Viabilidade confirmada | OK, sem etapa própria | Feasibility foi pulada com motivo registrado (API local simulada, sem integrações nem requisitos regulatórios); o `initiative-brief.md` registra viabilidade alta. A interface web local não muda essa avaliação |
| Iniciativa aprovada | OK | Approval & Handoff aprovado; recomendação Go no `initiative-brief.md` |

## Intenção, escopo e backlog

| Item do escopo (In Scope) | Proto-Unit | Resultado |
|---|---|---|
| Gestão de contas (criar, listar, consultar) | PU-02 | OK |
| Executar transferência atômica | PU-01, PU-03 | OK |
| Idempotência com `Idempotency-Key` | PU-01, PU-03 | OK |
| Histórico (listar, buscar por ID, por conta) | PU-04 | OK |
| Validações de negócio | PU-01 | OK |
| Tratamento de erros `{ error, code }` | PU-05 | OK |
| Documentação README e OpenAPI | PU-07 | OK |
| Dados iniciais (seed) | PU-06 | OK |
| Testes (exemplos) | Sem proto-Unit próprio | OK; o escopo os trata como Could-have, ligados às regras de PU-01 |
| Interface web de demonstração | PU-08 | OK; incluída em 2026-12-04 (D-24) |

**Cobertura:** 10 de 10 itens do escopo têm proto-Unit ou justificativa (100%).

**Intenção para escopo:** os critérios de sucesso do `intent-statement.md` (regras corretas, OpenAPI, código no GitHub, testes desejáveis) aparecem nos critérios de sucesso do `scope-document.md` e do `initiative-brief.md`, que agora também incluem o uso pela interface web. Os limites (sem login, só BRL, dados em memória) continuam em Out of Scope.

## Consistência da mudança de escopo (D-24)

| Artefato | Registra a interface web | Mesmo servidor, sem CORS | Desenho visual adiado |
|---|---|---|---|
| `intent-statement.md` | Sim | Sim | Sim |
| `stakeholder-map.md` | Sim (canal do desenvolvedor) | Não se aplica | Não se aplica |
| `scope-document.md` | Sim | Sim | Sim |
| `intent-backlog.md` | Sim (PU-08) | Sim | Sim |
| `initiative-brief.md` | Sim (intenção, escopo, backlog, cronograma, critérios) | Sim | Sim |
| `decision-log.md` | Sim (D-24; D-03 marcada como substituída) | Sim | Sim |

Nenhum artefato da Ideation ainda descreve o projeto só como API. A D-03 mantém o texto original, marcado como substituído pela D-24.

## Avisos

1. **Mudança feita depois das aprovações.** A interface web foi incluída depois da aprovação de Scope Definition e de Approval & Handoff; os artefatos foram atualizados a pedido da pessoa, sem reabrir essas etapas.
2. **Testes.** O escopo previa exemplos de testes; as práticas aprovadas os tornam opcionais, sem cobertura mínima nem CI. Não há conflito, só uma redução registrada pela pessoa.
3. **Mockups.** `rough-mockups` e `refined-mockups` estão fora do plano; o desenho visual da interface fica para uma etapa posterior, ainda sem etapa definida no plano.

## Contradições

Nenhuma contradição aberta entre intenção, escopo, backlog, brief e registro de decisões.

## Aprovação humana

- [ ] A pessoa revisou esta verificação
