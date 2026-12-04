**Collaborator:** aidlc-developer-agent

## Contribution

### Avaliação das Práticas sob Perspectiva de Desenvolvimento

Revisei o rascunho de práticas proposto para a API de Transferências Bancárias Simulada. Minha análise foca em **estilo de código, convenções de nomenclatura, fronteiras de camadas, tratamento de erros e organização de arquivos** para um projeto Node.js/TypeScript acadêmico solo.

---

#### 1. Code Style — Prettier e ESLint

**Pontos positivos:**
- A escolha de **Prettier** como formatter e **ESLint** como linter é apropriada e alinhada com o ecossistema Node.js/TypeScript moderno
- A regra mandatória "ALWAYS executar Prettier e ESLint antes de merge; código não formatado bloqueia o merge" estabelece um gate de qualidade claro
- A proibição explícita de suprimir warnings com `// @ts-ignore` ou `eslint-disable` força resolução de problemas na origem

**Lacunas identificadas:**
- **Configuração específica de Prettier não está definida.** Questões abertas:
  - Aspas simples ou duplas? (`singleQuote: true/false`)
  - Trailing commas? (`trailingComma: "all"/"es5"/"none"`)
  - Largura de linha? (`printWidth: 80/100/120`)
  - Ponto-e-vírgula? (`semi: true/false`)
- **Configuração específica de ESLint não está definida.** Questões abertas:
  - Qual preset usar? (`@typescript-eslint/recommended`, `airbnb-typescript`, ou customizado?)
  - Regras de importação? (organizar imports automaticamente, evitar imports circulares)
  - Regras de complexidade? (máximo de linhas por função, complexidade ciclomática)
- **Integração com IDE não foi mencionada.** Para projeto solo, seria útil definir se o desenvolvedor quer format-on-save no VS Code (`.vscode/settings.json`) ou se prefere apenas gate pré-commit

**Recomendação:** Incluir pergunta na entrevista sobre preferências específicas de Prettier/ESLint. Para projeto acadêmico solo sem time, sugiro **defaults razoáveis** (Prettier defaults + `@typescript-eslint/recommended`) salvo preferência pessoal forte.

---

#### 2. Convenções de Nomenclatura

**Pontos positivos:**
- As convenções idiomáticas estão corretas:
  - camelCase para variáveis/funções/métodos ✓
  - PascalCase para classes/interfaces/tipos ✓
  - UPPER_SNAKE_CASE para constantes de ambiente ✓
- A preferência por **named exports sobre default exports** é uma boa prática moderna (melhora refatoração e tree-shaking)

**Lacunas identificadas:**
- **Nomenclatura de arquivos não foi especificada.** Questões abertas:
  - Arquivos de serviço/controller/model usam kebab-case (`transfer-service.ts`), camelCase (`transferService.ts`), ou PascalCase (`TransferService.ts`)?
  - Arquivos de teste seguem padrão `.test.ts` ou `.spec.ts`?
  - Arquivos de tipo/interface ficam em `types/` ou colocados com seus módulos?
- **Nomenclatura de rotas/endpoints não foi coberta.** Questões abertas:
  - Rotas usam kebab-case (`/bank-transfers`) ou camelCase (`/bankTransfers`) ou snake_case (`/bank_transfers`)?
  - Plurais para recursos? (`/transfers` vs `/transfer`)
- **Nomenclatura de erros customizados não foi definida.** Questões abertas:
  - Classes de erro seguem padrão sufixo `Error`? (`InsufficientBalanceError`)
  - Códigos de erro internos usam UPPER_SNAKE_CASE? (`INSUFFICIENT_BALANCE`)

**Recomendação:** Adicionar seção específica sobre nomenclatura de arquivos e endpoints. Para projeto Node.js/TypeScript, sugiro:
- Arquivos: kebab-case (alinha com convenção npm/node)
- Testes: padrão `.test.ts` (alinha com Jest)
- Rotas REST: kebab-case pluralizado (`/transfers`)

---

#### 3. Fronteiras de Camadas e Tratamento de Erros

**Pontos positivos:**
- As regras mandatórias capturam bem os requisitos de negócio:
  - Atomicidade em transferências ✓
  - Validação de saldo ✓
  - Controle de idempotência ✓
- A proibição de códigos de erro genéricos é excelente: "NEVER retornar 500 para validações de negócio conhecidas; usar códigos semânticos (400, 404, 422, 409)"
- A regra sobre estrutura de erro padronizada (`code`, `message`, `details`) estabelece contrato claro

