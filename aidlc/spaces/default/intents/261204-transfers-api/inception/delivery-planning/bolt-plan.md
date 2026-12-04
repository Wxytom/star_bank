# Plano de Bolts — API de Transferências Bancárias Simulada

## Sources

- [unit-of-work](../units-generation/unit-of-work.md): U1 a U5 e suas fronteiras
- [unit-of-work-dependency](../units-generation/unit-of-work-dependency.md): grafo de dependências e roteiro do walking skeleton
- [unit-of-work-story-map](../units-generation/unit-of-work-story-map.md): histórias e critérios por Unit
- [stories](../user-stories/stories.md): US1.1 a US8.2, prioridades MoSCoW
- [requirements](../requirements-analysis/requirements.md): FR1 a FR8 e NFR1 a NFR9
- [components](../domain-design/components.md): HttpApi, Accounts, Transfers e WebUi
- [contract-summary](../contract-design/contract-summary.md): contratos C1 a C6 e questões em aberto para o Functional Design de U1
- [team-practices](../practices-discovery/team-practices.md): branch por Bolt com squash-merge em `main`; walking skeleton validado com curl e aprovado pela pessoa; testes opcionais
- Respostas Q1 a Q8 em `delivery-planning-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5] [Q6] [Q7] [Q8]

## Como ler este plano

Um **Bolt** é uma passada de construção sobre um pedaço do trabalho que termina em algo que roda e pode ser conferido. Aqui, cada Bolt cobre exatamente um Unit (um bloco de código ou de documentação já definido em Units Generation). [Q3]

O **walking skeleton** é a primeira fatia mínima que roda de ponta a ponta. Neste projeto ele é o U1.

Os Bolts são construídos **um de cada vez, em série**. Cada Unit passa pelas etapas de desenho da construção e pela geração de código, e é conferido e aprovado por você antes do próximo. [Q4] Cada Bolt vive em um branch próprio e entra em `main` por squash-merge, ou seja, como um único commit com o nome do Bolt.

## Sequência

| Ordem | Bolt | Unit | Walking skeleton | Prioridade das histórias | Obrigatório para a entrega |
|---|---|---|---|---|---|
| 1 | B1 | U1 `u1-transfer-core` | Sim | Must Have (US4.1 é Should Have) | Sim |
| 2 | B2 | U2 `u2-accounts` | Não | Must Have | Sim |
| 3 | B3 | U3 `u3-history` | Não | Should Have | Sim |
| 4 | B4 | U5 `u5-docs` | Não | Must Have | Sim |
| 5 | B5 | U4 `u4-web-ui` | Não | Should Have | Não: desejável, entra se houver tempo |

[Q1] [Q5] [Q6]

```mermaid
graph LR
  B1["B1 U1 skeleton"] --> B2["B2 U2"]
  B2 --> B3["B3 U3"]
  B3 --> B4["B4 U5"]
  B4 --> B5["B5 U4 desejável"]
