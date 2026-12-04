# Decision Log — Fase Ideation

Este registro documenta todas as decisões tomadas durante a fase Ideation da iniciativa **API de Transferências Bancárias Simulada**.

---

## D-01: Escopo do Projeto

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** O projeto é um exercício prático acadêmico para demonstrar domínio das regras de negócio de transferências financeiras (atomicidade, idempotência, validação de saldo) em um ambiente seguro e local, sem risco de movimentar dinheiro real.  
**Justificativa:** Exercício proposto por professor ou curso, com objetivo de aprender APIs REST e regras de negócio financeiras.  
**Alternativas rejeitadas:** Integração com sistemas reais, uso de credenciais reais.  
**Impacto:** Define o escopo técnico e de segurança do projeto.

---

## D-02: Plataforma de Entrega

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** O código será disponibilizado em repositório público no GitHub, seguindo orientação do professor.  
**Justificativa:** Critério de entrega estabelecido pelo professor. GitHub é plataforma de publicação e entrega, não parte integrante do produto.  
**Alternativas rejeitadas:** Entrega em plataforma proprietária ou fechada.  
**Impacto:** Define onde o código será publicado e avaliado.

---

## D-03: Usuário da API

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** A API será testada pelo desenvolvedor (estudante) via Postman ou curl, sem interface gráfica.  
**Justificativa:** Exercício focado em APIs REST; interface gráfica está fora do escopo.  
**Alternativas rejeitadas:** Interface web, aplicação mobile.  
**Impacto:** Define que o projeto é API-only, sem UI.  
**Status:** Substituída pela D-24 (inclusão da interface web de demonstração).

---

## D-04: Critérios de Sucesso

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Sucesso significa: completar o workflow AI-DLC, entregar no GitHub, API organizada com OpenAPI, documentação clara, testes desejáveis.  
**Justificativa:** Alinhado aos objetivos acadêmicos e critérios de avaliação do professor.  
**Alternativas rejeitadas:** Métricas de desempenho, métricas de uso em produção.  
**Impacto:** Define os critérios de aceitação do exercício.

---

## D-05: Autenticação e Autorização

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Não haverá autenticação de usuário nem autorização. A API é aberta para fins didáticos.  
**Justificativa:** Fora do escopo do exercício; complexidade desnecessária para demonstrar regras de negócio de transferências.  
**Alternativas rejeitadas:** OAuth, JWT, API keys.  
**Impacto:** Simplifica o exercício; API é totalmente aberta.

---

## D-06: Moeda Suportada

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Apenas BRL (Real brasileiro). Valores representados em centavos inteiros.  
**Justificativa:** Exercício local; conversão de moedas está fora do escopo.  
**Alternativas rejeitadas:** Suporte a múltiplas moedas, conversão cambial.  
**Impacto:** Simplifica o modelo de dados e validações.

---

## D-07: Histórico de Transferências

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** A API deve fornecer três formas de consultar o histórico: listar todas as transferências, buscar transferência por ID, e filtrar por conta (origem ou destino).  
**Justificativa:** Requisito funcional definido anteriormente; necessário para auditoria e avaliação.  
**Alternativas rejeitadas:** Apenas um endpoint de listagem geral, histórico em arquivo externo.  
**Impacto:** Define os endpoints de leitura da API.

---

## D-08: Mecanismo de Idempotência

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Cliente envia cabeçalho `Idempotency-Key` para cada transferência. Servidor armazena chave + resultado e retorna resposta idempotente em reenvios.  
**Justificativa:** Cliente tem controle total da chave; mais flexível que geração automática no servidor.  
**Alternativas rejeitadas:** Chave gerada pelo servidor, detecção automática de duplicatas.  
**Impacto:** Define o contrato de API para idempotência.

---

## D-09: Persistência de Dados

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Armazenamento em memória. Estado é resetado ao reiniciar a aplicação. Sem banco de dados externo.  
**Justificativa:** Exercício acadêmico local; configuração de banco de dados é desnecessária e adiciona complexidade.  
**Alternativas rejeitadas:** PostgreSQL, MongoDB, SQLite.  
**Impacto:** Simplifica setup e execução; dados não sobrevivem entre execuções.

---

