# Intent Backlog — API de Transferências Bancárias Simulada

## Proto-Units (capacidades independentes a implementar)

| ID | Capacidade | Prioridade (MoSCoW) | Depende de | Risco |
|---|---|---|---|---|
| PU-01 | Regras de negócio de transferência (atomicidade, idempotência, validações) | Must-have | — | Alto — erro aqui compromete o exercício inteiro |
| PU-02 | Gestão de contas (criar, listar, consultar por ID, consultar saldo) | Must-have | — | Baixo — CRUD simples |
| PU-03 | Endpoint de execução de transferência (POST /transfers) | Must-have | PU-01, PU-02 | Médio — integra regras com persistência em memória |
| PU-04 | Histórico de transferências (listar todas, buscar por ID, filtrar por conta) | Should-have | PU-03 | Baixo — leitura simples |
| PU-05 | Tratamento de erros padronizado e casos extremos documentados | Must-have | PU-01 | Baixo — estrutural |
| PU-06 | Dados de exemplo pré-carregados (seed) | Should-have | PU-02 | Baixo — setup inicial |
| PU-07 | Documentação OpenAPI/Swagger e README | Must-have | PU-03, PU-04 | Baixo — gerado a partir dos endpoints |
| PU-08 | Interface web simples de demonstração (criar contas, ver saldos e histórico, transferir), servida pelo mesmo servidor da API, sem CORS | Should-have | PU-02, PU-03, PU-04 | Baixo — consome os endpoints existentes; desenho visual adiado |

## Ordering Rationale

Sequência sugerida pela estratégia **risco primeiro**:

1. **PU-01** — As regras de negócio são o coração do exercício; qualquer ambiguidade aqui deve ser resolvida antes de qualquer código de API ser escrito.
2. **PU-02** — Gestão de contas é pré-requisito para transferências; baixo risco e bem definido.
3. **PU-05** — Tratamento de erros deve ser desenhado junto com as regras, não como camada adicional.
4. **PU-03** — Endpoint de transferência integra tudo que veio antes; testável de ponta a ponta.
5. **PU-06** — Seed de dados facilita testes manuais e a avaliação do professor.
6. **PU-04** — Histórico é funcionalidade de leitura, sem risco técnico; pode vir depois da transferência funcionar.
7. **PU-07** — Documentação é gerada a partir dos endpoints finalizados.
8. **PU-08** — A interface web vem depois dos endpoints que ela usa; o desenho visual fica para uma etapa posterior.

## Mudança de escopo

PU-08 foi incluído em 2026-12-04 a pedido da pessoa, durante Practices Discovery, depois da aprovação deste backlog. Interface e API rodam no mesmo servidor local, sem CORS.

## Value Stream

```
[Estudante cria contas] --> [Executa transferências] --> [Consulta histórico]
         |                           |
    PU-02, PU-06              PU-01, PU-03, PU-05
                                     |
                               [Professor avalia]
                                     |
                               PU-04, PU-07
```

<!-- Text fallback: o estudante cria contas (PU-02, PU-06), executa transferências que passam pelas regras de negócio (PU-01, PU-03, PU-05), consulta o histórico (PU-04), e o professor avalia pela documentação (PU-07). Todas essas ações também podem ser feitas pela interface web de demonstração (PU-08). -->

A interface web (PU-08) oferece pelo navegador as mesmas ações de criar contas, transferir e consultar o histórico.

## Out of Scope (backlog futuro)

| Item | Notas |
|---|---|
| Endpoint de reset administrativo | Útil para testes automatizados; pode ser adicionado depois |
| Limites diários de transferência | Regra de negócio adicional; não exigida pelo exercício |
| Categorização de transferências | Funcionalidade opcional; fora desta versão |
