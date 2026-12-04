# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

Somos uma pessoa só, em um exercício acadêmico local. Trabalhamos em desenvolvimento baseado em trunk, com branches curtas por Bolt.

- **Integration branch**: main
- Cada Bolt vive em um branch próprio e entra em `main` por squash-merge, mantendo o histórico linear e mapeado 1:1 para a sequência de Bolts do plano de entrega.
- Os commits do Bolt ficam no branch de origem até o worktree ser descartado.
- Não usamos tags de versão. O histórico de commits basta para a entrega acadêmica.
- Trabalhamos só em ambiente local. Não há staging nem produção.
- O uso de `.env` e `dotenv` é opcional e nunca guarda credenciais. Não é uma prática obrigatória.
- O projeto é uma simulação acadêmica local: dados fictícios, sem login, sem integração bancária real e sem dinheiro real.

## Walking Skeleton

Construímos primeiro um slice mínimo que roda de ponta a ponta (uma transferência simples funcionando) e o validamos antes de seguir para os demais Units.

- A validação do skeleton é manual, com Postman ou curl, contra a API rodando localmente.
- Testes automatizados continuam opcionais e não são condição para aprovar o skeleton.
- O checkpoint do skeleton exige aprovação humana antes de avançar.

## Testing Posture

- **Methodology**: test-after
- **Methodology evidence**: o desenvolvedor escolheu test-after "pela simplicidade" na entrevista (Q1, opção A). Não há código nem testes anteriores no repositório que indiquem outra metodologia.
- **Ordering**: Implementamos cada camada testável e, depois, escrevemos e rodamos os testes simples dessa camada, quando houver tempo.
- Testes são unitários, simples e opcionais, e servem de exemplo das regras de negócio. Testes de integração HTTP ficam fora do escopo inicial.
- Não há cobertura mínima. Testes e cobertura são desejáveis, mas não condicionam a conclusão da entrega.
- Não há CI nem GitHub Actions. Rodar testes localmente é opcional.
- Nenhuma ferramenta de testes é obrigatória. Jest é apenas uma sugestão, a ser decidida na etapa de arquitetura ou em Construction.
- Os arquivos de teste, quando existirem, ficam ao lado do código (por exemplo, `transfer-service.test.ts`).
- Os dados de teste são fixtures fixas, em JSON simples e determinístico.
- A validação principal é manual, com Postman ou curl.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- Não fazemos deploy. A API e a interface web rodam só na máquina local, e não há staging nem produção.
- A entrega é o código no repositório do GitHub, com README e OpenAPI descrevendo como rodar localmente.
- Uma interface web simples de demonstração local faz parte do escopo (PU-08): criar contas fictícias, consultar saldos e histórico e fazer transferências. O desenho visual fica para um stage posterior.
- Se a interface e a API usarem endereços locais diferentes, o CORS libera apenas a origem local da interface.

## Code Style

- **Formatter**: Prettier com os defaults, sem configuração extra de estilo. Formatamos ao salvar no VS Code (`.vscode/settings.json`).
- **Linter**: ESLint com `@typescript-eslint/recommended`. Não usamos `eslint-plugin-security`.
- **TypeScript**: modo `strict` ativado. Preferimos named exports a default exports.
- **Nomenclatura**: camelCase para variáveis e funções, PascalCase para classes, interfaces e tipos, UPPER_SNAKE_CASE para constantes e variáveis de ambiente. Arquivos em kebab-case, testes com sufixo `.test.ts`, rotas REST em kebab-case no plural (`/transfers`). Erros de domínio terminam em `Error` e têm códigos em UPPER_SNAKE_CASE (`INSUFFICIENT_BALANCE`).
- **Camadas**: routes, controllers, services e models, sem Clean Architecture completa.
- **Propostas para a etapa de arquitetura (não afirmadas)**: nomes de pastas e a árvore de diretórios (por exemplo `src/config/`, `docs/` e `dist/`) e os scripts npm (por exemplo `start`, `dev`, `test`, `lint` e `build`) são apenas sugestões. A etapa de arquitetura decide.
- **Valores monetários**: guardamos e trafegamos em centavos inteiros.
- **Tratamento de erros**: um middleware central do Express mapeia erros de domínio para códigos HTTP semânticos (400, 404, 409, 422). Erros inesperados viram 500 genérico, sem stack trace nem caminho de arquivo na resposta, e a causa é registrada no log.
- **Formato de erro**: `{ error, code }` em todas as respostas de erro, conforme o escopo aprovado. Mudar esse formato exige aprovação da pessoa.
- **Validação de entrada**: no servidor, com tipo, formato e limites de todos os parâmetros. Rejeitamos campos desconhecidos ou mal formados.
- **Logging**: `console.log`, `console.warn` e `console.error`, sem biblioteca de logging. Usamos `warn` para operações inválidas e `error` para falhas do sistema.
- **Segurança**: não usamos rate limiting, `helmet` nem threat modelling. O CORS libera apenas a origem local da interface web.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
