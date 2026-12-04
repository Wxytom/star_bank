**Collaborator:** aidlc-quality-agent

## Contribution

### Revisão da Postura de Testes

**Methodology field:** O valor `test-after` está **válido** (pertence ao conjunto permitido: `tdd | bdd | atdd | test-after | custom`).

**Apropriação para o escopo:**
- Piso de 80% de cobertura de linhas é **adequado** para escopo `feature` conforme `org.md` § Testing Posture.
- O ordering descrito ("implementar camada, depois testar") é consistente com `test-after` e alinhado ao framework default.
- Framework Jest é escolha **sólida** para Node.js/TypeScript; é o padrão da comunidade e está bem documentado.

**Gates de qualidade:**
- `npm test` antes de merge é **bem definido** e alinhado ao gate de qualidade esperado.
- **Gap identificado:** Falta especificar **quem executa** o gate em CI. O rascunho menciona "execução em CI antes de merge", mas:
  - Projeto solo acadêmico sem CI configurado (greenfield).
  - A prática deveria esclarecer: será GitHub Actions? Será apenas execução local manual?
  - **Recomendação:** Adicionar uma linha em `team-practices.md` § Testing Posture esclarecendo se CI será configurado (ex.: GitHub Actions com `npm test` no workflow) ou se o gate será apenas execução local manual antes de squash-merge.

**Cobertura vs estratégia de testes:**
- O rascunho corretamente observa que "a estratégia de testes ativa (Minimal, Targeted, Comprehensive) ainda será definida" e que os pisos são aditivos.
- **Recomendação:** Na entrevista humana, confirmar se o desenvolvedor entende a diferença entre:
  - **Cobertura de linhas** (80% threshold) — métrica quantitativa.
  - **Estratégia de testes** (Minimal/Targeted/Comprehensive) — breadth de tipos de teste (unit, integration, contract, security).
- Para escopo `feature` acadêmico, a estratégia **Targeted** ou **Minimal** é provavelmente suficiente (unit tests cobrindo happy path e principais error paths; nenhum teste e2e necessário para API local).

---

### Revisão das Regras Mandated

**Pontos fortes:**
1. ✅ ALWAYS escrever testes para cenários de validação de negócio — **bem especificado** (valor positivo, saldo suficiente, contas distintas, idempotência).
2. ✅ ALWAYS executar `npm test` antes de squash-merge — **clara** e acionável.
3. ✅ ALWAYS usar TypeScript strict mode — **boa prática** e alinhada ao rascunho de code style.
4. ✅ ALWAYS validar saldo disponível antes de débito — **derivada de requisito de negócio Must-have**.
5. ✅ ALWAYS garantir atomicidade — **corretamente identificada** como mitigação de risco técnico alto (estado parcial).
6. ✅ ALWAYS retornar códigos HTTP e estruturas de erro consistentes — **alinhada ao escopo** (tratamento de erros padronizado).

**Gaps e melhorias sugeridas:**
1. **Gap: Assertividade dos testes**
   - A regra atual ("NEVER escrever testes que sempre passam") está em Forbidden, mas **falta uma regra Mandated positiva** sobre o que constitui um teste válido.
   - **Sugestão de adição a Mandated:**
     ```
     ALWAYS escrever testes com asserções específicas e verificáveis; cada teste deve validar um comportamento esperado (ex.: status code, estrutura de resposta, mudança de estado) e ter pelo menos um caso em que falharia se a implementação estivesse incorreta
     ```

2. **Gap: Cobertura de edge cases**
   - Regra atual menciona "cenários de validação de negócio" mas não especifica **edge cases e boundary conditions** (ex.: valor zero, valor negativo, `Idempotency-Key` duplicado, conta inexistente).
   - **Sugestão de ajuste à regra existente:**
     ```
     ALWAYS escrever testes para cenários de validação de negócio (valor positivo, saldo suficiente, contas distintas, idempotência) **e casos de borda** (valor zero, valor negativo, saldo insuficiente, `Idempotency-Key` duplicado, conta inexistente)
     ```

