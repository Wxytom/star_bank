# Perguntas da Entrevista de Práticas — API de Transferências Bancárias Simulada

> **Propósito:** Confirmar, ajustar ou rejeitar as práticas sugeridas baseadas nos defaults do framework (`org.md`) e nas recomendações dos agentes de suporte. Captura suas preferências pessoais para o projeto acadêmico.
> 
> **Instruções:** Para cada pergunta, escolha uma opção (A, B, C) ou escreva sua própria resposta na opção X. Deixe a tag `[Answer]:` em branco — ela será preenchida quando você responder.

---

## Q1. Metodologia de Testes

Você prefere **escrever os testes antes** (TDD — Test-Driven Development) ou **depois de implementar a funcionalidade** (test-after)? TDD é uma habilidade valiosa para portfólio acadêmico, mas test-after é mais rápido para MVPs.

**A.** Escrever testes **depois** da implementação (test-after) — implementar camada, testar camada, repetir  
**B.** Escrever testes **antes** da implementação (TDD) — escrever teste falhando, implementar até passar, refatorar, repetir  
**C.** Começar com TDD no primeiro módulo (walking skeleton) para aprender, depois continuar com test-after  

[Answer]: A. Test-after, pela simplicidade.

---

## Q2. Tipos de Testes

Além de testes unitários (que testam funções isoladas), você quer também **testes de integração HTTP** que iniciem o servidor Express e façam requisições reais aos endpoints? Testes de integração são mais robustos mas mais lentos.

**A.** Apenas testes unitários (validações, regras de negócio) — mais rápidos e suficientes para lógica de negócio  
**B.** Testes unitários + testes de integração HTTP com supertest — testam endpoints de ponta a ponta  
**C.** Começar com unitários no skeleton, adicionar integração HTTP nos Bolts seguintes  

[Answer]: A. Apenas testes unitários simples como exemplos opcionais das regras de negócio; integração HTTP fica fora do escopo inicial.

---

## Q3. Cobertura de Código

O padrão sugerido é **80% de cobertura de linhas** (apropriado para projetos de tipo `feature`). Você quer manter esse piso, aumentá-lo para rigor acadêmico, ou reduzi-lo para MVP rápido?

**A.** 80% — padrão do framework, equilibrado entre qualidade e velocidade  
**B.** 90% ou mais — rigor acadêmico, aprendizado focado em qualidade  
**C.** 70% — MVP rápido, foco em funcionalidades principais  

[Answer]: X. Sem percentual mínimo de cobertura. Testes e cobertura são desejáveis mas não obrigatórios para concluir a entrega.

---

## Q4. Execução de Testes

Você planeja configurar **GitHub Actions** (ou outro CI) para executar testes automaticamente em cada push, ou vai executar os testes apenas localmente antes de fazer merge?

**A.** Apenas local manual — executar `npm test` antes de squash-merge (simples, sem overhead de configuração)  
**B.** Configurar GitHub Actions — testes rodam automaticamente em cada push (aprendizado adicional, mais profissional)  
**C.** Local manual agora, CI mais tarde se houver tempo  

[Answer]: X. Sem CI neste exercício. Testes locais são opcionais se houver tempo; GitHub Actions fica fora do escopo.

---

## Q5. Configuração do Prettier

O Prettier formata código automaticamente. Você tem preferências específicas de estilo (aspas simples vs duplas, trailing commas, etc.) ou aceita os defaults do Prettier?

**A.** Defaults do Prettier — sem configuração extra, funciona direto  
**B.** Aspas simples, trailing commas em objetos multi-linha, ponto-e-vírgula sempre  
**C.** Aspas duplas, trailing commas sempre, sem ponto-e-vírgula (estilo moderno JS)  

[Answer]: A. Defaults do Prettier.

---

## Q6. Preset do ESLint

Qual preset do ESLint você prefere para TypeScript? O `@typescript-eslint/recommended` é padrão; `airbnb-typescript` é mais rigoroso.

