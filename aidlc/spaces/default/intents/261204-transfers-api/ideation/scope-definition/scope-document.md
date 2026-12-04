# Scope Document — API de Transferências Bancárias Simulada

## Sources

- [desc] Quero desenvolver do zero uma API REST para transferências entre contas fictícias. Objetivo: permitir transferências entre contas na mesma moeda (BRL). Regras que já defini: o valor deve ser positivo e representado em centavos inteiros; a transferência deve ser recusada se não houver saldo suficiente ou se a conta de origem e a de destino forem iguais; débito e crédito devem acontecer juntos, como uma única operação; reenvios do mesmo pedido não devem duplicar a transferência; deve haver um histórico das transferências.
- Ver [intent-statement](../intent-capture/intent-statement.md) para o contexto completo.

## Objective

Desenvolver uma API REST local que simule transferências bancárias entre contas fictícias em BRL, demonstrando domínio das regras de negócio financeiras fundamentais (atomicidade, idempotência, validação de saldo) como exercício prático acadêmico. Uma interface web simples de demonstração, servida pelo mesmo servidor local da API, permite usar as mesmas funções pelo navegador.

## In Scope

### Gestão de Contas
- Criar conta com identificador único e saldo inicial
- Listar todas as contas
- Consultar conta por ID (incluindo saldo atual)

### Transferências
- Executar transferência entre duas contas (débito e crédito atômicos)
- Idempotência via cabeçalho `Idempotency-Key` enviado pelo cliente
- Listar todas as transferências
- Buscar transferência por ID
- Consultar histórico de transferências por conta (filtrar por origem ou destino)

### Validações de Negócio
- Recusar transferência com valor zero ou negativo
- Recusar transferência com saldo insuficiente na conta de origem
- Recusar transferência entre a mesma conta de origem e destino
- Rejeitar reenvios duplicados (mesma `Idempotency-Key` → retornar resposta idempotente sem duplicar)

### Tratamento de Erros
- Códigos HTTP apropriados (400, 404, 409, 422, 500)
- Estrutura de resposta de erro padronizada (`{ error: string, code: string }`)
- Casos extremos documentados: concorrência (duas transferências simultâneas), overflow de saldo, caracteres especiais em IDs de conta

### Documentação
- README com instruções de execução, exemplos de chamadas curl e lista de endpoints
- Especificação OpenAPI/Swagger dos endpoints

### Dados Iniciais
- Contas de exemplo com saldos pré-carregados ao iniciar a aplicação (seed)

### Testes
- Exemplos de testes unitários cobrindo cenários principais; cobertura completa é opcional

### Interface web de demonstração (PU-08)
- Páginas simples servidas pelo mesmo servidor local da API, no mesmo endereço; por isso o CORS não é habilitado
- Criar contas fictícias, consultar saldos e histórico e fazer transferências
- Tudo simulado, sem login e sem integração bancária real
- O desenho visual fica para uma etapa posterior

## Mudança de escopo

| Data | Mudança | Origem |
|---|---|---|
| 2026-12-04 | Inclusão da interface web simples de demonstração (PU-08). Interface e API no mesmo servidor local, sem CORS. Desenho visual adiado. | Pedido da pessoa durante Practices Discovery, depois da aprovação deste escopo; confirmado na revisão dos requisitos |

## Out of Scope (versão atual)

| Item | Justificativa |
|---|---|
| Autenticação e autorização | Fora do escopo do exercício; API aberta para fins didáticos |
| Persistência em banco de dados | Armazenamento em memória; estado é resetado ao reiniciar |
| Endpoint administrativo de reset | Desejável no futuro; não obrigatório para conclusão do exercício |
| Limites diários de transferência | Fora do escopo desta versão |
| Categorização de transferências | Fora do escopo desta versão |
| Conversão de moedas | Apenas BRL |
| Integração com sistemas externos | Projeto autocontido, sem dependências externas |

## Prioritization

Ordem de implementação guiada por **risco primeiro**: as regras de negócio mais complexas (atomicidade, idempotência) têm prioridade sobre endpoints de leitura ou documentação, pois erros nesses conceitos comprometem a correção do exercício inteiro.

| Prioridade | Capacidade | Critério |
|---|---|---|
| Must-have | Executar transferência com atomicidade e idempotência | Regra central do exercício |
| Must-have | Validações de negócio (saldo, contas iguais, valor) | Requisito funcional definido pelo professor |
| Must-have | Gestão de contas (criar, listar, consultar) | Pré-requisito para transferências |
| Must-have | Tratamento de erros padronizado com códigos HTTP | Critério de avaliação (organização da API) |
| Must-have | Documentação OpenAPI + README | Critério de entrega do professor |
| Should-have | Histórico de transferências (listar, buscar, filtrar por conta) | Requisito funcional definido anteriormente |
| Should-have | Dados de exemplo pré-carregados | Facilita avaliação e demonstração |
| Should-have | Interface web simples de demonstração (PU-08) | Incluída pela pessoa para a demonstração local |
| Could-have | Testes automatizados | Desejável; cobertura completa opcional |
| Won't-have | Reset administrativo, limites diários, categorias | Fora desta versão |

## Success Criteria

- Todos os endpoints respondem corretamente para os cenários das regras de negócio
- Idempotência funcionando: reenvio da mesma `Idempotency-Key` retorna a resposta original sem duplicar a transferência
- Erros retornam código HTTP e mensagem adequados
- README e OpenAPI permitem entender e testar a API sem instrução adicional
- A interface web permite criar contas, consultar saldos e histórico e fazer transferências pelo navegador
- Código organizado e disponível em repositório público no GitHub

## Assumptions & Open Questions

(Nenhuma no momento.)
