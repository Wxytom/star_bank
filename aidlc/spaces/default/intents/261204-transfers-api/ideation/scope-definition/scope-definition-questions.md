# Scope Definition Questions

## Q1. [Produto] Capacidades essenciais vs. desejáveis

Considerando que a API simula transferências bancárias, quais capacidades são obrigatórias para o exercício ser considerado completo, e quais são desejáveis mas podem ser deixadas para depois?

A. Apenas criar/listar contas e executar transferências (mínimo viável)
B. A + consultar saldo e histórico de transferências por conta
C. A + B + endpoints de administração (resetar estado, listar todas as transferências)
D. A + B + C + validações adicionais (limites diários, categorização de transferências)
X. Other (please specify)

[Answer]: X. Other (please specify) — A + B, mais listar todas as transferências e buscar uma pelo ID. Também incluir Idempotency-Key e as validações básicas de transferência. Deixar para depois o endpoint administrativo de reset, limites diários e categorias.

---

## Q2. [Produto] Prioridade: valor entregue vs. risco técnico

Qual critério deve guiar a ordem de implementação das funcionalidades?

A. Risco primeiro — começar pelas regras de negócio mais complexas (atomicidade, idempotência)
B. Valor primeiro — começar pelos endpoints mais visíveis (criar transferência, consultar histórico)
C. Dependências primeiro — seguir a ordem natural (contas -> transferências -> histórico)
D. Paralelo — dividir em camadas independentes (modelo de dados, regras de negócio, API REST)
X. Other (please specify)

[Answer]: A. Risco primeiro — começar pelas regras de negócio mais complexas (atomicidade, idempotência)

---

## Q3. [Produto] Escopo da documentação

Que nível de documentação é esperado para o exercício?

A. README básico com instruções de execução e exemplos de chamadas (mínimo)
B. A + especificação OpenAPI/Swagger dos endpoints
C. A + B + diagramas de arquitetura e fluxo de dados
D. A + B + C + decisões arquiteturais documentadas (ADRs) e guia de desenvolvimento
X. Other (please specify)

[Answer]: B. A + especificação OpenAPI/Swagger dos endpoints

---

## Q4. [Produto] Tratamento de erros e casos extremos

Qual profundidade de tratamento de erros é necessária?

A. Validações básicas (saldo insuficiente, contas iguais, valor negativo) + mensagens de erro claras
B. A + códigos HTTP apropriados e estrutura de resposta de erro padronizada
C. A + B + casos extremos documentados (concorrência, overflow, caracteres especiais em IDs)
D. A + B + C + logs estruturados de todas as operações e erros
X. Other (please specify)

[Answer]: C. A + B + casos extremos documentados (concorrência, overflow, caracteres especiais em IDs)

---

## Q5. [Produto] Dados de exemplo e setup inicial

A API deve vir com dados pré-carregados para facilitar os testes?

A. Sim, criar algumas contas de exemplo com saldos iniciais ao iniciar a aplicação
B. Não, começar sempre com estado vazio; o usuário cria as contas via API
C. Oferecer ambos: modo com dados de exemplo e modo vazio, configurável
X. Other (please specify)

[Answer]: A. Sim, criar algumas contas de exemplo com saldos iniciais ao iniciar a aplicação

---

## Q6. [Arquiteto] Escopo da cobertura de testes

Que nível de testes é esperado para este exercício?

A. Testes unitários cobrindo as regras de negócio principais (atomicidade, idempotência, validações)
B. A + testes de integração dos endpoints da API
C. A + B + testes end-to-end simulando cenários de uso completos
D. Apenas exemplos de teste; cobertura completa é opcional
X. Other (please specify)

[Answer]: D. Apenas exemplos de teste; cobertura completa é opcional

---

## Consolidated Summary Confirmation

- **Q1 — Capacidades:** Contas (criar/listar/consultar saldo) + Transferências (executar com Idempotency-Key, listar todas, buscar por ID) + Histórico por conta + Validações básicas (saldo insuficiente, contas iguais, valor negativo/zero). Fora do escopo desta versão: endpoint de reset administrativo, limites diários e categorização.
- **Q2 — Ordem de implementação:** Risco primeiro — começar pelas regras de negócio mais complexas (atomicidade, idempotência).
- **Q3 — Documentação:** README com instruções de execução + especificação OpenAPI/Swagger dos endpoints.
- **Q4 — Tratamento de erros:** Validações básicas + códigos HTTP apropriados + estrutura de resposta de erro padronizada + casos extremos documentados (concorrência, overflow, caracteres especiais em IDs).
- **Q5 — Dados iniciais:** Contas de exemplo com saldos pré-carregados ao iniciar a aplicação.
- **Q6 — Testes:** Apenas exemplos de teste; cobertura completa é opcional.

- Looks correct
- Request changes

[Answer]: Looks correct
