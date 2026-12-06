# Perguntas de NFR Design — U1 `u1-transfer-core` (walking skeleton)

> O NFR Design decide como o código vai cumprir os requisitos não funcionais já fixados. Estas perguntas fecham os pontos que as revisões do Functional Design e do NFR Requirements deixaram em aberto. Nenhuma cria código de erro novo nem muda o formato `{ error, code }`.

---

## Q1. Erros da leitura do corpo

O Express trata sozinho dois casos antes de o pedido chegar às regras: corpo que não é JSON e corpo acima de 100 kB (que ele marca como 413). A regra BR4.3 manda todo erro que não seja de domínio virar 500.

A. O tratamento central de erros reconhece esses dois erros da leitura e responde 400 `INVALID_JSON`; só os demais erros inesperados viram 500 (recomendado: cumpre BR2.1 e NFR5.2 sem código novo)
B. Deixar o 413 do Express como está, fora do formato `{ error, code }`
X. Other (please specify)

[Answer]: A

---

## Q2. Endereço em que o servidor escuta

No Windows, `localhost` pode apontar para o endereço IPv6 `::1`, e não só para `127.0.0.1`. O contrato e o README usam `http://localhost:<porta>`.

A. Escutar em `localhost`, que cobre `127.0.0.1` e `::1`, sem aceitar conexões de outras máquinas (recomendado: os comandos do README funcionam em qualquer sistema)
B. Escutar só em `127.0.0.1`; os exemplos passam a usar `http://127.0.0.1:<porta>`
X. Other (please specify)

[Answer]: B

---

## Q3. Campos do registro de uma transferência recusada

A. Lista fechada: `code`, e `fromAccountId`, `toAccountId` e `amountCents` só quando chegaram com o tipo certo; textos cortados em 100 caracteres; a `Idempotency-Key` não é registrada (recomendado: nada além do necessário entra no terminal)
B. Registrar também a `Idempotency-Key`, cortada em 100 caracteres
X. Other (please specify)

[Answer]: A

---

## Q4. `PORT` inválida ou porta ocupada

A. Se `PORT` não for um inteiro de 1 a 65535, ou se a porta já estiver em uso, a aplicação não inicia: mostra uma mensagem clara com `console.error` e termina com código de saída 1 (recomendado: o erro aparece logo, em vez de uma porta inesperada)
B. Se `PORT` for inválida, usar 3000; se a porta estiver ocupada, não iniciar
X. Other (please specify)

[Answer]: A

---

## Q5. Maiúsculas e minúsculas nos UUIDs

A revisão do Functional Design apontou que as regras não dizem se `ABC...` e `abc...` são o mesmo ID.

A. Aceitar letras maiúsculas e minúsculas e converter para minúsculas assim que o ID chega (na rota e no corpo), antes de qualquer comparação; as respostas sempre trazem minúsculas (recomendado: `SAME_ACCOUNT`, `ACCOUNT_NOT_FOUND` e a comparação de reenvio funcionam igual em qualquer caixa)
B. Aceitar só minúsculas; um UUID com maiúsculas recebe 400 `INVALID_ID`
X. Other (please specify)

[Answer]: A

---

## Q6. Documentos que ainda usam `localhost` (pergunta de acompanhamento da Q2)

Com a Q2 em B, o servidor escuta só em `127.0.0.1`. Dois documentos já aprovados ainda usam `localhost`: o endereço do servidor no OpenAPI de `contract-summary.md` e os comandos curl do roteiro do walking skeleton em `unit-of-work-dependency.md`. No Windows, um `curl http://localhost:3000` pode tentar `::1` primeiro e não achar o servidor.

A. Atualizar agora os dois documentos para `http://127.0.0.1:<porta>`; é uma mudança só de texto, sem mudar campos, caminhos nem códigos (recomendado: o roteiro do skeleton funciona como está escrito)
B. Deixar os documentos aprovados como estão; só o README e o OpenAPI do repositório, feitos pelo U5, passam a usar `127.0.0.1`
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

- Erros da leitura do corpo (JSON inválido e corpo acima de 100 kB) são reconhecidos pelo tratamento central e respondem 400 `INVALID_JSON`; só os demais erros inesperados viram 500 `INTERNAL_ERROR`.
- O servidor escuta só em `127.0.0.1`, sem aceitar conexões de outras máquinas; os exemplos usam `http://127.0.0.1:<porta>`.
- Registro de recusa com lista fechada: `code` e, só quando chegaram com o tipo certo, `fromAccountId`, `toAccountId` e `amountCents`; textos cortados em 100 caracteres; a `Idempotency-Key` não é registrada.
- `PORT` que não seja inteiro de 1 a 65535, ou porta já em uso: a aplicação não inicia, mostra a causa com `console.error` e termina com código de saída 1.
- UUIDs em maiúsculas ou minúsculas são aceitos e convertidos para minúsculas assim que chegam, na rota e no corpo, antes de qualquer comparação; as respostas sempre trazem minúsculas.
- O endereço do servidor no OpenAPI de `contract-summary.md` e os comandos curl do roteiro do skeleton em `unit-of-work-dependency.md` passam a usar `http://127.0.0.1:<porta>`, sem mudar campos, caminhos nem códigos.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