3. **Gap: Isolamento de testes**
   - Nenhuma regra aborda **independência de testes** (critical para test-after ordering e para evitar flaky tests em CI).
   - **Sugestão de adição a Mandated:**
     ```
     ALWAYS garantir que cada teste seja independente; testes não devem depender de ordem de execução, estado compartilhado ou outros testes (usar setup/teardown adequados, fixtures independentes)
     ```

4. **Gap: Nomenclatura de testes**
   - Nenhuma regra sobre **descritibilidade** de test cases (importante para manutenibilidade e troubleshooting).
   - **Sugestão de adição a Mandated:**
     ```
     ALWAYS nomear testes de forma descritiva seguindo padrão "should [behavior] when [condition]" ou similar (ex.: "should return 422 when transfer amount is negative"); nomes de teste devem documentar comportamento esperado sem necessidade de ler a implementação
     ```

---

### Revisão das Regras Forbidden

**Pontos fortes:**
1. ✅ NEVER fazer merge sem testes passando — **crítica** e alinhada ao gate de qualidade.
2. ✅ NEVER escrever testes que sempre passam — **bem identificada** (evita false positives).
3. ✅ NEVER ignorar warnings de linter ou TypeScript — **alinhada ao code style** e crucial para type safety.

**Gaps e melhorias sugeridas:**
1. **Gap: Cobertura mínima não atingida**
   - Falta regra explícita sobre o que fazer se cobertura de 80% **não for atingida**.
   - **Sugestão de adição a Forbidden:**
     ```
     NEVER fazer merge para `main` se cobertura de testes estiver abaixo de 80% (relatório de cobertura gerado por `npm test -- --coverage`); gaps de cobertura devem ser endereçados com testes adicionais, não com exclusões de arquivos do coverage report
     ```

2. **Gap: Supressão de falhas de teste**
   - Falta regra sobre `.skip()`, `.only()`, ou comentar testes falhando.
   - **Sugestão de adição a Forbidden:**
     ```
     NEVER usar `.skip()`, `.only()` ou comentar testes falhando para "passar o CI"; testes falhando indicam comportamento quebrado ou expectativas desatualizadas e devem ser corrigidos ou removidos explicitamente com justificativa
     ```

3. **Gap: Mocking excessivo**
   - Para projeto acadêmico focado em lógica de negócio, **mocking excessivo** pode mascarar bugs de integração.
   - **Sugestão de adição a Forbidden:**
     ```
     NEVER fazer mock de toda a lógica de negócio em testes unitários; mocks devem ser usados para dependências externas (ex.: chamadas HTTP, file I/O) mas não para validações de negócio internas (ex.: `validateBalance`, `checkIdempotency`), que devem ser testadas diretamente
     ```

---

### Perguntas Abertas para Entrevista Humana

**Questões críticas de postura de testes:**

1. **Metodologia preferida:**
   - Você prefere **test-after** (implementar, depois testar) ou gostaria de experimentar **TDD** (escrever teste falhando, implementar, refatorar) para este projeto acadêmico?
   - Se TDD: o ordering muda para "escrever teste para a próxima capacidade, implementar até passar, refatorar, repetir".
   - **Por que perguntar:** TDD é uma habilidade valiosa para portfólio acadêmico e poderia ser um objetivo de aprendizado; test-after é mais rápido para MVPs.

2. **Estratégia de testes:**
   - Qual estratégia de testes você prefere: **Minimal** (unit tests de happy path + principais error paths), **Targeted** (+ integration tests de endpoints), ou **Comprehensive** (+ contract tests, security tests)?
   - Para escopo `feature` acadêmico, Minimal ou Targeted são suficientes; Comprehensive pode ser over-engineering.
   - **Por que perguntar:** Define breadth de tipos de teste e esforço de QA.

3. **CI/CD:**
   - Você planeja configurar **GitHub Actions** (ou outro CI) para executar `npm test` automaticamente em cada push/PR, ou pretende executar testes apenas localmente antes de squash-merge?
   - **Por que perguntar:** Afeta a redação do gate de qualidade em `team-practices.md` e a viabilidade de "execução em CI antes de merge".

