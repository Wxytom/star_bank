## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-04T10:15:21Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261204-transfers-api/inception/contract-design/contract-summary.md > C4 e C5, campo http-integration, e tabela Questões em aberto | Os contratos C4 e C5 dizem que U2 e U3 "registram a rota no servidor de U1" e "usam a leitura de JSON, a validação de tipos e o formato de erro que U1 já oferece", mas nenhuma assinatura descreve isso. Faltam o tipo do roteador ou do servidor, a função de registro de rota e os utilitários HTTP de U1 (validação de tipos, conversão de DomainError em `{ error, code }`). A dependência do framework web está só como pergunta em aberto. Quem constrói U2 ou U3 precisa adivinhar como a rota entra no servidor, e isso contradiz a escolha de contratos TypeScript mínimos (Q4). | Acrescentar a C4 e C5 o ponto de entrada de registro de rotas (por exemplo, uma função que recebe o roteador) e as assinaturas dos utilitários HTTP usados. Se o framework ainda não está decidido, registrar na pergunta em aberto que o Functional Design de U1 fecha esse trecho antes do início de U2 e U3. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/units-generation/unit-of-work-dependency.md > Walking skeleton, passo 3 (e a nota final) | O roteiro do skeleton ainda envia o corpo com o campo `amount`. O contrato aprovado fixa `amountCents`, e o servidor rejeita campo desconhecido com `VALIDATION_ERROR` (FR5.3). Executado como está, o passo 3 falha. | Atualizar o roteiro para `amountCents` quando o contrato for aprovado, ou registrar nas questões em aberto que o ajuste acontece no Functional Design de U1. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/contract-design/contract-summary.md > C2, `POST /accounts` (respostas 400) | Para `POST /accounts` com nome inválido e saldo inválido ao mesmo tempo, o contrato não diz qual erro vem primeiro (`VALIDATION_ERROR` ou `INVALID_AMOUNT`). Os requisitos fixam a ordem só para transferências (FR2.9). Dois implementadores ou duas verificações manuais podem divergir. | Registrar a ordem das verificações de `POST /accounts` (por exemplo: JSON, tipos e campos, nome, saldo) ou declarar que a ordem é livre. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/contract-design/contract-summary.md > C1, parágrafo "Fora da especificação" e Regras de propriedade (U5) | O 404 `NOT_FOUND` para rotas inexistentes está só em texto fora do bloco OpenAPI, mas as regras dizem que o OpenAPI de U5 é cópia fiel de C1, C2 e C3. A cópia sairia sem esse comportamento, embora o código `NOT_FOUND` conste no enum de erros. | Dizer em C1 que U5 documenta o 404 `NOT_FOUND` por texto na descrição geral, ou incluir a resposta no bloco OpenAPI. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261204-transfers-api/inception/contract-design/contract-summary.md > C4, campo http-integration (e C5), frente à lista `rules` de `u1-http-shared` | O texto diz que U2 "usa validateFields e toHttpError" e que U3 usa `parseIdParam` e `toHttpError`. Já a regra comum diz que os handlers só lançam `DomainError` e que o tratamento de erros do servidor de U1 é quem chama `toHttpError`. Quem constrói U2 ou U3 pode chamar `toHttpError` no handler e montar a resposta de erro por conta própria. | Em `http-integration` de C4 e C5, trocar "usa ... toHttpError" por "lança DomainError; o servidor de U1 chama toHttpError", ou deixar claro que `toHttpError` é só do servidor. | New |

> R-01 Reviewer note: A seção "Parte HTTP comum a C4 e C5" (`u1-http-shared`) agora fixa `registerAccountRoutes(router)` e `registerHistoryRoutes(router)`, a regra de montagem (uma chamada por Unit, antes da rota estática e do 404), `validateFields`, `parseIdParam`, `toHttpError` e `ErrorCode`. O tipo `Router` ficou em aberto de propósito. A tabela Questões em aberto e o texto dizem que U1 o define no Functional Design e publica antes de U2 e U3. Não há camada nova, e U2 continua criando contas (`addAccount` só guarda).

> R-02 Reviewer note: O passo 3 do roteiro em `unit-of-work-dependency.md` usa `amountCents`, e os campos citados no passo 1 e na nota final batem com o contrato (`id`, `holderName`, `balanceCents`, `createdAt`, `items`). Os passos 4 a 6 são coerentes com FR3.3 e com a resposta 201.

> R-03 Reviewer note: A descrição de `POST /accounts` e a resposta 400 trazem a mesma ordem: JSON, campos e tipos, nome, saldo inicial (primeiro erro vence). Os códigos e status batem com a tabela de erros e com `CreateAccountRequest`.

> R-04 Reviewer note: O 404 `NOT_FOUND` está em `info.description`, em `components.responses.RouteNotFound` e no parágrafo "Rotas inexistentes" de C1, com a instrução de que U5 reproduz os dois. O código consta no enum e na tabela de erros.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Nenhuma ferramenta listada para este estágio | n/a | Verificação feita por leitura cruzada de `contract-summary.md`, `unit-of-work-dependency.md` e das respostas Q1 a Q4. |

### Summary

As quatro revisões pedidas (R-01 a R-04) estão feitas e coerentes entre si, sem ampliar o escopo nem mover a criação de contas para U1. A única ressalva é uma divergência pequena de redação sobre quem chama `toHttpError`, que não impede aprovar.