## D-10: Tecnologia de Implementação

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Node.js com TypeScript.  
**Justificativa:** Sugestão aceita pelo desenvolvedor, que não tinha preferência inicial. Node.js é comum para APIs REST e TypeScript melhora a segurança de tipos.  
**Alternativas rejeitadas:** Python (Flask/FastAPI), Java (Spring Boot), Go.  
**Impacto:** Define a stack de desenvolvimento.

---

## D-11: Escopo Funcional Detalhado

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** Capacidades incluem: gestão de contas (criar, listar, consultar saldo), transferências (executar com `Idempotency-Key`, listar, buscar por ID), histórico por conta, validações de negócio, tratamento de erros padronizado com HTTP e estrutura uniforme, documentação (README + OpenAPI), dados de exemplo pré-carregados (seed), e testes (apenas exemplos; cobertura completa opcional).  
**Justificativa:** Alinhado aos requisitos funcionais do exercício e critérios de avaliação.  
**Alternativas rejeitadas:** Reduzir escopo removendo histórico ou seed; expandir escopo com autenticação, limites diários ou categorias.  
**Impacto:** Define o conjunto completo de endpoints e funcionalidades da API.

---

## D-12: Itens Fora do Escopo

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** Fora desta versão: endpoint administrativo de reset, limites diários de transferência, categorização de transferências.  
**Justificativa:** Desejáveis para o futuro, mas não obrigatórios para conclusão do exercício.  
**Alternativas rejeitadas:** Incluir tudo na versão inicial, adicionar autenticação e autorização.  
**Impacto:** Mantém o escopo gerenciável dentro do prazo do curso.

---

## D-13: Estratégia de Priorização

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** Priorização baseada em **risco primeiro**. Regras de negócio complexas (atomicidade, idempotência) têm prioridade sobre endpoints de leitura ou documentação.  
**Justificativa:** Erros nesses conceitos comprometem a correção do exercício inteiro.  
**Alternativas rejeitadas:** Priorização por valor para usuário, priorização por facilidade de implementação.  
**Impacto:** Define a ordem de implementação dos proto-Units.

---

## D-14: Estrutura de Resposta de Erro

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** Erros retornam JSON com estrutura padronizada: `{ error: string, code: string }`, mais códigos HTTP apropriados (400, 404, 409, 422, 500).  
**Justificativa:** Necessário para organização da API e facilita consumo pelo cliente.  
**Alternativas rejeitadas:** Apenas códigos HTTP sem corpo de resposta, estrutura de erro não padronizada.  
**Impacto:** Define o contrato de API para cenários de erro.

---

## D-15: Documentação Mínima

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** README com instruções de execução e exemplos curl; especificação OpenAPI/Swagger dos endpoints.  
**Justificativa:** Critério de entrega do professor; permite entender e testar a API sem instrução adicional.  
**Alternativas rejeitadas:** Apenas README sem OpenAPI, documentação em wiki separada.  
**Impacto:** Define os artefatos de documentação a serem entregues.

---

## D-16: Dados Iniciais

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** Contas de exemplo com saldos pré-carregados ao iniciar a aplicação (seed).  
**Justificativa:** Facilita testes manuais e a avaliação do professor.  
**Alternativas rejeitadas:** Usuário cria todas as contas manualmente, importar dados de arquivo externo.  
**Impacto:** Define a experiência inicial ao executar a API.

---

## D-17: Cobertura de Testes

**Data:** 2024-12-04  
**Estágio:** Scope Definition  
**Decisão:** Apenas exemplos de testes unitários cobrindo cenários principais; cobertura completa é opcional.  
**Justificativa:** Desejável mas não obrigatório para o exercício.  
**Alternativas rejeitadas:** Cobertura de testes de 80%+, integração contínua obrigatória.  
**Impacto:** Reduz o tempo de desenvolvimento mantendo a qualidade central.

---

## D-18: Plano de Workflow

**Data:** 2024-12-04  
**Estágio:** Intent Capture  
**Decisão:** Seguir o plano `feature` do AI-DLC (25 estágios após skips), com todas as fases de design, construção e operação.  
**Justificativa:** Ciclo completo de uma funcionalidade nova, adequado para o escopo do exercício.  
**Alternativas rejeitadas:** `express` (muito leve), `mvp` (sem operações), `classic` (sem design).  
**Impacto:** Define a estrutura e profundidade do workflow de desenvolvimento.

---

## D-19: Estágios Skipped