**A.** `@typescript-eslint/recommended` — padrão da comunidade, equilibrado  
**B.** `airbnb-typescript` — rigoroso, ensina boas práticas (mais warnings a resolver)  
**C.** `@typescript-eslint/recommended` + `eslint-plugin-security` para detectar padrões inseguros  

[Answer]: A. @typescript-eslint/recommended — padrão da comunidade, equilibrado. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q7. Format-on-Save no VS Code

Você quer que o VS Code (ou sua IDE) formate código automaticamente ao salvar, ou prefere formatar manualmente com `npm run format` antes de merge?

**A.** Format-on-save no VS Code (`.vscode/settings.json`) — código sempre formatado  
**B.** Apenas gate manual (`npm run lint` e `npm run format` antes de merge) — controle explícito  
**C.** Format-on-save + gate manual para garantir  

[Answer]: A. Format-on-save no VS Code — código sempre formatado. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q8. Construir um Slice Mínimo Primeiro (Walking Skeleton)

Um "walking skeleton" é uma versão mínima que roda de ponta a ponta, construída primeiro para provar que as peças se conectam antes de adicionar funcionalidades completas. Você quer construir esse slice mínimo (uma transferência simples funcionando) e validá-lo antes de prosseguir para outros módulos?

**A.** Sim — validar slice mínimo primeiro (reduz risco, mais estruturado)  
**B.** Não — ir direto para a construção completa das funcionalidades (mais rápido para MVP)  

[Answer]: A. Sim — construir walking skeleton e validar manualmente com Postman ou curl; testes automatizados continuam opcionais.

---

## Q9. Localização dos Arquivos de Teste

Você prefere manter os arquivos de teste ao lado do código (ex.: `transfer-service.ts` + `transfer-service.test.ts` na mesma pasta) ou em uma pasta separada `tests/`?

**A.** Ao lado do código (`src/services/transfer-service.test.ts`) — fácil de encontrar e manter sincronizado  
**B.** Pasta separada `tests/` espelhando estrutura de `src/` — separação clara entre código e testes  

[Answer]: A. Ao lado do código — fácil de encontrar e manter sincronizado. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q10. Arquitetura de Camadas

Como você quer organizar o código da API? Uma estrutura pragmática (routes → controllers → services) é comum para APIs REST simples.

**A.** Estrutura pragmática: `routes/` → `controllers/` → `services/` → `models/` (padrão para API REST Node.js)  
**B.** Estrutura mais simples: `routes/` → `services/` (sem camada de controller separada)  
**C.** Clean Architecture completa com casos de uso, entidades, adaptadores (mais complexo, aprendizado extra)  

[Answer]: A. Estrutura pragmática: routes/ → controllers/ → services/ → models/, sem Clean Architecture completa.

---

## Q11. Biblioteca de Logging

Para projeto acadêmico, você quer usar `console.log`/`console.warn`/`console.error` (simples, sem overhead) ou uma biblioteca dedicada como Winston ou Pino (mais profissional)?

**A.** `console.log`/`console.warn`/`console.error` — simples, direto, sem dependências extras  
**B.** Winston — logging estruturado, níveis configuráveis, aprendizado adicional  
**C.** Pino — logging JSON rápido, aprendizado adicional  

[Answer]: A. console.log/warn/error — simples, sem dependências extras. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q12. Rate Limiting

Rate limiting protege a API de requisições abusivas (ex.: máximo 100 req/min por IP). Mesmo para projeto local, demonstra consciência de segurança. Você quer implementar rate limiting básico com `express-rate-limit`?

**A.** Sim — adicionar rate limiting básico (5 linhas de código, demonstra princípio de segurança)  
**B.** Não — fora de escopo para projeto local acadêmico (evita complexidade extra)  

[Answer]: B. Não — fora de escopo para projeto local acadêmico. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q13. CORS

CORS controla quais origens podem acessar a API. Você planeja consumir esta API de um frontend local (ex.: SPA em React/Vue) ou apenas testar com curl/Postman?

**A.** Apenas curl/Postman — desabilitar CORS ou deixar padrão  
**B.** Consumir de frontend local (ex.: `http://localhost:3000`) — configurar CORS explicitamente para essa origem  
**C.** Não sei ainda — deixar padrão por enquanto  

