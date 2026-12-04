# Evidências de Práticas — API de Transferências Bancárias Simulada

Projeto greenfield: não havia código, testes, CI nem configurações para inspecionar. As práticas vêm do `memory/org.md`, da entrevista e dos agentes de suporte.

## Sources

### O que cada participante inspecionou ou inferiu

| Participante | Inspecionou ou inferiu |
|---|---|
| Lead (practices-discovery) | Defaults de `aidlc/spaces/default/memory/org.md` (Way of Working, Walking Skeleton, Testing Posture, Deployment, Code Style); Initiative Brief (escopo, riscos, critérios de sucesso); repositório sem código de aplicação, com um commit |
| `aidlc-quality-agent` | Rascunho de testes. Sugeriu piso de 80%, gate de cobertura, proibição de skip/only e regras de independência e nomenclatura de testes. A entrevista rejeitou o piso e o gate de cobertura |
| `aidlc-developer-agent` | Rascunho de estilo. Sugeriu nomenclatura de arquivos e rotas, camadas, scripts npm, tratamento de erros e variáveis de ambiente. Foram mantidas as sugestões compatíveis com as respostas |
| `aidlc-devsecops-agent` | Rascunho de segurança. Sugeriu validação de entrada, logging, `npm audit`, rate limiting, helmet, `eslint-plugin-security` e threat modelling. A entrevista rejeitou rate limiting, helmet, `eslint-plugin-security` e threat modelling |

### Decisões da entrevista (`practices-discovery-questions.md`)

Decisões da própria pessoa:

| Pergunta | Decisão |
|---|---|
| Q1 | Test-after, pela simplicidade |
| Q2 | Apenas testes unitários simples, opcionais, como exemplos das regras de negócio; integração HTTP fora do escopo inicial |
| Q3 | Sem percentual mínimo de cobertura |
| Q4 | Sem CI e sem GitHub Actions; testes locais opcionais |
| Q5 | Prettier com os defaults |
| Q8 | Walking skeleton sim, validado manualmente com Postman ou curl |
| Q10 | Camadas routes, controllers, services e models, sem Clean Architecture completa |
| Q13 | CORS configurado para a origem da interface web |
| X | Simulação acadêmica local, dados fictícios, sem login, sem integração bancária e sem dinheiro real; interface web simples de demonstração (proto-Unit PU-08: criar contas fictícias, ver saldos e histórico, fazer transferências), com desenho visual adiado; CORS só para a origem local da interface |
| Confirmação consolidada | "Looks correct" |

Sugestões aceitas em bloco (não foram iniciativa da pessoa):

| Pergunta | Sugestão aceita |
|---|---|
| Q6 | ESLint com `@typescript-eslint/recommended`, sem `eslint-plugin-security` |
| Q7 | Format-on-save no VS Code |
| Q9 | Testes ao lado do código |
| Q11 | Logging com `console.log`, `console.warn` e `console.error` |
| Q12 | Sem rate limiting |
| Q14 | Sem `helmet` |
| Q15 | Sem threat modelling |
| Q16 | Sem tags de versão no git |
| Q17 | Fixtures fixas para dados de teste |

### Origem das regras de `discovered-rules.md`

| Regra | Origem |
|---|---|
| Atomicidade do débito e do crédito | Descrição da pessoa (regra de negócio) |
| `Idempotency-Key` obrigatório | Descrição da pessoa (regra de negócio) |
| Recusar saldo insuficiente e contas iguais | Descrição da pessoa (regra de negócio) |
| Valores em centavos inteiros | Descrição da pessoa (regra de negócio), conforme o briefing do stage |
| CORS limitado à origem local da interface | Resposta X e Q13 |
| Dados fictícios, sem banco real, dinheiro real, credenciais reais ou login | Resposta X |

Regras sugeridas por agentes e não estabelecidas pela pessoa foram retiradas: piso e gate de cobertura de 80%, proibição de skip/only, `npm audit`, pinning de versões, `eslint-plugin-security`, rate limiting, helmet e threat modelling. As práticas de estilo e tratamento de erros mantidas em `team-practices.md` vêm do rascunho do lead e do developer agent, e a pessoa as confirmou na revisão consolidada.

### Revisão após Request Changes

A pessoa pediu mudanças no gate de aprovação. Alterações em `team-practices.md`: formato de erro voltou para `{ error, code }` (o formato com `details` foi removido); `.env` e `dotenv` passaram a opcionais, sem credenciais; Jest e `npm test` deixaram de ser obrigatórios e viraram sugestão; scripts npm e árvore de diretórios foram movidos para propostas da etapa de arquitetura, mantendo afirmadas só as camadas routes, controllers, services e models. `discovered-rules.md` não mudou.

### Fontes consultadas

- `aidlc/spaces/default/memory/org.md`
- `aidlc/spaces/default/intents/261204-transfers-api/inception/practices-discovery/practices-discovery-questions.md`
- `aidlc/spaces/default/intents/261204-transfers-api/inception/practices-discovery/contributions/aidlc-quality-agent.md`
- `aidlc/spaces/default/intents/261204-transfers-api/inception/practices-discovery/contributions/aidlc-developer-agent.md`
- `aidlc/spaces/default/intents/261204-transfers-api/inception/practices-discovery/contributions/aidlc-devsecops-agent.md`
- Comando `git rev-parse --verify HEAD` (commit `6dc6ce340dae10b42dc082622107a6f78dff583c`)

## Assumptions & Open Questions

- O framework de testes (Jest, citado nos rascunhos) não é obrigatório e aparece apenas como sugestão. Testes continuam opcionais, sem cobertura mínima e sem CI. A escolha fica para a etapa de arquitetura ou Construction.
- `.env` e `dotenv` são opcionais e nunca guardam credenciais. Não são prática obrigatória.
- Scripts npm e nomes de pastas (árvore de diretórios) são propostas para a etapa de arquitetura, não práticas afirmadas. Só a estrutura de camadas routes, controllers, services e models está afirmada.
- O formato de erro é `{ error, code }`, conforme o escopo aprovado (`scope-document.md`). Mudar esse formato, por exemplo para incluir `message` ou `details`, exige aprovação da pessoa.
- A ausência de persistência em banco de dados vem do Initiative Brief e não foi repetida nas respostas da entrevista. Por isso não virou regra Forbidden.
- O desenho visual da interface web (PU-08) fica para um stage posterior.
- O formato exato do comando de verificação do skeleton (curl ou Postman) será definido em Construction.