```

Texto alternativo: B1 (U1, walking skeleton), depois B2 (U2), B3 (U3), B4 (U5) e, por último, B5 (U4), que é desejável.

**Mínimo para a entrega:** B1 a B4 (U1, U2, U3 e U5). B5 (U4, a interface web) entra se houver tempo. Se não houver, a entrega fica sem a interface e os requisitos FR7 e as histórias US7.1 a US7.4 ficam registrados como não entregues nesta versão. [Q6]

**Como a construção percorre os Units:** a ordem real em que a construção passa pelos Units vem do grafo de dependências aprovado. O grafo já obriga U1 primeiro e U4 e U5 depois de U1, U2 e U3. Entre U2 e U3, e entre U4 e U5, o grafo não impõe ordem; a ordem desta tabela é a escolha da pessoa para esses dois pares. [Q5]

---

## B1 — U1 `u1-transfer-core` (walking skeleton)

- **Branch:** `bolt-1-u1-transfer-core`
- **Histórias e critérios:** US1.2 (AC1.2.1, AC1.2.3), US1.3, US2.1 (todos menos AC2.1.9 e AC2.1.14), US3.1, US4.1, US5.1, US5.2, US6.1 (AC6.1.1, AC6.1.2, AC6.1.4, AC6.1.5)
- **Antes de começar:** o Functional Design de U1 fecha as questões em aberto do [contract-summary](../contract-design/contract-summary.md): UUIDs e `createdAt` fixos das contas de exemplo, leitura de `POST` sem `Content-Type: application/json`, framework web (com a publicação dos tipos de `Router`, pedido, resposta e handler no contrato `u1-http-shared`) e nome da pasta estática.
- **Partes da arquitetura que o skeleton prova:** servidor HTTP com leitura de JSON e formato de erro `{ error, code }` (HttpApi); contas de exemplo em memória (Accounts); transferência com idempotência e operação atômica sem `await` (Transfers); rota estática com 404 `NOT_FOUND`.
- **Pontos de atenção:** [Q8]
  - Atomicidade e envios simultâneos (US5.2): roteiro de 100 envios ao mesmo tempo, com somas em `BigInt`.
  - Idempotência (US3.1): reenvio com a mesma chave, conflito com dados diferentes e chave livre depois de tentativa recusada.
  - Ordem das verificações de FR2.9: o erro da primeira verificação que falhar, por exemplo `SAME_ACCOUNT` antes de `INSUFFICIENT_BALANCE` (AC2.1.8).
- **Definition of Done:**
  1. Os 6 passos curl do walking skeleton em [unit-of-work-dependency](../units-generation/unit-of-work-dependency.md) passam: listar contas, consultar uma conta, transferir, reenviar com a mesma chave, conferir os saldos e listar as transferências.
  2. O roteiro de envios simultâneos (US5.2) termina com a mesma soma em `BigInt`, nenhum saldo negativo e o número de transferências novas igual ao número de respostas 201.
  3. Os critérios de U1 listados acima foram conferidos manualmente com curl, seguindo as linhas **Como verificar** das histórias.
  4. O código compila em TypeScript `strict` e passa no ESLint com `@typescript-eslint/recommended`.
  5. Você aprovou o checkpoint do skeleton.
- **Hipótese de confiança (o que este Bolt prova):** que um processo Node.js único, com dados em memória e débito, crédito e registro num só trecho sem `await`, mantém os saldos corretos com 100 envios simultâneos e não duplica transferências reenviadas com a mesma `Idempotency-Key`.
- **Demonstração esperada:** com a aplicação rodando, os 6 comandos curl do roteiro, seguidos do roteiro de envios simultâneos mostrando a soma igual antes e depois.

## B2 — U2 `u2-accounts`

- **Branch:** `bolt-2-u2-accounts`
- **Histórias e critérios:** US1.1; e, com o código de U1, AC1.2.2, AC2.1.9, AC2.1.14, AC6.1.3 e AC6.1.6
- **Pré-requisito:** B1 aprovado; contrato C4 e `u1-http-shared` publicados por U1.
- **Definition of Done:**
  1. `POST /accounts` cria contas com UUID novo e `createdAt` real e segue a ordem de verificação de C2: JSON, campos e tipos, nome, saldo inicial.
  2. Os critérios de US1.1 passam com curl, incluindo nome repetido, nome vazio ou longo, saldo em texto e saldo inválido.
  3. AC1.2.2, AC2.1.9, AC2.1.14, AC6.1.3 e AC6.1.6 foram conferidos com contas criadas pela API.
  4. Os passos curl do skeleton continuam passando.
- **Hipótese de confiança:** que U2 cria contas usando só o contrato C4 (`addAccount` só guarda; a criação fica em U2) e o tratamento de erros de U1, sem mexer nas regras de transferência.
- **Demonstração esperada:** criar duas contas com curl, uma delas com saldo perto de `Number.MAX_SAFE_INTEGER`, listar as contas na ordem de criação e provocar `BALANCE_LIMIT_EXCEEDED` transferindo para ela.

## B3 — U3 `u3-history`

- **Branch:** `bolt-3-u3-history`
- **Histórias e critérios:** US4.2, US4.3
- **Pré-requisito:** B2 aprovado; contrato C5 publicado por U1.
- **Definition of Done:**
  1. `GET /transfers/{id}` devolve a transferência, `TRANSFER_NOT_FOUND` ou `INVALID_ID`.
  2. `GET /accounts/{id}/transfers` lista as transferências da conta como origem ou destino, da mais recente para a mais antiga, com lista vazia, `ACCOUNT_NOT_FOUND` ou `INVALID_ID`.
  3. Os critérios de US4.2 e US4.3 passam com curl.
  4. Os passos curl do skeleton continuam passando.
- **Hipótese de confiança:** que U3 só lê, pelo contrato C5, sem alterar saldos nem transferências.
- **Demonstração esperada:** fazer duas transferências com curl, buscar uma pelo ID e listar o histórico de uma conta que aparece como origem numa e destino na outra.

## B4 — U5 `u5-docs`

- **Branch:** `bolt-4-u5-docs`
- **Histórias e critérios:** US8.1, US8.2
- **Pré-requisito:** B3 aprovado (U5 descreve os endpoints de U1, U2 e U3 já prontos).
- **Definition of Done:**
  1. O README explica instalação e execução local e traz exemplos de curl com os UUIDs fixos das contas de exemplo, incluindo transferência e reenvio com a `Idempotency-Key`.
  2. A especificação OpenAPI do repositório reproduz C1, C2 e C3, incluindo `info.description` e a resposta `RouteNotFound` do 404 `NOT_FOUND`.
  3. Os exemplos de curl do README funcionam copiados e colados contra a aplicação rodando.
- **Hipótese de confiança:** que uma pessoa com um clone novo consegue instalar, rodar e testar o projeto só com o README, sem instrução adicional.
- **Demonstração esperada:** seguir o README do zero num clone novo e rodar os exemplos de curl.

## B5 — U4 `u4-web-ui` (desejável)

- **Branch:** `bolt-5-u4-web-ui`
- **Histórias e critérios:** US7.1, US7.2, US7.3, US7.4
- **Pré-requisito:** B4 aprovado, e tempo disponível. [Q6]
- **Ponto de atenção:** conversão de reais para centavos direto do texto, sem ponto flutuante, com os formatos aceitos e recusados de FR7.6. [Q8]
- **Definition of Done:**
  1. As telas de contas, histórico e transferência funcionam no mesmo endereço da API, sem CORS.
  2. Os critérios de US7.1 a US7.4 foram conferidos no navegador, seguindo as linhas **Como verificar**, incluindo a aba de rede para a `Idempotency-Key` e para os valores recusados.
  3. As ações podem ser feitas só pelo teclado no Chrome, no Firefox e no Edge.
  4. Os passos curl do skeleton continuam passando.
- **Hipótese de confiança:** que a interface demonstra as regras da API sem reimplementá-las e que a conversão de texto para centavos aceita e recusa exatamente os formatos de FR7.6.
- **Demonstração esperada:** criar uma conta com saldo `123,45`, transferir `25,00` pela tela, ver os saldos atualizados e o histórico da conta, e tentar `1.000` para ver `INVALID_AMOUNT` sem chamada à API.

## Assumptions & Open Questions

- As questões em aberto de [contract-summary](../contract-design/contract-summary.md) são fechadas no Functional Design de U1, dentro de B1, antes de B2 e B3 começarem.
- O comando de verificação usado em cada checkpoint ainda não existe, porque o projeto ainda não tem código; a escolha é feita com a pessoa no fim desta etapa ou no primeiro checkpoint.
