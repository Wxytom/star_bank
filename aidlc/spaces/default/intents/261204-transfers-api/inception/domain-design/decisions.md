# Decisões de Arquitetura — Domain Design

## Sources

- [requirements](../requirements-analysis/requirements.md): FR2.7, FR2.9, FR3, FR6, FR7 e NFR1 a NFR4
- [stories](../user-stories/stories.md): US2.1, US3.1, US5.2, US6.1, US7.1 a US7.4
- [team-practices](../practices-discovery/team-practices.md): camadas routes, controllers, services e models
- Respostas Q1 a Q5 em `domain-design-questions.md`; os componentes estão em [components](components.md)

## Índice

| ADR | Título | Status |
|---|---|---|
| ADR-001 | Três componentes de negócio: Accounts, Transfers e WebUi | Accepted |
| ADR-002 | HttpApi valida o formato; Transfers aplica as regras a partir da chave | Accepted |
| ADR-003 | Transfers chama Accounts de forma síncrona dentro do trecho sem pausas | Accepted |
| ADR-004 | Chaves de idempotência e histórico pertencem a Transfers | Accepted |
| ADR-005 | WebUi como um único componente servido pelo mesmo servidor | Accepted |
| ADR-006 | Contas de exemplo carregadas por Accounts | Accepted |

---

## ADR-001: Três componentes de negócio: Accounts, Transfers e WebUi

## Status: Accepted

**Context.** A transferência precisa verificar saldo, debitar, creditar, registrar no histórico e ligar a chave num único trecho sem pausas (FR2.7). Ao mesmo tempo, contas e transferências mudam por motivos diferentes, e a interface roda no navegador.

**Decision.** Usar três componentes de negócio: `Accounts` (contas e saldos), `Transfers` (execução, histórico e chaves) e `WebUi` (interface). Um quarto componente, `HttpApi`, cuida do protocolo (ADR-002). [Q1]

**Consequences.**
- Positivas: cada componente tem uma responsabilidade nomeável; a regra central fica concentrada em `Transfers`; o grafo de dependências não tem ciclos.
- Negativas: a operação atômica atravessa dois componentes (`Transfers` e `Accounts`), o que exige a regra de ADR-003.
- Segurança: sem login (NFR2) e sem dados reais (NFR1); a divisão não cria nova superfície de acesso, porque só `HttpApi` recebe pedidos externos.

**Alternatives Rejected.**
- `Ledger` e `WebUi`: a atomicidade ficaria dentro de um só componente, mas ele concentraria quase todas as regras e mudaria por qualquer motivo.
- Quatro componentes, com `Idempotency` separado: mais separado, mas a operação atômica passaria por três componentes, aumentando o risco de estado parcial.

---

## ADR-002: HttpApi valida o formato; Transfers aplica as regras a partir da chave

## Status: Accepted

**Context.** FR2.9 fixa a ordem das verificações. Os passos 1 a 3 (JSON, campos e presença e formato da chave) tratam de formato; os passos 4 a 6 tratam de regras de negócio. O formato de erro `{ error, code }` vale para todos os endpoints.

**Decision.** `HttpApi` lê o JSON, valida o tipo, a presença e o nome dos campos, extrai e valida o formato da `Idempotency-Key` (passos 1 a 3), chama o domínio e converte os erros de domínio para HTTP e `{ error, code }`. `HttpApi` valida com `INVALID_ID` apenas os identificadores do caminho da rota; não valida os IDs de conta enviados no corpo da transferência. `Transfers` recebe dados já com o tipo certo e segue esta ordem: (passo 4) verifica a chave e compara os dados, devolvendo a resposta original ou `IDEMPOTENCY_KEY_CONFLICT`; (passo 5) só para uma chave nova, valida o formato dos IDs de conta do corpo (`INVALID_ID`), as contas existentes, origem diferente do destino, o valor, o saldo e o limite do destino; (passo 6) executa a operação atômica. Na criação de conta, `Accounts` aplica as regras de negócio do nome e do saldo inicial (FR1.2, FR1.3) com os códigos já definidos. [Q2] [Q5] (revisão do Domain Design, R-01 e R-02)

**Consequences.**
- Positivas: o domínio não depende de HTTP nem de JSON e pode ser testado isoladamente; a ordem de FR2.9 é preservada, inclusive no caso de um reenvio com a mesma chave e um ID mal formado, que recebe a resposta original ou 409 em vez de 400; segue as camadas aprovadas.
- Negativas: a ordem completa de FR2.9 fica dividida entre dois componentes; um teste da ordem precisa atravessar os dois. O formato de ID é validado em dois lugares conforme a origem (caminho em `HttpApi`, corpo em `Transfers`).
- Segurança: toda entrada externa tem o formato validado antes de chegar às regras; `HttpApi` registra com `console.error` a causa de erros inesperados e responde 500 sem stack trace nem caminho de arquivo (FR5.5).