**Lacunas identificadas:**
- **Arquitetura de camadas não foi explicitada.** Questões abertas:
  - O projeto seguirá padrão MVC, clean architecture, ou estrutura mais simples (routes → services → models)?
  - Onde fica a lógica de validação? (middlewares, DTOs, service layer?)
  - Como será organizada a lógica de idempotência? (middleware, decorator, service dedicado?)
- **Estratégia de log de erros não foi definida.** Questões abertas:
  - Erros devem ser logados antes de retornar ao cliente?
  - Qual biblioteca de logging? (Winston, Pino, console.log para acadêmico?)
  - Erros de validação (422) devem ser logados ou apenas erros inesperados (500)?
- **Mapeamento de exceções não foi coberto.** Questões abertas:
  - Como exceções de domínio (`InsufficientBalanceError`) são mapeadas para HTTP status codes?
  - Será usado error handler middleware centralizado do Express?
  - Erros assíncronos (Promises rejeitadas) serão capturados globalmente?

**Recomendação:** Definir explicitamente a estratégia de camadas na entrevista. Para projeto acadêmico REST simples, sugiro:
- Estrutura pragmática: `routes/` → `controllers/` → `services/` → `models/`
- Error handler middleware centralizado no Express para mapear exceções → HTTP responses
- Logging mínimo (console.log para acadêmico, ou Winston se for requisito do curso)

---

#### 4. Organização de Arquivos

**Pontos positivos:**
- A regra "ALWAYS manter README atualizado" garante documentação incremental
- A obrigatoriedade de documentação OpenAPI/Swagger incremental evita trabalho acumulado no final

**Lacunas identificadas:**
- **Estrutura de diretórios não foi especificada.** Questões abertas:
  - Código fonte fica em `src/`?
  - Estrutura por feature (`src/transfers/`, `src/accounts/`) ou por tipo (`src/controllers/`, `src/services/`)?
  - Arquivos de configuração ficam em `config/` ou `src/config/`?
  - Onde ficam os arquivos OpenAPI/Swagger? (`docs/`, `src/api/`, raiz?)
- **Arquivos de ambiente não foram mencionados.** Questões abertas:
  - Usar `.env` para configuração local?
  - `.env.example` commitado no repo?
  - Validação de variáveis de ambiente no startup?
- **Build output não foi definido.** Questões abertas:
  - Código compilado vai para `dist/` ou `build/`?
  - Source maps incluídos?
  - `dist/` está no `.gitignore`?
- **Scripts npm não foram listados.** Questões abertas:
  - Quais scripts são obrigatórios? (`npm start`, `npm test`, `npm run lint`, `npm run build`)
  - Script de desenvolvimento com hot-reload? (`npm run dev` com nodemon ou ts-node-dev?)

**Recomendação:** Incluir na entrevista perguntas sobre:
1. Estrutura de diretórios preferida (sugiro `src/` com organização por tipo para projeto pequeno)
2. Scripts npm mínimos necessários
3. Configuração de ambiente (`.env` + validação com lib como `dotenv` + `joi` ou `zod`)

---

#### 5. Gaps na Cobertura de Testes

**Pontos positivos:**
- Metodologia test-after está clara
- Piso de 80% de cobertura é apropriado para escopo `feature`
- Framework Jest alinhado com ecossistema Node.js/TypeScript

**Lacunas identificadas:**
- **Estratégia de testes de integração não foi mencionada.** Questões abertas:
  - Apenas testes unitários ou também testes de integração de endpoints?
  - Se testes de integração: usar supertest para chamar endpoints HTTP?
  - Mocks de dependências ou preferencialmente testes sem mocks (dado que é projeto simples sem DB externo)?
- **Cobertura de código será medida e reportada?** Questões abertas:
  - Usar `jest --coverage` para gerar relatório?
  - Relatório HTML gerado localmente?
  - Gate de cobertura mínima enforçado por script?
- **Organização de arquivos de teste não foi definida.** Questões abertas:
  - Testes ficam ao lado do código (`transfer-service.ts` + `transfer-service.test.ts`) ou em diretório separado (`tests/`)?
  - Arquivos de setup/teardown globais (Jest `setupFilesAfterEnv`)?

**Recomendação:** Definir explicitamente se testes de integração HTTP são requeridos (provável que sim para API REST). Se sim, incluir supertest como dependência e exemplo de teste de integração no skeleton.

---

#### 6. Questões Abertas para a Entrevista

**Code Style:**
1. Preferências específicas de Prettier (aspas, trailing commas, etc.) ou aceita defaults?
2. Preset de ESLint (`@typescript-eslint/recommended` suficiente ou quer airbnb/standard)?
3. Format-on-save no VS Code ou apenas gate pré-commit?

