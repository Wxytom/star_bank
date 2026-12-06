# Perguntas de Functional Design — U4 `u4-web-ui`

> O Functional Design da U4 descreve as telas, os fluxos de interação e os estados da interface web, sem código. Já estão fixados nos requisitos e não entram aqui: o mesmo endereço da API sem CORS (FR7.1), os formatos de valor aceitos e recusados (FR7.6), o botão desativado até a resposta (FR7.7), a regra da `Idempotency-Key` (FR7.11), a mensagem `error` perto do formulário (FR7.8), os três estados distintos (FR7.9), a pasta `public/` e o uso só do teclado (NFR9). O desenho visual fica para depois.

---

## Q1. Organização das telas

Como as três telas (contas, histórico e transferência) ficam organizadas?

A. Uma única página (`public/index.html`) com três seções: contas com o formulário de criação, transferência e histórico da conta escolhida (recomendado: sem navegação entre páginas, e a lista de contas fica visível enquanto se transfere)
B. Três páginas HTML separadas, com links entre elas
C. Uma página com abas que mostram uma seção de cada vez
X. Other (please specify)

[Answer]: A

---

## Q2. Linguagem do código da interface

Em que linguagem fica o JavaScript da interface?

A. JavaScript simples em módulos ES dentro de `public/`, sem etapa de build; a conversão de reais para centavos fica num módulo próprio que os testes opcionais com `node:test` importam direto (recomendado: o servidor de U1 já serve `public/` como está, e não muda o build)
B. TypeScript em `src/web/`, compilado para `public/` por um segundo passo do `tsc`
X. Other (please specify)

[Answer]: A

---

## Q3. Como escolher a conta do histórico

Como a pessoa escolhe de qual conta quer ver o histórico?

A. Um botão "Ver histórico" em cada linha da lista de contas (recomendado: funciona com Tab e Enter e não exige digitar UUID)
B. Uma caixa de seleção com as contas, acima do histórico
X. Other (please specify)

[Answer]: A

---

## Q4. Como escolher origem e destino da transferência

Como o formulário de transferência recebe as contas de origem e destino?

A. Duas caixas de seleção preenchidas com a lista de contas, mostrando o nome e o início do UUID para distinguir nomes repetidos (recomendado: evita erro de digitação e nomes repetidos ficam distinguíveis)
B. Dois campos de texto em que a pessoa cola o UUID
X. Other (please specify)

[Answer]: A

---

## Q5. Como mostrar cada transferência do histórico

O que cada linha do histórico de uma conta mostra?

A. Se foi enviada ou recebida, o nome da outra conta (com o início do UUID), o valor em reais e a data e hora no fuso do navegador (recomendado: explica como o saldo chegou ao valor atual, que é o objetivo de US4.3)
B. Os UUIDs de origem e destino, o valor em reais e a data, como a API devolve
X. Other (please specify)

[Answer]: A

---

## Q6. Tempo limite das chamadas à API

O que acontece quando a API demora a responder?

A. Cada chamada tem um tempo limite de 10 segundos; ao passar dele, a tela mostra o erro de comunicação e, numa transferência, a próxima tentativa com os mesmos dados reutiliza a mesma `Idempotency-Key` (recomendado: a tela nunca fica presa em "carregando", e o reenvio continua seguro)
B. Sem tempo limite: a tela espera até o navegador desistir
X. Other (please specify)

[Answer]: A

---