4. **Cobertura de testes:**
   - O piso de **80% de cobertura de linhas** é apropriado, ou você prefere outro threshold (ex.: 70% para MVP rápido, 90% para rigor acadêmico)?
   - Você quer gerar **relatório de cobertura** (`npm test -- --coverage`) e falhá-lo se threshold não for atingido, ou apenas monitorar informalmente?
   - **Por que perguntar:** 80% é default do framework para escopo `feature`, mas pode ser ajustado conforme objetivo de aprendizado.

5. **Ferramental de testes:**
   - Jest é o framework preferido, ou você gostaria de usar **Vitest** (mais rápido para projetos TypeScript) ou **Mocha + Chai** (mais modular)?
   - **Por que perguntar:** Jest é padrão, mas alternativas podem ter vantagens de performance ou DX.

6. **Edge cases e boundary conditions:**
   - Você quer que a suíte de testes cubra explicitamente **todos os edge cases** listados no Initiative Brief (valor zero, negativo, conta inexistente, `Idempotency-Key` duplicado), ou apenas os cenários principais (happy path + principais error paths)?
   - **Por que perguntar:** Define breadth de test cases e esforço de implementation.

7. **Testes de integração:**
   - Você quer testes de integração que **iniciem o servidor Express** e façam requisições HTTP reais (usando supertest ou similar), ou apenas testes unitários de handlers/services isolados?
   - **Por que perguntar:** Testes de integração são mais robustos mas mais lentos; para API local acadêmica, podem ser valiosos para demonstrar funcionamento end-to-end.

8. **Test data:**
   - Você quer usar **fixtures fixas** (ex.: contas pré-definidas em JSON) ou **factories/builders** (ex.: biblioteca como `@faker-js/faker` para gerar dados sintéticos)?
   - **Por que perguntar:** Fixtures são simples mas podem criar dependências entre testes; factories dão independência mas adicionam complexidade.

---

### Resumo de Gaps Identificados

| Gap | Categoria | Criticidade | Sugestão |
|-----|-----------|-------------|----------|
| CI não especificado | Testing Posture | 🟡 Média | Esclarecer se GitHub Actions será configurado ou gate será local manual |
| Assertividade de testes (Mandated) | Testing Posture | 🟡 Média | Adicionar regra positiva sobre asserções específicas e verificáveis |
| Cobertura de edge cases (Mandated) | Testing Posture | 🟢 Baixa | Ajustar regra existente para incluir casos de borda explícitos |
| Isolamento de testes (Mandated) | Testing Posture | 🟡 Média | Adicionar regra sobre independência de testes |
| Nomenclatura de testes (Mandated) | Testing Posture | 🟢 Baixa | Adicionar regra sobre nomes descritivos |
| Cobertura mínima não atingida (Forbidden) | Testing Posture | 🔴 Alta | Adicionar regra proibindo merge com cobertura < 80% |
| Supressão de falhas (Forbidden) | Testing Posture | 🔴 Alta | Adicionar regra proibindo `.skip()`, `.only()`, testes comentados |
| Mocking excessivo (Forbidden) | Testing Posture | 🟢 Baixa | Adicionar regra sobre quando **não** fazer mock |

---

## Positions

**AGREE:** A metodologia `test-after` é apropriada como default para projeto acadêmico solo, especialmente se o desenvolvedor não tem experiência prévia com TDD. É uma escolha pragmática que permite foco em entregar funcionalidades enquanto mantém gate de qualidade. Se o desenvolvedor quiser experimentar TDD como objetivo de aprendizado, isso deve ser afirmado explicitamente na entrevista humana e o ordering ajustado em `team-practices.md`.

**AGREE:** O piso de 80% de cobertura de linhas é **adequado** para escopo `feature` conforme `org.md` § Testing Posture. No entanto, **falta regra Forbidden** proibindo merge com cobertura abaixo do threshold. Sem essa regra, o piso é aspiracional mas não enforced. Recomendo adicionar a regra Forbidden sobre cobertura mínima.

