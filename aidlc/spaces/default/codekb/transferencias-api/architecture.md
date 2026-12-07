# Arquitetura

## Architecture Analysis

### System Overview
Aplicação única Node.js (Express 5, TypeScript) que serve a API REST em JSON e, na mesma origem, a interface estática de `public/`. O estado fica em memória.

### Architectural Style
Monólito em camadas: routes, controllers, services, models (`src/`). Evidência: `src/app.ts` registra os roteadores e depois `express.static(public/)`. A UI é JavaScript ES modules sem build.

### Component Relationships
```mermaid
flowchart LR
  Browser["Navegador: public/"] -->|"fetch, mesma origem"| Routes["routes/"]
  Browser -->|"GET arquivos"| Static["express.static"]
  Routes --> Controllers["controllers/"]
  Controllers --> Services["services/"]
  Services --> Models["models/ e Maps em memória"]
  Controllers --> Shared["http/shared.ts"]
  Shared --> Errors["errors/domain-error.ts"]
```
Texto: o navegador pede arquivos ao `express.static` e chama a API pelas rotas; rotas chamam controllers, controllers chamam services, services guardam dados em Maps em memória; erros de domínio passam por `http/shared.ts`.

Dentro de `public/`: `index.html` carrega `app.js`; `app.js` importa `api-client.js`, `money.js` e `transfer-attempt.js`.

### Data Flow
Requisição, `jsonBody()` (só POST), validação de campos, regra no service (síncrono, sem await), resposta JSON. Erros viram `{ error, code }` pelo `errorHandler` em `src/app.ts` (status pela tabela `HTTP_STATUS_BY_CODE`).

### Key Design Decisions
- Sem CORS: UI e API na mesma origem (`src/app.ts`).
- Transferência e criação de conta síncronas para serem atômicas em um processo Node.
- Idempotência por chave guardada em memória (`idempotencyRecords`).
- Escuta só em `127.0.0.1`.

### Improvement Opportunities
- Persistência (hoje tudo se perde ao reiniciar). Fora do escopo desta intenção.

## Interaction Diagrams

### Transferência pela UI
```mermaid
sequenceDiagram
  participant U as app.js
  participant T as transfer-attempt.js
  participant C as api-client.js
  participant A as POST /transfers
  U->>U: parseReaisToCents(valor)
  U->>T: keyFor(origem, destino, centavos)
  T-->>U: Idempotency-Key
  U->>C: request POST /transfers
  C->>A: fetch com Idempotency-Key
  A-->>C: 201 ou erro com error e code
  C-->>U: success, api-error ou communication-failure
  U->>T: markDefinitive ou markCommunicationFailure
  U->>U: loadAccounts e loadHistory
```
Texto: a UI converte o valor, pede a chave, chama a API pelo cliente, marca a tentativa como definitiva (sucesso ou erro da API) ou como falha de comunicação (a chave será reutilizada no reenvio com os mesmos dados) e recarrega contas e histórico.

### Carga das contas
```mermaid
sequenceDiagram
  participant U as app.js
  participant C as api-client.js
  participant A as GET /accounts
  U->>C: request GET /accounts
  C->>A: fetch
  A-->>C: items
  C-->>U: success
  U->>U: renderAccountsList e renderSelects
```
Texto: `loadAccounts` pede a lista, valida cada item com `isAccount` e preenche a lista e os dois selects.
