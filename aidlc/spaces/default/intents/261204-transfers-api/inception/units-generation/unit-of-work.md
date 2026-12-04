# Units of Work — API de Transferências Bancárias Simulada

## Sources

- [components](../domain-design/components.md): HttpApi, Accounts, Transfers e WebUi
- [decisions](../domain-design/decisions.md): ADR-001 a ADR-006 (em especial ADR-003, operação atômica no mesmo processo)
- [requirements](../requirements-analysis/requirements.md): FR1 a FR8 e NFR1 a NFR9
- [stories](../user-stories/stories.md): US1.1 a US8.2
- [team-practices](../practices-discovery/team-practices.md): walking skeleton validado com curl; testes opcionais; Prettier, ESLint e TypeScript strict
- Respostas Q1 a Q4 em `units-generation-questions.md` [Q1] [Q2] [Q3] [Q4]
- Correções pedidas pela pessoa na revisão desta etapa: `GET /accounts` e `GET /transfers` no skeleton; estrutura do projeto e rota estática em U1; README e OpenAPI criados por U5

## Units

| Unit ID | Directory | Kind | Complexity | Deployment | Components envolvidos |
|---|---|---|---|---|---|
| U1 | u1-transfer-core | service | L | Embedded no processo único | HttpApi, Accounts, Transfers |
| U2 | u2-accounts | service | S | Embedded no processo único | HttpApi, Accounts |
| U3 | u3-history | service | S | Embedded no processo único | HttpApi, Transfers |
| U4 | u4-web-ui | ui | M | Arquivos estáticos servidos pelo processo único | WebUi |
| U5 | u5-docs | spec | S | Arquivos no repositório (README e especificação OpenAPI) | nenhum componente de domínio |

**Modelo de execução:** um único processo Node.js local serve a API e os arquivos da interface no mesmo endereço, sem CORS. Todos os Units de código entram nesse processo, o que mantém a garantia de atomicidade do ADR-003. [Q2]

---

## U1 — u1-transfer-core (walking skeleton)

**Descrição:** a menor fatia que roda de ponta a ponta. Com ela, a pessoa consulta as contas de exemplo, transfere, reenvia com a mesma chave, confere os saldos e lista as transferências, tudo pelo curl.

**Fronteiras:** inclui a estrutura do projeto, a base do servidor HTTP com o tratamento de erros e a rota estática (`HttpApi`), as contas em memória com as contas de exemplo, a listagem e a consulta de conta (`Accounts`), e a transferência com idempotência e a listagem de todas as transferências (`Transfers`). Não inclui criar contas, buscar uma transferência por ID, o histórico por conta, os arquivos da interface nem a documentação.

**Responsabilidades:**
- Estrutura inicial do projeto: `package.json`, TypeScript em modo `strict`, ESLint com `@typescript-eslint/recommended`, Prettier com os defaults e os scripts de execução local.
- Servidor HTTP local com leitura de JSON, validação do formato dos campos e da `Idempotency-Key`, formato de erro `{ error, code }`, 500 `INTERNAL_ERROR` sem stack trace e registro da causa com `console.error`.
- Rota base que serve os arquivos estáticos da interface a partir de uma pasta do projeto. Os caminhos da API (`/accounts` e `/transfers` e o que vem abaixo deles) são tratados primeiro; um caminho que não é da API nem corresponde a um arquivo existente recebe 404 `NOT_FOUND` no formato `{ error, code }`. Enquanto U4 não entrega os arquivos, a pasta fica vazia e qualquer caminho fora da API recebe esse 404.
- Contas de exemplo com UUIDs fixos e o mesmo `createdAt` fixo em UTC, carregadas ao iniciar.
- `GET /accounts`: lista todas as contas com saldo, por `createdAt` crescente e desempate pelo UUID. É assim que a pessoa obtém os UUIDs das contas de exemplo.
- `GET /accounts/{id}` com `INVALID_ID` e `ACCOUNT_NOT_FOUND`.
- `POST /transfers` com a ordem completa de FR2.9, idempotência (FR3), operação atômica sem `await` (FR2.7) e registro em console das transferências concluídas e recusadas.
- `GET /transfers`: lista todas as transferências concluídas, da mais recente para a mais antiga, com desempate pela inserção mais recente.

**Notas e restrições:**
- O skeleton é validado manualmente com curl, só com U1 (ver [unit-of-work-dependency](unit-of-work-dependency.md)).
- O roteiro de envios simultâneos (US5.2) roda só com U1, porque usa `GET /accounts`, `POST /transfers` e `GET /transfers`.

## U2 — u2-accounts

**Descrição:** criação de contas.

**Fronteiras:** `POST /accounts`, sobre o servidor e o `Accounts` de U1.

**Responsabilidades:**
- Criar conta com nome do titular e saldo inicial; regras de negócio em `Accounts` (nome até 100 caracteres, saldo inteiro, não negativo e dentro do limite seguro) e validação de tipo em `HttpApi`.
- UUID novo e `createdAt` com a data real da criação; nomes repetidos permitidos.
- Verificar os critérios que precisam de contas criadas pela API, mesmo quando o código verificado é de U1 (ver o mapa de histórias).

**Notas e restrições:** usa o formato de erro, as contas de exemplo e a listagem de U1.

## U3 — u3-history

**Descrição:** consultas pontuais do histórico.

**Fronteiras:** `GET /transfers/{id}` e `GET /accounts/{id}/transfers`, sobre o armazenamento de `Transfers` criado em U1.

**Responsabilidades:**
- Buscar uma transferência por ID, com `INVALID_ID` e `TRANSFER_NOT_FOUND`.
- Listar as transferências de uma conta, como origem ou destino, da mais recente para a mais antiga, com `INVALID_ID` e `ACCOUNT_NOT_FOUND`.

**Notas e restrições:** só leitura; não altera saldos nem transferências.

## U4 — u4-web-ui

**Descrição:** interface web simples de demonstração. O desenho visual fica para depois.

**Fronteiras:** os arquivos HTML, CSS e JavaScript que a rota estática de U1 serve, chamando os endpoints de U1, U2 e U3. Não altera o servidor.

**Responsabilidades:**
- Tela de contas: criar conta e listar contas com saldo em reais.
- Tela de histórico de uma conta.
- Tela de transferência, com botão desativado até a resposta, reutilização da mesma `Idempotency-Key` depois de falha de comunicação e chave nova quando os dados mudam ou chega resposta definitiva.
- Conversão do texto digitado em reais para centavos sem ponto flutuante, com `INVALID_AMOUNT` para formato inválido sem chamar a API.
- Estados distintos de carregando, lista vazia e erro de comunicação; mensagem `error` da API perto do formulário, mantendo os campos.

**Notas e restrições:** sem CORS, porque usa o mesmo endereço da API; as regras continuam validadas pela API.

## U5 — u5-docs

**Descrição:** cria a documentação da API.

**Fronteiras:** cria o `README.md` e a especificação OpenAPI no repositório; não tem código de execução.

**Responsabilidades:**
- README com instalação, execução local, lista de endpoints e exemplos de curl com os UUIDs fixos das contas de exemplo, incluindo transferência e reenvio com a `Idempotency-Key`.
- Especificação OpenAPI de todos os endpoints, com corpos, códigos de erro e o cabeçalho `Idempotency-Key` obrigatório.

**Notas e restrições:** descreve os endpoints de U1, U2 e U3 já prontos. [Q3]

## Assumptions & Open Questions

None.
