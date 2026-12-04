# Intent Statement — API REST de Transferências

## Problem Statement

Estudantes e desenvolvedores que aprendem sobre sistemas de pagamento e APIs REST precisam de um projeto prático que demonstre as regras de negócio fundamentais de transferências financeiras (atomicidade, idempotência, validação de saldo) em um ambiente seguro e autocontido, sem risco de movimentar dinheiro real ou expor credenciais sensíveis. [Q1]

## Target Customer

**Perfil:** Desenvolvedor em formação que realiza exercício prático de curso ou disciplina acadêmica. [Q1]

**Dor atual:** O exercício precisa rodar localmente sem dependências externas, sem credenciais reais e sem configuração de banco de dados. [Q1][Q4]

**Como se beneficia:** Com esta API, o estudante pode executar e testar todos os cenários de transferência localmente (saldo insuficiente, conta de origem igual à de destino, reenvio duplicado), sem qualquer dependência externa. [Q1][Q2][Q4]

## Success Metrics

- Todos os endpoints da API respondem corretamente para os cenários definidos nas regras de negócio (transferência válida, recusa por saldo insuficiente, recusa por contas iguais, idempotência aplicada). [Q3]
- A API está documentada (OpenAPI/Swagger) e qualquer pessoa pode entendê-la e testá-la via Postman ou curl sem instrução adicional. [Q2][Q3]
- O código está organizado, disponível no GitHub e serve como referência de boas práticas para o contexto acadêmico. [Q3]
- Testes automatizados cobrem os principais cenários (desejável). [Q3]

## Initiative Trigger

Exercício prático proposto por professor ou curso, com objetivo de demonstrar domínio dos conceitos de APIs REST, regras de negócio financeiras e boas práticas de desenvolvimento. [Q1]

## Initial Scope Signal

- **Workflow-selected scope:** `feature` — ciclo completo de uma funcionalidade nova, com todas as fases de design, construção e operação. [scope] workflow-selected
- **Boundary confirmed by user:** Esta primeira versão **não inclui** autenticação de usuário, conversão de moedas (apenas BRL) e persistência permanente de dados (armazenamento em memória, resetado ao reiniciar a API). [Q4]

## Assumptions & Open Questions

- O canal de entrega (GitHub) e a frequência (entrega única ao final) foram inferidos a partir de Q1 e Q3, mas não foram confirmados diretamente pelo usuário. [assumption]
