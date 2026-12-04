# Perguntas de Contract Design — API de Transferências Bancárias Simulada

> Um contrato define o que passa por uma fronteira: os campos, o formato, o protocolo e o que acontece em caso de erro. Aqui há dois tipos de fronteira: a API HTTP pública (usada pela interface, pelo curl e pelo avaliador) e as fronteiras internas entre os Units de código que rodam no mesmo processo (U1, U2 e U3). Os códigos de erro e a ordem das verificações já estão fixados nos requisitos.

---

## Q1. Nomes dos campos no JSON

Como nomear os campos dos pedidos e das respostas?

A. Inglês em camelCase, com o sufixo `Cents` nos valores em dinheiro: `holderName`, `initialBalanceCents`, `balanceCents`, `fromAccountId`, `toAccountId`, `amountCents`, `createdAt` (recomendado: o sufixo deixa claro que o valor é em centavos e combina com a convenção do código)
B. Inglês em camelCase, sem sufixo: `holderName`, `initialBalance`, `balance`, `fromAccountId`, `toAccountId`, `amount`, `createdAt`
C. Português em camelCase: `nomeTitular`, `saldoInicialCentavos`, `saldoCentavos`, `contaOrigemId`, `contaDestinoId`, `valorCentavos`, `criadoEm`
X. Other (please specify)

[Answer]: A

---

## Q2. Caminhos e versão da API

A. Sem prefixo de versão: `/accounts`, `/accounts/{id}`, `/accounts/{id}/transfers`, `/transfers` e `/transfers/{id}`; mudanças só por acréscimo, e qualquer mudança que quebre clientes exige aprovação da pessoa (recomendado: um único consumidor, a interface servida junto)
B. Com prefixo `/api/v1/` em todos os caminhos, para permitir uma futura `/api/v2/`
X. Other (please specify)

[Answer]: A

---

## Q3. Formato das listas

Como devolver as listas de contas e de transferências?

A. Um objeto com a lista dentro: `{ "items": [ ... ] }` (recomendado: permite acrescentar campos depois, como um total, sem quebrar clientes)
B. A lista pura: `[ ... ]`
X. Other (please specify)

[Answer]: A

---

## Q4. Contratos internos entre U1, U2 e U3

U2 e U3 usam código de U1 no mesmo processo (o `Accounts` e o armazenamento de `Transfers`). Como fixar essas fronteiras?

A. Fixar aqui as interfaces TypeScript que U1 oferece (por exemplo criar conta, listar contas, consultar uma conta e consultar transferências), como um bloco de esquema compartilhado, para U2 e U3 poderem ser construídos sem depender dos detalhes de U1 (recomendado)
B. Fixar aqui só o contrato HTTP público e deixar as interfaces internas para o Functional Design de cada Unit
X. Other (please specify)

[Answer]: X. Defina contratos TypeScript internos mínimos, respeitando a divisão dos Units já aprovada: U1 oferece consulta de contas, execução de transferências e listagem geral; U2 é responsável por criar contas; U3 é responsável por buscar transferência por ID e consultar histórico por conta. Não transfira a responsabilidade de criar contas para U1 nem acrescente camadas desnecessárias.

---

## Consolidated Summary Confirmation

- Campos do JSON em inglês camelCase, com o sufixo `Cents` nos valores em dinheiro (`holderName`, `initialBalanceCents`, `balanceCents`, `fromAccountId`, `toAccountId`, `amountCents`, `createdAt`).
- Caminhos sem prefixo de versão (`/accounts`, `/accounts/{id}`, `/accounts/{id}/transfers`, `/transfers`, `/transfers/{id}`); mudanças só por acréscimo, e mudança que quebre clientes exige aprovação da pessoa.
- Listas devolvidas como `{ "items": [ ... ] }`.
- Contratos TypeScript internos mínimos, respeitando a divisão dos Units: U1 oferece consulta de contas, execução de transferências e listagem geral; U2 cria contas; U3 busca transferência por ID e consulta o histórico por conta. Criar contas não passa para U1, e nenhuma camada extra é acrescentada.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