**Data:** 2024-12-04  
**Estágio:** Routing  
**Decisão:** `market-research`, `feasibility`, `team-formation`, `rough-mockups` foram pulados.  
**Justificativa:**  
- `market-research`: Exercício acadêmico sem competidores reais, sem posicionamento de mercado.  
- `feasibility`: API local simulada; sem integrações reais, sem requisitos regulatórios, sem incerteza técnica significativa.  
- `team-formation`: Projeto de desenvolvedor solo.  
- `rough-mockups`: Projeto API-only sem interface gráfica na época da decisão. Depois da D-24 a etapa continua pulada, porque o desenho visual foi adiado; `refined-mockups` também foi retirada do plano a pedido da pessoa.  
**Alternativas rejeitadas:** Executar todos os estágios do plano `feature`.  
**Impacto:** Reduz 4 estágios do workflow; avança diretamente para Inception após Approval & Handoff.

---

## D-20: Escopo Aprovado

**Data:** 2024-12-04  
**Estágio:** Approval & Handoff  
**Decisão:** O escopo definido (gestão de contas, transferências com idempotência, histórico, validações, documentação OpenAPI) está completo e alinhado com os objetivos do exercício.  
**Justificativa:** Resposta Q1 de Approval & Handoff.  
**Alternativas rejeitadas:** Nenhuma mudança solicitada.  
**Impacto:** Confirma o escopo para a fase Inception.

---

## D-21: Riscos Técnicos a Detalhar

**Data:** 2024-12-04  
**Estágio:** Approval & Handoff  
**Decisão:** Os riscos de atomicidade de débito+crédito, conflitos em transferências simultâneas em memória, e comportamento quando uma `Idempotency-Key` é reutilizada com dados diferentes foram identificados e requerem mais investigação.  
**Justificativa:** Resposta Q2 de Approval & Handoff.  
**Alternativas rejeitadas:** Considerar os riscos como totalmente mitigados ou inexistentes.  
**Impacto:** Esses riscos devem ser detalhados durante Requirements Analysis e Domain Design.

---

## D-22: Cronograma e Recursos

**Data:** 2024-12-04  
**Estágio:** Approval & Handoff  
**Decisão:** Prazo do curso não foi informado. O escopo definido é mantido; o esforço será estimado durante Delivery Planning, e qualquer risco para a entrega será comunicado.  
**Justificativa:** Resposta Q3 de Approval & Handoff.  
**Alternativas rejeitadas:** Reduzir o escopo agora, assumir prazo específico.  
**Impacto:** Decisão sobre ajustes de escopo será tomada quando o prazo for conhecido.

---

## D-23: Prontidão para Inception

**Data:** 2024-12-04  
**Estágio:** Approval & Handoff  
**Decisão:** Prontos para avançar para a fase Inception, incluindo os riscos técnicos identificados (Q2) na análise de requisitos e no desenho da arquitetura.  
**Justificativa:** Resposta Q4 de Approval & Handoff.  
**Alternativas rejeitadas:** Esperar mais detalhamento antes de Inception, retornar para Scope Definition.  
**Impacto:** Autoriza o avanço para a fase Inception.

---

## D-24: Inclusão da Interface Web de Demonstração

**Data:** 2026-12-04  
**Estágio:** Practices Discovery (registrada depois do fim da Ideation)  
**Decisão:** Incluir uma interface web simples (PU-08) para criar contas fictícias, consultar saldos e histórico e fazer transferências. Interface e API rodam no mesmo servidor local, por isso o CORS não é habilitado. Tudo continua simulado, sem login e sem integração bancária real. O desenho visual fica para uma etapa posterior.  
**Justificativa:** Pedido da pessoa para a demonstração local do exercício.  
**Alternativas rejeitadas:** Gerar mockups agora; front-end separado em outra porta com CORS.  
**Impacto:** Substitui a D-03. Atualiza `scope-document.md`, `intent-backlog.md` e `initiative-brief.md`; os requisitos cobrem a interface em FR7.

---

## Próximos Passos

A fase Inception detalhará:
- Requisitos funcionais e não-funcionais (Requirements Analysis)
- Histórias de usuário com critérios de aceitação (User Stories)
- Design arquitetural cobrindo os riscos técnicos identificados (Domain Design, Contract Design, Functional Design)
- Estratégia de testes e qualidade (Build and Test)
- Plano de entrega e sequenciamento de Bolts (Delivery Planning)
