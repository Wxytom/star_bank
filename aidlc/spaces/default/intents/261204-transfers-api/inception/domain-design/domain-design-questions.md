# Perguntas de Domain Design — API de Transferências Bancárias Simulada

> Esta etapa define os blocos de código do sistema (componentes), o que cada um faz e quais dados cada um é dono. Bancos de dados e serviços externos não são componentes; aqui todos os dados ficam em memória. A forma de entregar (um só processo ou vários) é decidida depois, em Units Generation.

---

## Q1. Divisão principal em componentes

A transferência precisa, num único trecho sem pausas (FR2.7), verificar saldo, debitar, creditar, registrar no histórico e ligar a `Idempotency-Key`. Isso pesa na divisão. Qual divisão usar?

A. Três componentes de negócio: `Accounts` (contas e saldos), `Transfers` (execução, histórico e registro das chaves de idempotência) e `WebUi`. `Transfers` chama `Accounts` de forma síncrona para debitar e creditar dentro do mesmo trecho sem pausas (recomendado: responsabilidades claras e a atomicidade continua garantida porque tudo roda no mesmo processo, sem `await`)
B. Dois componentes de negócio: `Ledger` (contas, saldos, transferências, histórico e chaves, tudo junto) e `WebUi`. A atomicidade fica dentro de um só componente, mas ele concentra quase todas as regras
C. Quatro componentes de negócio: `Accounts`, `Transfers` (execução e histórico), `Idempotency` (registro das chaves) e `WebUi`. Mais separado, mas a operação atômica passa por três componentes
X. Other (please specify)

[Answer]: A

---

## Q2. Camada HTTP (rotas, validação de entrada e formato de erro)

A validação do JSON, a ordem fixa de verificações (FR2.9, passos 1 a 3) e o formato de erro `{ error, code }` valem para todos os endpoints. Onde fica esse código?

A. Num componente próprio, `HttpApi`, que recebe os pedidos, valida a entrada, chama `Accounts` e `Transfers` e formata as respostas e os erros. Os componentes de negócio não sabem nada de HTTP (recomendado: segue as camadas routes, controllers, services e models já aprovadas)
B. Cada componente de negócio tem suas próprias rotas e validação, e um pequeno módulo comum só formata os erros
X. Other (please specify)

[Answer]: X. HttpApi deve cuidar do JSON, extrair o cabeçalho Idempotency-Key e formatar as respostas HTTP. Transfers deve verificar chaves repetidas, comparar os dados e aplicar as regras de transferência, antes de consultar saldo. HttpApi converte os erros de domínio para o formato HTTP aprovado.

---

## Q3. Estrutura da interface web

Como organizar a interface web (PU-08)? O desenho visual fica para depois; aqui só se decide a divisão do código.

A. Um único componente `WebUi`, com três partes (contas, histórico de uma conta e transferência) e um pequeno cliente que chama a API e trata a `Idempotency-Key` e a conversão de reais para centavos (recomendado: interface pequena e servida pelo mesmo servidor)
B. Um componente por tela (`AccountsScreen`, `HistoryScreen`, `TransferScreen`) e um componente `ApiClient` separado
X. Other (please specify)

[Answer]: A

---

## Q4. Dados de exemplo (seed)

Quem é dono das contas de exemplo com UUIDs fixos e `createdAt` fixo (FR6)?

A. O componente `Accounts`, que carrega as contas de exemplo ao iniciar (recomendado: as contas de exemplo são contas comuns, só que pré-carregadas)
B. Um componente próprio, `Seed`, que chama `Accounts` ao iniciar
X. Other (please specify)

[Answer]: A

---

## Q5. Quem valida os campos e a presença da chave (passos 2 e 3 de FR2.9)

Pela Q2, `HttpApi` cuida do JSON e extrai a `Idempotency-Key`, e `Transfers` verifica chaves repetidas e aplica as regras. Ficou em aberto quem recusa um campo com tipo errado (`VALIDATION_ERROR`), uma chave ausente (`IDEMPOTENCY_KEY_REQUIRED`) e uma chave vazia ou longa demais (`VALIDATION_ERROR`). Qual divisão usar?

A. `HttpApi` recusa o JSON inválido, os campos com tipo errado, ausentes ou desconhecidos, e a chave ausente ou mal formada (passos 1 a 3); `Transfers` recebe dados já com o tipo certo e faz os passos 4 a 6: chave repetida, comparação dos dados, regras da transferência e só então saldo (recomendado: o domínio não lida com JSON e a ordem de FR2.9 fica igual)
B. `HttpApi` só recusa o JSON inválido (passo 1) e repassa o resto; `Transfers` valida os campos e a chave (passos 2 a 6)
X. Other (please specify)

[Answer]: A. HttpApi valida o formato dos campos e da chave; Transfers verifica se a chave já foi usada e aplica as regras da transferência, sem criar outro componente.

---

## Consolidated Summary Confirmation

- Componentes de negócio: `Accounts` (contas, saldos e contas de exemplo), `Transfers` (execução, histórico e chaves de idempotência) e `WebUi`; `Transfers` chama `Accounts` de forma síncrona dentro do trecho sem pausas.
- `HttpApi`: lê o JSON, valida o formato dos campos e da `Idempotency-Key` (FR2.9, passos 1 a 3), chama os componentes de negócio, formata as respostas e converte os erros de domínio para `{ error, code }`.
- `Transfers`: verifica se a chave já foi usada, compara os dados, aplica as regras da transferência e só depois consulta o saldo (FR2.9, passos 4 a 6).
- `WebUi`: um componente com três partes (contas, histórico de uma conta e transferência) e um pequeno cliente da API que trata a chave e a conversão de reais para centavos.
- Contas de exemplo: carregadas por `Accounts` ao iniciar.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
