# Perguntas de Requirements Analysis — API de Transferências Bancárias Simulada

> Estas perguntas cobrem o que ainda falta para escrever requisitos testáveis: os riscos levantados no Approval & Handoff (idempotência com dados diferentes e transferências simultâneas) e a nova interface web (PU-08).

---

## Q1. Mesma Idempotency-Key com dados diferentes

A `Idempotency-Key` é um identificador que o cliente envia para que um reenvio do mesmo pedido não crie uma segunda transferência. O que a API deve fazer quando chega uma chave já usada, mas com dados diferentes (outro valor ou outras contas)?

A. Recusar com HTTP 409 (conflito) e código `IDEMPOTENCY_KEY_CONFLICT`, sem criar transferência (recomendado)
B. Recusar com HTTP 422 (dados inválidos) e código `IDEMPOTENCY_KEY_CONFLICT`
C. Ignorar os dados novos e devolver a transferência original
X. Other (please specify)

[Answer]: A

---

## Q2. Pedido de transferência sem Idempotency-Key

O que a API deve fazer quando um pedido de transferência chega sem o cabeçalho `Idempotency-Key`?

A. Recusar com HTTP 400 e código `IDEMPOTENCY_KEY_REQUIRED` (recomendado, segue a regra já aprovada)
B. Aceitar e gerar uma chave no servidor
X. Other (please specify)

[Answer]: A

---

## Q3. Transferências ao mesmo tempo

Duas transferências chegando ao mesmo tempo não podem deixar o saldo errado. Como o Node.js executa o código de um pedido por vez entre pontos de espera, há formas simples de garantir isso. Qual abordagem os requisitos devem assumir?

A. Fazer a verificação de saldo, o débito, o crédito e o registro no histórico num único trecho sem pausas (sem `await` no meio). É simples e suficiente para dados em memória (recomendado)
B. Usar uma fila por conta, para que operações na mesma conta rodem uma de cada vez
C. Usar uma fila única para todas as transferências
X. Other (please specify)

[Answer]: A

---

## Q4. Dados para criar uma conta

Quais dados a pessoa informa ao criar uma conta fictícia?

A. Nome do titular e saldo inicial em centavos (zero ou mais) (recomendado)
B. Só o nome do titular; a conta começa com saldo zero
C. Nome do titular, saldo inicial e um número de conta escolhido pela pessoa
X. Other (please specify)

[Answer]: A

---

## Q5. Como a interface web é servida

A interface web simples (PU-08) precisa chegar ao navegador. Isso também decide se o CORS (a permissão para o navegador chamar a API a partir de outro endereço) é necessário.

A. Páginas HTML, CSS e JavaScript simples, servidas pelo mesmo servidor da API, no mesmo endereço. O CORS não é necessário (recomendado, mais simples)
B. Um front-end separado (por exemplo React com Vite) em outra porta local, com CORS liberado só para essa origem
C. Páginas simples abertas por um servidor estático à parte, em outra porta, com CORS liberado só para essa origem
X. Other (please specify)

[Answer]: A. Servir páginas simples pelo mesmo servidor da API; não precisa de CORS.

---

## Q6. Limite de valores

Valores são centavos inteiros. Deve haver um limite máximo para o saldo inicial e para o valor de uma transferência?

A. Sem limite de negócio; só recusar valores acima do maior inteiro seguro do JavaScript (`Number.MAX_SAFE_INTEGER`), para evitar erro de cálculo (recomendado)
B. Limite fixo de R$ 1.000.000,00 (100.000.000 centavos) por transferência e por saldo inicial
X. Other (please specify)

[Answer]: A. Sem limite de negócio; além de validar valores, recusar um crédito se o saldo resultante ultrapassar Number.MAX_SAFE_INTEGER.

---

## Q7. Ordem e paginação das listas

Como a API deve devolver as listas de contas e de transferências?

A. Transferências da mais recente para a mais antiga e contas por data de criação, sem paginação (recomendado para dados em memória e um exercício)
B. Mesma ordem, com paginação por `limit` e `offset`
X. Other (please specify)

[Answer]: A. Listas ordenadas, sem paginação.

---

## Q8. Transferências recusadas no histórico

O histórico deve guardar também as tentativas recusadas (por saldo insuficiente ou contas iguais)?

A. Não. O histórico guarda só transferências concluídas; as recusas aparecem só na resposta de erro (recomendado)
B. Sim. O histórico guarda as recusas também, com um status (`COMPLETED` ou `REJECTED`) e o motivo
X. Other (please specify)

[Answer]: A. Guardar no histórico apenas transferências concluídas; recusas retornam erro.

---

## Consolidated Summary Confirmation

- Idempotency-Key repetida com dados diferentes: HTTP 409, código `IDEMPOTENCY_KEY_CONFLICT`, sem nova transferência.
- Pedido sem Idempotency-Key: HTTP 400, código `IDEMPOTENCY_KEY_REQUIRED`.
- Simultaneidade: verificação de saldo, débito, crédito e histórico num único trecho sem `await`.
- Criar conta: nome do titular e saldo inicial em centavos, zero ou mais.
- Interface web: páginas simples servidas pelo mesmo servidor da API; CORS não é necessário.
- Limites: sem limite de negócio; recusar valores acima de `Number.MAX_SAFE_INTEGER` e recusar o crédito se o saldo resultante passar desse limite.
- Listas: transferências da mais recente para a mais antiga, contas por data de criação, sem paginação.
- Histórico: só transferências concluídas; recusas retornam erro.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
