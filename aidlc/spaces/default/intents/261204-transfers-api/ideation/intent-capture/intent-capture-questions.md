## Sources

- [desc] Initial description: "Quero desenvolver do zero uma API REST para transferências entre contas fictícias.  \n  \nObjetivo: permitir transferências entre contas na mesma moeda (BRL).  \n  \nRegras que já defini:  \n- O valor deve ser positivo e representado em centavos inteiros.  \n- A transferência deve ser recusada se não houver saldo suficiente ou se a conta de origem e a de destino forem iguais.  \n- Débito e crédito devem acontecer juntos, como uma única operação.  \n- Reenvios do mesmo pedido não devem duplicar a transferência.  \n- Deve haver um histórico das transferências.  \n  \nLimites: o projeto deve rodar localmente, sem conectar a bancos reais, movimentar dinheiro real ou usar credenciais verdadeiras."
- [scope] Workflow-selected scope: `feature`.

---

## Q1. [Produto] Qual é o problema de negócio ou objetivo de aprendizado que esta API resolve?

A descrição menciona "contas fictícias" e execução local. Queremos entender se o objetivo é aprender/demonstrar conceitos de pagamentos, construir um portfólio técnico, ou algo diferente.

A. Aprendizado e estudo de conceitos de sistemas de pagamento
B. Projeto de portfólio/demonstração para recrutadores ou avaliação acadêmica
C. Prova de conceito para uma futura aplicação real
D. Exercício prático proposto por um professor ou curso
E. Outro objetivo (descreva)
X. Other (please specify)

[Answer]: D. Exercício prático proposto por um professor ou curso

---

## Q2. [Produto] Quem são os usuários desta API?

A API vai expor endpoints HTTP. Quem chamará esses endpoints — uma interface web futura, um app mobile, testes automatizados, ou o próprio desenvolvedor via terminal?

A. Apenas o desenvolvedor testando via ferramenta (ex.: Postman, curl, ou testes automatizados)
B. Uma interface web simples que será construída junto com a API
C. Um app mobile futuro (a API é o backend)
D. Outros serviços ou sistemas que se integrarão a ela
X. Other (please specify)

[Answer]: A. Apenas o desenvolvedor testando via ferramenta

---

## Q3. [Produto] O que define "sucesso" para este projeto?

A. A API aceita e recusa transferências corretamente conforme as regras definidas, com testes passando
B. A API está documentada (ex.: Swagger/OpenAPI) e qualquer pessoa pode entendê-la e testá-la
C. O código está bem estruturado e serve como referência de boas práticas
D. Todas as opções acima juntas
X. Other (please specify)

[Answer]: D. Todas as opções acima juntas — API organizada e documentada entregue no GitHub; testes e código funcionando são desejáveis

---

## Q4. [Produto] O que esta primeira versão NÃO deve fazer?

O escopo `feature` cobre o ciclo completo de uma funcionalidade. Queremos confirmar o que está fora desta primeira versão para não adicionar complexidade desnecessária.

A. Não precisa ter autenticação de usuário (login/senha) — acesso direto à API
B. Não precisa converter moedas — apenas BRL entre contas BRL
C. Não precisa persistir dados permanentemente — pode usar armazenamento em memória
D. Nenhuma das opções acima (algum desses itens deveria estar incluso — especifique)
X. Other (please specify)

[Answer]: A, B e C — sem autenticação, apenas BRL, dados em memória reiniciados ao reiniciar a API

---

## Q5. [Produto] Como o histórico de transferências deve funcionar?

A descrição pede "histórico das transferências". Precisamos entender o que isso significa na prática.

A. Listar todas as transferências (sem filtro)
B. Listar transferências de uma conta específica (origem ou destino)
C. Buscar uma transferência pelo seu identificador único
D. As opções B e C juntas (consultar por conta e por ID)
E. As opções A, B e C juntas (listagem geral, por conta e por ID)
X. Other (please specify)

[Answer]: E. As opções A, B e C juntas — listar todas as transferências, consultar por conta e buscar por ID

---

## Q6. [Produto] Como a regra de "não duplicar reenvios" deve funcionar?

Esta regra (chamada tecnicamente de "idempotência") garante que, se o mesmo pedido de transferência for enviado duas vezes, a operação só acontece uma vez. Como o cliente da API vai identificar que é o mesmo pedido?

A. O cliente envia um identificador único criado por ele (ex.: um UUID no cabeçalho da requisição) — mais explícito
B. A API detecta automaticamente duplicatas comparando: mesma conta de origem, destino, valor e horário próximo
C. Não tenho preferência — pode propor a abordagem mais simples
X. Other (please specify)

[Answer]: A. O cliente envia um identificador único via cabeçalho Idempotency-Key

---

## Q7. [Técnico] Como os dados (contas e transferências) devem ser armazenados?

Como o projeto roda localmente e usa contas fictícias, o armazenamento pode ser simples. Qual dessas opções faz mais sentido para você?

A. Apenas na memória (os dados somem quando o servidor reinicia) — mais simples, sem configuração
B. Em um arquivo local (ex.: SQLite) — os dados persistem entre reinicializações
C. Não tenho preferência — pode decidir conforme o que for mais didático
X. Other (please specify)

[Answer]: A. Apenas na memória

---

## Consolidated Summary Confirmation

Resumo das respostas antes de gerar os artefatos:

- Objetivo: Exercício prático de curso/professor
- Usuário: Apenas o desenvolvedor (testes via Postman, curl ou testes automatizados) — escopo só no backend
- Sucesso: API organizada, documentada e entregue no GitHub; testes e código funcionando são desejáveis
- Fora do escopo: Sem autenticação, apenas BRL, dados em memória (resetam ao reiniciar)
- Histórico: Listar todas as transferências, consultar por conta e buscar por ID
- Idempotência: Cabeçalho Idempotency-Key enviado pelo cliente para evitar duplicatas
- Armazenamento: Apenas na memória — sem banco de dados
- Tecnologia: Node.js com TypeScript (sugestão aceita)

- Looks correct
- Request changes

[Answer]: Looks correct

---

## Q8. [Técnico] Qual linguagem de programação e tecnologia você quer usar?

Como o projeto é do zero ("greenfield"), você pode escolher. Se ainda não souber, posso sugerir uma opção adequada.

A. Node.js com TypeScript
B. Python
C. Java ou Kotlin
D. Go
E. Não tenho preferência — sugira o que combina com uma API REST de transferências
X. Other (please specify)

[Answer]: E. Sem preferência — agente sugeriu Node.js com TypeScript

