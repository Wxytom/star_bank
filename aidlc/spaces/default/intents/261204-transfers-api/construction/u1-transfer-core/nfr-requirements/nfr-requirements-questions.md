# Perguntas de NFR Requirements — U1 `u1-transfer-core` (walking skeleton)

> NFR quer dizer requisito não funcional: não é o que a API faz, e sim como ela se comporta (velocidade, segurança, confiabilidade, registro). Os NFR1 a NFR9 dos requisitos já valem; aqui fixamos só os números e as escolhas que ainda faltam para o U1. Tudo roda numa máquina local, com dados fictícios e sem login.

---

## Q1. Meta de velocidade

A. Sem meta formal de tempo de resposta; a referência é o roteiro de 100 envios simultâneos (US5.2) terminar em menos de 5 segundos na máquina local (recomendado: projeto local e acadêmico, sem carga real)
B. Meta medida: 95% das respostas em menos de 200 ms com o roteiro de 100 envios
X. Other (please specify)

[Answer]: A

---

## Q2. Porta e configuração

A. Porta 3000 por padrão, que pode ser trocada pela variável de ambiente `PORT`; nenhum `.env` obrigatório (recomendado: segue a prática de `.env` opcional)
B. Porta 3000 fixa, sem configuração
X. Other (please specify)

[Answer]: A

---

## Q3. Versões e ferramentas

A. Node.js 20 LTS ou mais novo; TypeScript compilado com `tsc` para rodar com `node`; durante o desenvolvimento, `tsx` para rodar sem compilar (recomendado: versões com suporte longo e poucas dependências)
B. Node.js 22 LTS ou mais novo, com as mesmas ferramentas
X. Other (please specify)

[Answer]: B

---

## Q4. Tamanho máximo do corpo do pedido

Um corpo grande demais não cabe em nenhum código de erro aprovado; o formato `{ error, code }` só muda com a sua aprovação.

A. Limite de 100 kB (o padrão do Express); um corpo maior recebe 400 `INVALID_JSON`, sem código novo (recomendado: nenhum pedido válido chega perto desse tamanho)
B. Sem tratamento próprio: o Express responde do jeito dele, fora do formato `{ error, code }`
X. Other (please specify)

[Answer]: A

---

## Q5. Formato do registro no console

A. Uma linha por evento, com um texto curto e os dados em JSON (`id`, `fromAccountId`, `toAccountId`, `amountCents` e, nas recusas, `code`) (recomendado: fácil de ler e de procurar no terminal)
B. Só texto livre, sem JSON
X. Other (please specify)

[Answer]: A

---

## Q6. Dois pedidos ao mesmo tempo com a mesma chave nova

Se dois pedidos com a mesma `Idempotency-Key`, ainda não usada, chegam ao mesmo tempo, só um pode criar a transferência.

A. A verificação da chave (passo 4 de FR2.9) e a operação atômica (passo 6) acontecem no mesmo trecho sem pausas; o segundo pedido já vê a chave do primeiro e recebe a resposta original ou 409 (recomendado: fecha a brecha sem trava extra, porque o Node.js executa um trecho sem pausas de cada vez)
B. Uma trava explícita por chave, guardada em memória enquanto o pedido é processado
X. Other (please specify)

[Answer]: A

---

## Q7. Ferramenta de testes opcionais

Os testes continuam opcionais, sem cobertura mínima e sem CI.

A. O executor de testes do próprio Node.js (`node:test`), sem dependência extra (recomendado: nada a instalar)
B. Jest
C. Nenhuma por enquanto; decidir depois
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

- Velocidade: sem meta formal de tempo de resposta; referência é o roteiro de 100 envios simultâneos terminar em menos de 5 segundos na máquina local.
- Porta 3000 por padrão, trocável pela variável de ambiente `PORT`; nenhum `.env` obrigatório.
- Node.js 22 LTS ou mais novo; TypeScript compilado com `tsc` e rodado com `node`; `tsx` no desenvolvimento.
- Corpo do pedido limitado a 100 kB; um corpo maior recebe 400 `INVALID_JSON`, sem código novo.
- Registro no console: uma linha por evento, com texto curto e dados em JSON (`id`, `fromAccountId`, `toAccountId`, `amountCents` e, nas recusas, `code`).
- Mesma chave nova em pedidos simultâneos: a verificação da chave (passo 4) e a operação atômica (passo 6) rodam no mesmo trecho sem pausas, sem trava extra.
- Testes opcionais com `node:test`, sem dependência extra, sem cobertura mínima e sem CI.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
