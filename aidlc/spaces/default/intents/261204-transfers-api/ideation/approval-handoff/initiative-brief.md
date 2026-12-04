# Initiative Brief — API de Transferências Bancárias Simulada

## Intent e Problema

Desenvolver do zero uma API REST local que simule transferências bancárias entre contas fictícias em BRL, como exercício prático de curso ou disciplina acadêmica, com uma interface web simples de demonstração servida pelo mesmo servidor local (incluída em 2026-12-04, D-24). O objetivo é demonstrar domínio das regras de negócio financeiras fundamentais (atomicidade, idempotência, validação de saldo) em ambiente seguro e autocontido, sem risco de movimentar dinheiro real ou expor credenciais sensíveis.

**Disparador:** Exercício proposto por professor ou curso, com entrega em repositório público no GitHub.

## Partes Interessadas

| Papel | Interesse |
|---|---|
| Desenvolvedor (estudante) | Concluir o exercício, aprender os conceitos e entregar no GitHub |
| Professor / Avaliador | Verificar que as regras de negócio foram implementadas corretamente e que o projeto está documentado e organizado |

## Validação de Mercado

Não aplicável — exercício acadêmico sem competidores, sem posicionamento de mercado e sem decisão build-vs-buy.

## Viabilidade e Riscos

**Viabilidade:** Alta. API local simulada, sem integrações externas, sem requisitos regulatórios, sem incerteza técnica significativa.

**Riscos técnicos identificados (a tratar na fase Inception):**

| Risco | Descrição | Mitigação planejada |
|---|---|---|
| Atomicidade em memória | Garantir que débito e crédito ocorram como operação única, sem estado parcial | Definir modelo de dados e fluxo transacional na fase de arquitetura |
| Conflitos em memória | Duas transferências simultâneas podem corromper saldos se não houver controle de concorrência | Avaliar uso de mutex ou fila de operações na fase de design |
| Idempotência com dados conflitantes | Comportamento quando a mesma `Idempotency-Key` chega com dados diferentes | Especificar a política de conflito (ex.: 409 Conflict) na fase de requisitos |

**Cronograma:** Prazo do curso não informado. O esforço estimado pelo backlog (8 proto-Units, contando a interface PU-08) é compatível com um projeto de curso de duração típica (4–8 semanas). Caso o prazo seja curto, os itens `Should-have` (histórico, seed, interface web) podem ser postergados sem comprometer o núcleo avaliável.

## Escopo

**Dentro do escopo:**
- Gestão de contas: criar, listar, consultar por ID e saldo
- Transferências: executar (com atomicidade e idempotência via `Idempotency-Key`), listar, buscar por ID, filtrar por conta
- Validações de negócio: valor positivo em centavos, saldo suficiente, contas distintas, chave idempotente
- Tratamento de erros padronizado com códigos HTTP e estrutura uniforme
- Documentação: OpenAPI/Swagger + README com exemplos curl
- Dados de exemplo pré-carregados (seed)
- Testes unitários dos cenários principais (cobertura completa opcional)
- Interface web simples de demonstração (PU-08), servida pelo mesmo servidor local da API, sem CORS; desenho visual adiado (incluída em 2026-12-04, depois da aprovação deste brief)

**Fora do escopo (versão atual):** autenticação, banco de dados persistente, reset administrativo, limites diários, categorização, conversão de moedas, integrações externas.

## Backlog de Proto-Units

| ID | Capacidade | Prioridade | Risco |
|---|---|---|---|
| PU-01 | Regras de negócio (atomicidade, idempotência, validações) | Must-have | Alto |
| PU-02 | Gestão de contas | Must-have | Baixo |
| PU-03 | Endpoint de execução de transferência | Must-have | Médio |
| PU-04 | Histórico de transferências | Should-have | Baixo |
| PU-05 | Tratamento de erros padronizado | Must-have | Baixo |
| PU-06 | Dados de exemplo (seed) | Should-have | Baixo |
| PU-07 | Documentação OpenAPI + README | Must-have | Baixo |
| PU-08 | Interface web simples de demonstração | Should-have | Baixo |

**Sequência sugerida (risco primeiro):** PU-01 → PU-02 → PU-05 → PU-03 → PU-06 → PU-04 → PU-07 → PU-08

## Plano de Equipe

Projeto de desenvolvedor solo. Sem composição de mob ou planejamento de equipe.

**Tecnologia sugerida:** Node.js com TypeScript (aceita pelo desenvolvedor).

## Critérios de Sucesso

- Todos os endpoints respondem corretamente para os cenários das regras de negócio
- Idempotência funcionando: reenvio da mesma `Idempotency-Key` retorna a resposta original sem duplicar
- Erros retornam código HTTP e mensagem adequados
- README e OpenAPI permitem entender e testar a API sem instrução adicional
- A interface web permite criar contas, consultar saldos e histórico e fazer transferências pelo navegador
- Código organizado e disponível em repositório público no GitHub

## Recomendação Go/No-Go

✅ **Go.** O escopo está bem definido, os riscos técnicos são conhecidos e gerenciáveis, e não há impedimentos para avançar para a fase de Inception. Os riscos de atomicidade, concorrência e conflito de idempotência devem ser detalhados durante a análise de requisitos e o design arquitetural.

## Sources

- [intent-statement](../intent-capture/intent-statement.md)
- [stakeholder-map](../intent-capture/stakeholder-map.md)
- [scope-document](../scope-definition/scope-document.md)
- [intent-backlog](../scope-definition/intent-backlog.md)