**Nomenclatura:**
4. Convenção de nomenclatura de arquivos (kebab-case, camelCase, PascalCase)?
5. Padrão de testes (`.test.ts` ou `.spec.ts`)?
6. Convenção de rotas REST (kebab-case pluralizado como `/transfers`)?

**Arquitetura:**
7. Estrutura de camadas (routes → controllers → services → models ou mais simples)?
8. Estratégia de tratamento de erros (middleware centralizado do Express)?
9. Biblioteca de logging (Winston, Pino, console.log)?

**Organização de Arquivos:**
10. Estrutura de diretórios (`src/` por tipo vs por feature)?
11. Scripts npm obrigatórios (start, dev, test, lint, build)?
12. Configuração de ambiente (`.env` + validação)?
13. Onde ficam docs OpenAPI (`docs/`, raiz, `src/api/`)?

**Testes:**
14. Testes de integração HTTP com supertest ou apenas unitários?
15. Cobertura de código enforçada por gate (jest --coverage --coverageThreshold)?
16. Localização de testes (ao lado do código ou em `tests/`)?

---

### Recomendações de Melhoria do Rascunho

1. **Adicionar seção "File Organisation" em `team-practices.md`** com estrutura de diretórios sugerida e convenções de nomenclatura de arquivos
2. **Expandir seção "Code Style"** com decisões sobre Prettier/ESLint presets ou marcadores para definir na entrevista
3. **Adicionar seção "Error Handling Strategy"** em `team-practices.md` descrevendo mapeamento de exceções → HTTP codes e uso de middleware centralizado
4. **Adicionar seção "Logging" em `team-practices.md`** (mesmo que seja "console.log apenas para acadêmico")
5. **Expandir "Testing Posture"** para cobrir testes de integração HTTP e gates de cobertura
6. **Incluir em `discovered-rules.md`** regra mandatória sobre validação de variáveis de ambiente no startup (evitar falhas em runtime por config ausente)

---

## Positions

**AGREE:** A escolha de Prettier + ESLint com gate de qualidade bloqueando merge é apropriada para manter consistência de código mesmo em projeto solo acadêmico. Estabelece boas práticas desde o início.

**AGREE:** A preferência por named exports sobre default exports é uma boa prática moderna que facilita refatoração e tree-shaking. Deve ser mantida como convenção do projeto.

**AGREE:** A proibição de suprimir warnings com `// @ts-ignore` ou `eslint-disable` força qualidade de código na origem. Para projeto acadêmico com objetivo de aprendizado, isso é pedagogicamente valioso.

**AGREE:** A regra mandatória sobre TypeScript strict mode é essencial. Detectar erros de tipo em compile-time é um dos principais benefícios de usar TypeScript; modo não-strict desperdiça essa vantagem.

**AGREE:** A estrutura de erro padronizada (`code`, `message`, `details`) e a proibição de códigos genéricos (500 para validações conhecidas) demonstram design de API maduro. Deve ser mantida.

**OBJECT:** O rascunho não especifica a arquitetura de camadas (MVC, clean architecture, estrutura simples routes → services). Para um projeto REST, isso é fundamental para organizar código de forma compreensível. **Rationale:** Sem arquitetura definida, cada agente pode assumir estrutura diferente durante Code Generation, levando a inconsistência. Recomendo adicionar seção explícita sobre camadas na entrevista.

**OBJECT:** A estratégia de testes está incompleta — metodologia test-after e piso de 80% estão definidos, mas falta clareza sobre testes de integração HTTP (cruciais para API REST) e sobre enforcement do gate de cobertura. **Rationale:** Para API REST, testes de integração de endpoints são tão importantes quanto unitários; essa lacuna pode levar a código mal testado em camadas de integração. Recomendo adicionar pergunta explícita sobre testes de integração na entrevista.

**OBJECT:** Nomenclatura de arquivos e rotas não foi especificada, mas é crítica para consistência do projeto. **Rationale:** Sem convenção definida, teremos arquivos `TransferService.ts`, `transfer-service.ts`, e `transferService.ts` misturados no mesmo projeto. Rotas inconsistentes (`/bankTransfers` vs `/bank-transfers`) prejudicam UX da API. Recomendo adicionar seção de nomenclatura expandida.

**AGREE:** A regra sobre documentação incremental (README e OpenAPI conforme endpoints são implementados) evita acúmulo de trabalho técnico e garante que documentação reflita código real. Deve ser mantida.

**OBJECT:** Logging de erros não foi mencionado, mas é prática essencial mesmo em projeto acadêmico. **Rationale:** Sem estratégia de logging definida, debugging durante desenvolvimento será mais difícil. Mesmo para projeto simples, definir "usar console.error para erros inesperados" é melhor que omitir o tópico. Recomendo adicionar seção mínima sobre logging.
