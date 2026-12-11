# AI-DLC State Tracking

## Project Information
- **Project**: Quero iniciar uma melhoria de segurança no Star Bank, combinando: 1. limitação temporária de tentativas repetidas de login; 2. revisão da política de senha usada no cadastro e no login. O cadastro e o login já foram implementados e testados na tarefa `261210-cadastro-login`. Não os reimplemente. O trabalho deve ser aditivo e manter as decisões aprovadas de sessão, Argon2id, respostas genéricas de login inválido, `Cache-Control: no-store` e isolamento entre contas. **Contexto** - Simulação acadêmica local, sem dinheiro real. - O servidor escuta somente em `127.0.0.1`. - Contas, sessões e transferências ficam em memória e somem ao reiniciar. - O número da conta tem 8 dígitos. - A senha atual tem exatamente 14 caracteres alfanuméricos. - O login usa Argon2id. - Não há banco de dados nem serviços externos. **Limitação de tentativas** Proponha um controle temporário em memória para impedir rajadas de tentativas e reduzir o custo de várias verificações Argon2id. - Não faça bloqueio permanente de conta. - Evite revelar se um número de conta existe. - Considere limite por número informado e limite global contra tentativas com muitos números diferentes. - A estrutura precisa expirar e ter tamanho limitado, para não crescer sem limite. - Explique a resposta HTTP, o código, a mensagem e se usará `Retry-After`. - As tentativas limitadas não podem revelar a existência da conta. **Política de senha** Quero avaliar a exigência de pelo menos um caractere especial, mas não quero que ela seja tratada automaticamente como uma garantia de maior segurança. Compare essa ideia com uma política baseada em maior comprimento e que permita frases secretas. Mostre opções claras e uma recomendação, incluindo: - manter ou alterar o limite atual de exatamente 14 caracteres; - quais caracteres especiais seriam aceitos e se espaços seriam permitidos; - como a regra será validada tanto no backend quanto na interface; - o impacto sobre cadastro, login, mensagens de erro, testes, OpenAPI e README. Minha preferência inicial é exigir ao menos um caractere especial, mas apresente o trade-off antes de alterar código. Considere que os exemplos anteriores não combinam com a regra atual: `D3f!Ne$10t0k` tem 12 caracteres, e a frase secreta de exemplo contém espaço. **Processo** Inspecione o estado atual do repositório sem apagar ou sobrescrever mudanças existentes. Use uma branch própria baseada na `main` atualizada, seguindo o padrão do projeto. Proponha primeiro um plano enxuto e espere minha aprovação antes de mudar código. Faça perguntas só para decisões necessárias e evite revisões redundantes. Não faça commit nem push. Não envie senhas para serviços externos nem acrescente dependências sem justificar e obter minha aprovação. **Verificações** Planeje testes unitários para as regras de senha e para os limites de login, além de build, lint e os testes existentes. Verifique respostas genéricas para conta inexistente e senha errada, recuperação após o período de espera e que `no-store` continue presente nas respostas de login, inclusive erros e limitação. Registre as decisões, os resultados e as limitações que continuarem aceitas para o uso local. --- Decisões tomadas depois da proposta inicial: 1. **Política de senha:** escolha D, de 12 a 64 caracteres. Exija pelo menos um símbolo de pontuação; espaços são permitidos, mas não contam como símbolo. Não exija combinações adicionais de maiúsculas, minúsculas ou números. Registre que essa é uma regra específica do projeto, não uma exigência universal do mercado. 2. **Limitação de login:** mantenha os valores propostos: 5 falhas por número em 15 minutos e 20 falhas globais por minuto, com `Retry-After`, `no-store` e bloqueio temporário. 3. **Registro:** conduza a mudança como um novo fluxo AI-DLC, com decisões e resultados registrados em `aidlc/`. Atualize a documentação de uso afetada; não crie um relatório de processo separado sem necessidade. 4. **Nome do titular:** acrescente ao escopo somente este ajuste: mantenha o limite atual de 100 caracteres e garanta que a validação aceite acentos e pontuação comum em nomes, como espaços, hífen, apóstrofo, ponto e vírgula. Rejeite caracteres de controle. Aplique a mesma regra no backend e na interface e inclua testes. Não altere o limite nem outras regras do nome. Continue na branch `feature/limite-login-senha`. Atualize o plano com essas decisões e aguarde minha aprovação antes de alterar código. Não faça commit nem push.
- **Project Description Source**: project-description.json
- **Project Type**: Brownfield
- **Project Type Source**: workspace scan
- **Scope**: bugfix
- **Plan**: limite-login-senha-nome
- **Start Date**: 2026-12-11T04:34:25Z
- **Question Id**: adf6a7fd
- **State Version**: 8
- **Active Agent**: aidlc-quality-agent
- **Worktree Path**:
- **Bolt Refs**:
- **Practices Affirmed Timestamp**:

## Scope Configuration
- **Stages to Execute**: 0.1 (workspace-scaffold), 0.2 (workspace-detection), 0.3 (state-init), 2.3 (requirements-analysis), 2.8 (contract-design), 3.3 (nfr-design), 3.5 (code-generation), 3.6 (build-and-test)
- **Stages to Skip**: 1.1 (intent-capture), 1.2 (market-research), 1.3 (feasibility), 1.4 (scope-definition), 1.5 (team-formation), 1.6 (rough-mockups), 1.7 (approval-handoff), 2.1 (reverse-engineering), 2.2 (practices-discovery), 2.4 (user-stories), 2.5 (refined-mockups), 2.6 (domain-design), 2.7 (units-generation), 2.9 (delivery-planning), 3.1 (functional-design), 3.2 (nfr-requirements), 3.4 (infrastructure-design), 3.7 (ci-pipeline), 4.1 (deployment-pipeline), 4.2 (environment-provisioning), 4.3 (deployment-execution), 4.4 (observability-setup), 4.5 (incident-response), 4.6 (performance-validation), 4.7 (feedback-optimization)
- **Depth**: Standard
- **Test Strategy**: Standard
- **Review Override**: 
- **Guard Policy**: off (from scope bugfix)
- **Sensors**: off (set by you)
- **Learnings**: on (set by you)
- **Summary Confirmation**: off (from scope bugfix)
- **Plan Approval**: on (from scope bugfix)
- **Collaborators**: off (from scope bugfix)

## Workspace State
- **Project Root**: .
- **Languages**: TypeScript, JavaScript
- **Frameworks**: Unknown
- **Build System**: npm (package.json)

## Execution Plan Summary
- **Total Stages**: 8
- **Completed**: 8
- **In Progress**: none

## Runtime State
- **Revision Count**: 4

## Phase Progress
<!-- Status values: Pending, Active, Verified, Skipped -->

- **Initialization**: Verified
- **Ideation**: Skipped
- **Inception**: Verified
- **Construction**: Verified
- **Operation**: Skipped

## Stage Progress
<!-- Checkbox states: [ ] not started, [-] in progress, [?] awaiting approval (gate open), [R] revising (user rejected gate), [x] completed, [S] skipped via --stage/--phase jump -->

### INITIALIZATION PHASE
- [x] workspace-scaffold — EXECUTE
- [x] workspace-detection — EXECUTE
- [x] state-init — EXECUTE

### IDEATION PHASE
- [ ] intent-capture — SKIP
- [ ] market-research — SKIP
- [ ] feasibility — SKIP
- [ ] scope-definition — SKIP
- [ ] team-formation — SKIP
- [ ] rough-mockups — SKIP
- [ ] approval-handoff — SKIP

### INCEPTION PHASE
- [ ] reverse-engineering — SKIP
- [ ] practices-discovery — SKIP
- [x] requirements-analysis — EXECUTE
- [ ] user-stories — SKIP
- [ ] refined-mockups — SKIP
- [ ] domain-design — SKIP
- [ ] units-generation — SKIP
- [x] contract-design — EXECUTE
- [ ] delivery-planning — SKIP

### CONSTRUCTION PHASE
- [ ] functional-design — SKIP
- [ ] nfr-requirements — SKIP
- [x] nfr-design — EXECUTE
- [ ] infrastructure-design — SKIP
- [x] code-generation — EXECUTE
- [x] build-and-test — EXECUTE
- [ ] ci-pipeline — SKIP

### OPERATION PHASE
- [ ] deployment-pipeline — SKIP
- [ ] environment-provisioning — SKIP
- [ ] deployment-execution — SKIP
- [ ] observability-setup — SKIP
- [ ] incident-response — SKIP
- [ ] performance-validation — SKIP
- [ ] feedback-optimization — SKIP

## Current Status
- **Lifecycle Phase**: CONSTRUCTION
- **Current Stage**: build-and-test
- **Next Stage**: none
- **Status**: Completed
- **Last Updated**: 2026-12-11T05:53:16Z

## Session Resume Point
- **Last Completed Stage**: build-and-test
- **Next Action**: Workflow complete
- **Pending Artifacts**: none