[Answer]: B. Consumir de frontend local — configurar CORS explicitamente para a origem da interface web.

---

## Q14. Security Headers

Headers HTTP de segurança (ex.: `X-Content-Type-Options`, `X-Frame-Options`) protegem contra vulnerabilidades de navegador. O middleware `helmet` adiciona esses headers automaticamente em uma linha de código. Você quer usar `helmet`?

**A.** Sim — adicionar `helmet` para security headers automáticos (uma linha, boas práticas)  
**B.** Não — API JSON local, considero desnecessário para escopo acadêmico  

[Answer]: B. Não — API JSON local, desnecessário para escopo acadêmico. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q15. Threat Modelling

Threat modelling é analisar ameaças potenciais (ex.: injeção, DoS) e documentar mitigações. Para projeto acadêmico, um exercício leve (1-2 horas) demonstra consciência de segurança. Você está disposto a fazer um threat modelling leve e documentá-lo em `THREAT_MODEL.md`?

**A.** Sim — exercício leve de threat modelling (demonstra pensamento de segurança proativo)  
**B.** Não — prefiro focar apenas em implementação e testes funcionais  

[Answer]: B. Não — focar apenas em implementação e testes funcionais. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q16. Git Tags para Marcos

Você quer usar tags de versionamento semântico (ex.: `v1.0.0` ao concluir requisitos Must-have) para marcar marcos do projeto?

**A.** Sim — adicionar tags para marcos (ex.: `v0.1.0` skeleton, `v1.0.0` Must-have completo)  
**B.** Não — histórico de commits é suficiente para entrega acadêmica  

[Answer]: B. Não — histórico de commits suficiente para entrega acadêmica. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## Q17. Dados de Teste

Como você quer gerar dados de teste para testes unitários/integração?

**A.** Fixtures fixas — JSON com contas/valores pré-definidos (simples, determinístico)  
**B.** Factories/builders — biblioteca como `@faker-js/faker` para gerar dados sintéticos (mais flexível, testes independentes)  
**C.** Fixtures para skeleton/principal, factories se necessário depois  

[Answer]: A. Fixtures fixas — JSON simples e determinístico. (Sugestão aceita pelo usuário na confirmação em bloco.)

---

## X. Outras Preferências ou Ajustes

Há alguma prática, ferramenta ou convenção específica que você quer usar neste projeto (ou que deve ser evitada)? Liste aqui qualquer preferência pessoal, requisito do curso, ou ajuste às sugestões acima.

[Answer]: O projeto é uma simulação acadêmica local, com dados fictícios, sem integração bancária, dinheiro real ou uso em produção. Incluir uma interface web simples para demonstração local. A interface deve permitir criar contas fictícias, consultar saldos e histórico, e fazer transferências. Se a interface e a API usarem endereços locais diferentes, permitir CORS apenas para a origem local da interface. Manter tudo simulado, sem login ou integração bancária real.

---

## Consolidated Summary Confirmation

- Testes: test-after; apenas testes unitários simples e opcionais das regras de negócio; sem cobertura mínima; sem CI.
- Estilo: Prettier com defaults; @typescript-eslint/recommended; format-on-save no VS Code.
- Walking skeleton: sim, validado manualmente com Postman ou curl.
- Estrutura: routes, controllers, services, models; testes ao lado do código; console.log simples; fixtures fixas.
- Segurança: sem rate limiting, sem helmet, sem threat modelling; CORS apenas para a origem local da interface web.
- Entrega: sem tags de versão; histórico de commits basta.
- Contexto: simulação acadêmica local, dados fictícios, sem login, integração bancária, dinheiro real ou uso em produção; interface web simples de demonstração (PU-08).

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---

**Próximos passos após a entrevista:**
1. As respostas serão integradas aos artefatos de práticas
2. Regras Mandated/Forbidden serão ajustadas conforme suas escolhas
3. As práticas afirmadas serão promovidas para `memory/team.md`
4. O stage Practices Discovery será marcado como completo