**Alternatives Rejected.**
- Rotas e validação dentro de cada componente de negócio, com um módulo comum só para formatar erros: espalharia a validação e misturaria HTTP com regras de negócio.
- `HttpApi` recusando só o JSON inválido e `Transfers` validando campos e chave: o domínio passaria a lidar com tipos de JSON.

---

## ADR-003: Transfers chama Accounts de forma síncrona dentro do trecho sem pausas

## Status: Accepted

**Context.** O Node.js executa o código de um pedido por vez entre pontos de espera. Os dados ficam em memória, num só processo (decisão de deployment ainda pendente em Units Generation). NFR4 exige que a soma dos saldos não mude com envios simultâneos.

**Decision.** Depois das verificações, `Transfers` executa, num único trecho síncrono sem `await`: leitura dos saldos, débito e crédito por chamadas síncronas a `Accounts`, registro da transferência e ligação da chave. `Accounts` não oferece operação assíncrona de débito ou crédito. [Q1] (Requirements Q3)

**Consequences.**
- Positivas: atomicidade e consistência garantidas sem fila nem trava; simples de explicar e de verificar com o roteiro de US5.2.
- Negativas: a garantia depende de todos os componentes rodarem no mesmo processo e de nenhum `await` entrar no trecho; uma persistência assíncrona futura exigiria rever esta decisão.
- Segurança: não há estado parcial visível entre débito e crédito; uma recusa não altera dados.

**Alternatives Rejected.**
- Fila por conta: protege mesmo com pausas, mas adiciona complexidade desnecessária com dados em memória.
- Fila única para todas as transferências: mais simples que a fila por conta, mas ainda desnecessária e serializaria até as leituras.

---

## ADR-004: Chaves de idempotência e histórico pertencem a Transfers

## Status: Accepted

**Context.** A chave precisa ser ligada à transferência no mesmo trecho em que ela é criada (FR2.7, FR3.5), e o histórico só guarda transferências concluídas (FR2.8).

**Decision.** `Transfers` é dono das entidades `Transfer` e `IdempotencyRecord`. Cada `IdempotencyRecord` guarda os dados do pedido original para comparação e aponta para exatamente uma `Transfer`. [Q1]

**Consequences.**
- Positivas: chave, transferência e histórico mudam juntos e ficam no mesmo componente; uma recusa simplesmente não cria nenhum dos dois.
- Negativas: `Transfers` é o maior componente; se crescer, a separação da idempotência pode ser revista.
- Segurança: a comparação dos dados impede que uma chave reutilizada com outros dados crie transferência (FR3.4).

**Alternatives Rejected.**
- Componente `Idempotency` separado: deixaria a ligação da chave fora do componente que cria a transferência (ver ADR-001).

---

## ADR-005: WebUi como um único componente servido pelo mesmo servidor

## Status: Accepted

**Context.** A interface é pequena (três partes), tem prioridade Should Have e o desenho visual foi adiado. Interface e API usam o mesmo servidor (FR7.1).

**Decision.** Um único componente `WebUi` com três partes (contas, histórico de uma conta e transferência) e um pequeno cliente da API, que cuida da `Idempotency-Key` do lado do navegador e da conversão de reais para centavos. `HttpApi` serve os arquivos estáticos no mesmo endereço, sem CORS. [Q3]

**Consequences.**
- Positivas: pouco código, sem segundo servidor e sem configuração de CORS.
- Negativas: se a interface crescer, a divisão por tela pode ser revista; o desenho visual ainda precisa de uma etapa.
- Segurança: sem CORS habilitado, nenhuma outra origem pode chamar a API pelo navegador; a interface não guarda credenciais, porque não há login.

**Alternatives Rejected.**
- Um componente por tela e um `ApiClient` separado: mais blocos para uma interface pequena.

---

## ADR-006: Contas de exemplo carregadas por Accounts

## Status: Accepted

**Context.** FR6 exige contas de exemplo com UUIDs fixos e o mesmo `createdAt` fixo em UTC, carregadas a cada início.

**Decision.** `Accounts` carrega as contas de exemplo ao iniciar, como contas comuns já preenchidas. [Q4]

**Consequences.**
- Positivas: as contas de exemplo seguem exatamente as mesmas regras das outras; não há componente extra.
- Negativas: `Accounts` passa a ter uma responsabilidade de inicialização.
- Segurança: os dados de exemplo são fictícios (NFR1).

**Alternatives Rejected.**
- Componente `Seed` próprio que chama `Accounts`: um bloco a mais para uma tarefa feita uma vez ao iniciar.

## Assumptions & Open Questions

None.
