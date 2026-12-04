# Perguntas de Units Generation — API de Transferências Bancárias Simulada

> Um Unit é um pedaço de trabalho que é construído e verificado de uma vez em Construction. Esta etapa decide como agrupar os componentes (`HttpApi`, `Accounts`, `Transfers`, `WebUi`) em Units e quais dependem de quais. A ordem de construção é decidida depois, em Delivery Planning. Como as práticas aprovadas pedem um walking skeleton, o primeiro Unit precisa ser uma fatia mínima que roda de ponta a ponta: uma transferência simples funcionando, validada com curl.

---

## Q1. Como dividir em Units

A. Por fatias de funcionalidade, cinco Units: `u1-transfer-core` (o skeleton: servidor HTTP com o formato de erro, contas de exemplo, consulta de conta e transferência com idempotência, tudo funcionando pelo curl), `u2-accounts` (criar e listar contas com todas as validações), `u3-history` (listar e buscar transferências e o histórico por conta), `u4-web-ui` (interface web) e `u5-docs` (README e OpenAPI) (recomendado: o primeiro Unit já roda de ponta a ponta e os demais acrescentam funções)
B. Por componente, quatro Units: `u1-http-api`, `u2-accounts`, `u3-transfers` e `u4-web-ui`. Segue o desenho, mas o primeiro Unit sozinho não faz uma transferência funcionar
C. Grossa, três Units: `u1-api` (toda a API), `u2-web-ui` e `u3-docs`. Menos Units, mas o primeiro fica grande
X. Other (please specify)

[Answer]: A

---

## Q2. Forma de execução

Como os Units rodam juntos?

A. Um único processo Node.js local que serve a API e os arquivos da interface no mesmo endereço; todos os Units entram nesse mesmo processo (recomendado: segue FR7.1 e a decisão de atomicidade do ADR-003)
B. A interface em um servidor separado, em outra porta, com CORS limitado à origem dela
X. Other (please specify)

[Answer]: A

---

## Q3. Documentação

Onde ficam o README e a especificação OpenAPI?

A. Num Unit próprio (`u5-docs`), que depende dos Units da API e descreve os endpoints já prontos (recomendado: a documentação é escrita sobre a API final)
B. Cada Unit escreve a parte da documentação dos seus endpoints; não há Unit de documentação
X. Other (please specify)

[Answer]: A

---

## Q4. Units independentes ao mesmo tempo

Units sem dependência entre si podem ser construídos ao mesmo tempo, cada um numa cópia separada do projeto. Para um desenvolvedor só, o que registrar?

A. Registrar quais Units não dependem entre si, sem obrigar a construção em paralelo; Delivery Planning decide a ordem (recomendado)
B. Registrar uma cadeia estrita, em que cada Unit depende do anterior, para que nunca haja construção em paralelo
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

- Divisão por fatias de funcionalidade, cinco Units:
  - `u1-transfer-core` (U1, `service`, L): skeleton com servidor HTTP e formato de erro, contas de exemplo, consulta de conta e transferência com idempotência; sem dependências.
  - `u2-accounts` (U2, `service`, S): criar e listar contas com todas as validações; depende de U1.
  - `u3-history` (U3, `service`, S): listar e buscar transferências e histórico por conta; depende de U1.
  - `u4-web-ui` (U4, `ui`, M): interface web; depende de U1, U2 e U3.
  - `u5-docs` (U5, `spec`, S): README e OpenAPI; depende de U1, U2 e U3.
- Execução: um único processo Node.js local serve a API e a interface no mesmo endereço.
- Units sem dependência entre si: U2 e U3; U4 e U5. A construção em paralelo não é obrigatória; Delivery Planning decide a ordem.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

---
