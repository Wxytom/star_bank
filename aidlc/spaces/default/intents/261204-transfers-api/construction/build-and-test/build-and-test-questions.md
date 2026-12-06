# Perguntas — Build and Test

## Q1. [Qualidade] Piso de 80% de cobertura de linhas

O escopo `feature` acrescenta, por padrão, um piso de 80% de cobertura de linhas, e ele aparece no Testing Contract dos cinco planos de código. Antes, você decidiu que não há cobertura mínima: na prática da equipe (`team.md`), na resposta Q7 dos Requisitos Não Funcionais do U1 ("sem cobertura mínima e sem CI") e na regra do projeto (`project.md`). O plano do U1 deixou essa decisão para você aqui no Build and Test.

Medição de agora (`node --test --experimental-test-coverage` com os 6 arquivos de teste, 35 testes, todos passaram): 86,84% de linhas, mas só nos arquivos que os testes carregam. Controllers, rotas, `app.ts`, `server.ts`, `config/port.ts`, `public/api-client.js` e `public/app.js` não são carregados pelos testes e ficam fora da conta; sobre todo o código-fonte, a cobertura seria bem menor que 80%.

Qual decisão vale para o piso de cobertura?

A. Sem piso de cobertura, como você já decidiu: registro a meta de 80% como não aplicável, com a prática da equipe e a resposta Q7 como motivo (Recommended)
B. Aplicar o piso de 80% a todo o código-fonte: hoje ele não é atingido, e atingi-lo exigiria voltar à Geração de Código para escrever testes de controllers, rotas e da página, contra a prática de não ter testes de integração HTTP
X. Other (please specify)

[Answer]: A. Sem piso de cobertura, como você já decidiu: registro a meta de 80% como não aplicável, com a prática da equipe e a resposta Q7 como motivo (Recommended)
**Mode:** guided
