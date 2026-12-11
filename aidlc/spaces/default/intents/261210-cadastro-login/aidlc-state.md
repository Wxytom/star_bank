# AI-DLC State Tracking

## Project Information
- **Project**: Quero ampliar o caixa eletrônico Star Bank com cadastro de contas e login. Isso substitui a decisão anterior de não ter autenticação. Trate como uma mudança funcional que afeta a interface, a API e o backend. Antes de alterar código, atualize os requisitos e a rastreabilidade, avalie os contratos da API e apresente um plano de código para minha aprovação. Preserve o trabalho já feito de encerramento de conta e renovação visual. Não faça commit nem push. **Contas e armazenamento** - A aplicação começa sem contas pré-criadas. A pessoa cria contas fictícias para testar; não há contas de demonstração nem credenciais padrão. - Os dados ficam somente na memória do processo Node.js, sem banco de dados, Redis ou serviço externo. Ao reiniciar o servidor, contas, saldos, senhas e sessões são perdidos. - O cadastro contém: nome do titular, saldo inicial em reais, número da conta gerado pelo servidor, agência fixa `000-1`, data de abertura de hoje e senha. - Converta o saldo digitado em reais para centavos inteiros, sem ponto flutuante, usando a regra existente. - Gere um número aleatório e único para cada conta, como texto, e verifique colisões. Se precisar definir o tamanho, use 8 dígitos como suposição registrada no requisito. - A agência `000-1` e a data de abertura são preenchidas pelo sistema, não editadas pela pessoa. - A senha tem exatamente 14 caracteres alfanuméricos. Inclua confirmação da senha no cadastro. - Após cadastrar, mostre claramente o número da conta e a agência e volte à tela de login. Nunca mostre a senha depois de enviada. **Login e sessão** - A tela inicial é o login, com número da conta, senha, botão “Entrar” e opção para mostrar ou ocultar a senha. A agência `000-1` aparece como informação fixa. - Inclua “Não tem conta? Criar conta”, que abre o cadastro, inclusive quando ainda não há nenhuma conta. - Use uma mensagem genérica para credenciais inválidas; não diga se o número da conta existe. - O servidor valida a senha e cria uma sessão associada à conta. A autenticação não pode depender apenas de estado no JavaScript ou de dados em `localStorage`. - Proteja no backend as operações da conta, do histórico, do encerramento e das transferências. Invalide a sessão no servidor ao sair ou quando expirar. - Não armazene nem registre senhas em texto puro. Guarde somente um hash próprio para senhas, com salt, usando uma opção atual como Argon2id. A OWASP recomenda esse tipo de armazenamento e desaconselha hashes rápidos, como SHA-256 puro: [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). - Preserve o comportamento de conta encerrada: ela pode entrar em modo somente leitura para consultar saldo e histórico, sem transferir nem encerrar novamente. **Transferência** - A origem é sempre a conta da sessão autenticada. A interface não oferece seletor de origem, e o backend não confia em um `fromAccountId` enviado pelo cliente. - Em vez de escolher o destino numa lista, a pessoa informa o número da conta de destino. Como todas as contas usam a agência `000-1`, mostre essa agência fixa e peça o número da conta. - O servidor localiza e valida o destino. Não aceite UUIDs internos escolhidos pelo navegador como prova de identidade ou autorização. - Antes de enviar a transferência, mostre uma revisão com origem, nome do titular de destino, agência, número da conta e valor. A pessoa pode confirmar ou cancelar. Nenhum saldo muda antes da confirmação. - Revalide no servidor, no momento da confirmação, que o destino existe e está ativo, que é diferente da origem, e que há saldo suficiente. Preserve a operação atômica e o comportamento aprovado de `Idempotency-Key`, inclusive o reenvio seguro após falha de comunicação. - Mantenha os popups Star Bank e o foco acessível nos erros. **Limites e verificação** - Use somente dados fictícios e dinheiro simulado. Não integre banco real, pagamento real ou credenciais reais. - Atualize OpenAPI, README, mensagens de erro, rastreabilidade, roteiro de concorrência e testes que dependem das contas de exemplo. Testes devem criar seus próprios dados fictícios. - Preserve a prática atual: sem CI e sem cobertura mínima. Inclua testes e verificações manuais adequados para cadastro, login, logout, autorização, encerramento e transferência. - No plano, liste as alterações de API, dependências novas e arquivos afetados. Não escreva código antes de eu aprovar o plano.
- **Project Description Source**: project-description.json
- **Project Type**: Brownfield
- **Project Type Source**: workspace scan
- **Scope**: bugfix
- **Plan**: cadastro-login-sessao
- **Start Date**: 2026-12-10T13:05:00Z
- **Question Id**: dce353e4
- **State Version**: 8
- **Active Agent**: aidlc-quality-agent
- **Worktree Path**:
- **Bolt Refs**:
- **Practices Affirmed Timestamp**:

## Scope Configuration
- **Stages to Execute**: 0.1 (workspace-scaffold), 0.2 (workspace-detection), 0.3 (state-init), 2.3 (requirements-analysis), 2.8 (contract-design), 3.3 (nfr-design), 3.5 (code-generation), 3.6 (build-and-test)
- **Stages to Skip**: 1.1 (intent-capture), 1.2 (market-research), 1.3 (feasibility), 1.4 (scope-definition), 1.5 (team-formation), 1.6 (rough-mockups), 1.7 (approval-handoff), 2.1 (reverse-engineering), 2.2 (practices-discovery), 2.4 (user-stories), 2.5 (refined-mockups), 2.6 (domain-design), 2.7 (units-generation), 2.9 (delivery-planning), 3.1 (functional-design), 3.2 (nfr-requirements), 3.4 (infrastructure-design), 3.7 (ci-pipeline), 4.1 (deployment-pipeline), 4.2 (environment-provisioning), 4.3 (deployment-execution), 4.4 (observability-setup), 4.5 (incident-response), 4.6 (performance-validation), 4.7 (feedback-optimization)
- **Depth**: Minimal
- **Test Strategy**: Minimal
- **Review Override**: 
- **Guard Policy**: off (from scope bugfix)
- **Sensors**: off (set by you)
- **Learnings**: off (from scope bugfix)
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
- **Completed**: 7
- **In Progress**: build-and-test

## Runtime State
- **Revision Count**: 4

## Phase Progress
<!-- Status values: Pending, Active, Verified, Skipped -->

- **Initialization**: Verified
- **Ideation**: Skipped
- **Inception**: Verified
- **Construction**: Active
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
- [?] build-and-test — EXECUTE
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
- **Status**: Running
- **Last Updated**: 2026-12-11T02:40:43Z

## Session Resume Point
- **Last Completed Stage**: code-generation
- **Next Action**: Execute Build and Test
- **Pending Artifacts**: none