**AGREE:** A lista de cenários principais (valor positivo, saldo suficiente, contas distintas, idempotência) em Mandated é **bem identificada** e alinhada aos requisitos Must-have do Initiative Brief. No entanto, **falta menção explícita a edge cases** (valor zero, negativo, conta inexistente). Recomendo ajustar a regra para incluir "e casos de borda" ou listar os edge cases explicitamente.

**OBJECT:** A regra "NEVER escrever testes que sempre passam" está bem intencionada mas é **apenas prescritiva negativa** (o que não fazer). Falta uma regra Mandated **positiva** sobre o que constitui um teste válido (asserções específicas, verificabilidade, fail case). Sem a regra positiva, agentes podem evitar testes triviais mas não saber o que escrever no lugar. Recomendo adicionar regra Mandated sobre assertividade.

**OBJECT:** A regra "ALWAYS executar `npm test` localmente antes de fazer squash-merge" menciona "execução em CI antes de merge" em `team-practices.md` § Testing Posture, mas **não há CI configurado** (projeto greenfield). Essa inconsistência pode confundir agentes ou criar expectativa de CI que não existe. Recomendo esclarecer em `team-practices.md` se CI será configurado (ex.: GitHub Actions) ou se o gate será apenas execução local manual. Se local manual, remover menção a "CI" da seção Testing Posture.

**AGREE:** A regra "NEVER fazer merge sem testes passando" é **crítica** e bem posicionada em Forbidden. No entanto, ela se refere a "PR" em um contexto de projeto solo acadêmico onde pode não haver PRs formais (apenas branches de Bolt e squash-merge). Recomendo ajustar redação para "NEVER fazer merge para `main` sem a suíte de testes passando (mesmo em projeto solo, gates de qualidade não são opcionais)" para tornar claro que se aplica a squash-merge também.

**AGREE:** A regra "NEVER ignorar warnings do ESLint ou erros de tipo do TypeScript" é **excelente** e alinhada ao princípio de code quality. TypeScript strict mode + ESLint são ferramentas de qualidade preventiva que complementam testes. Manter essa regra sem alterações.

**OBJECT:** Falta regra sobre **isolamento e independência de testes**. Test-after ordering e CI execution requerem que testes sejam independentes (sem dependências de ordem de execução ou estado compartilhado). Sem essa regra, agentes podem escrever testes que passam localmente mas falham em CI (ou vice-versa) devido a race conditions ou ordem não determinística. Recomendo adicionar regra Mandated sobre independência de testes.

**AGREE:** A regra "NEVER usar `Idempotency-Key`" (na verdade "ALWAYS usar") está corretamente posicionada tanto em Mandated (uso obrigatório) quanto em Forbidden (implementação sem controle). A idempotência é requisito de negócio crítico e risco técnico alto identificado no Initiative Brief; capturá-la em regras garante que agentes nunca a ignorem.

**OBJECT:** Falta regra sobre **supressão de falhas de teste** (`.skip()`, `.only()`, testes comentados). Essas práticas são code smells comuns quando desenvolvedores querem "passar o CI" sem resolver a causa raiz. Para projeto acadêmico onde a qualidade é objetivo de aprendizado, essa regra é importante. Recomendo adicionar a Forbidden.

**AGREE:** A regra "NEVER adicionar dependências sem justificativa" é **apropriada** para contexto acadêmico e alinhada ao princípio de manter `package.json` enxuto. Over-engineering é risco real em projetos solo onde não há code review. Manter essa regra sem alterações.

**OBJECT:** Falta regra sobre **mocking**. Para projeto focado em lógica de negócio (validações, atomicidade), mocking excessivo pode mascarar bugs. Testes devem validar comportamento real de funções como `validateBalance`, `checkIdempotency`, não suas versões mockadas. Recomendo adicionar regra Forbidden sobre quando **não** fazer mock (lógica de negócio interna vs dependências externas).

**AGREE:** As perguntas abertas identificadas (metodologia, estratégia, CI/CD, cobertura, ferramental, edge cases, testes de integração, test data) são **pertinentes** e devem ser endereçadas na entrevista humana. Essas respostas permitirão refinar `team-practices.md` e `discovered-rules.md` de forma específica ao contexto e objetivos de aprendizado do desenvolvedor.
