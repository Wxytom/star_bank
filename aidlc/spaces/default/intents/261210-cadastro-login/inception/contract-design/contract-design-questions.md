# Perguntas do Contract Design

Nenhuma pergunta foi feita. A pessoa pediu apenas as perguntas indispensáveis e que as demais escolhas ficassem registradas como suposições para revisão.

Os requisitos aprovados (`requirements.md`) já fixam as regras que o contrato formaliza:
- só rotas da sessão;
- nenhuma rota por UUID de conta;
- sessão única por conta;
- destino indisponível com resposta genérica;
- mesma resposta 401 nos três casos de falha do login;
- `Content-Type: application/json` nos endpoints com corpo.

A pessoa também pediu que esta etapa fechasse o ponto R-09 da revisão de requisitos, com estas palavras: "a verificação de Content-Type nas rotas protegidas deve usar uma sessão válida, e essa etapa define a ordem entre checar a sessão e ler o corpo." A decisão está em `contract-summary.md`, seção "Ordem das verificações" (D1).

As escolhas de caminhos, nomes de campos, códigos de erro e nome do cookie estão em `contract-summary.md`, seção "Decisões", de D1 a D8, para revisão na aprovação.

## Revisão 1: decisões da pessoa sobre os pontos da revisão

Palavras da pessoa na aprovação:

- "**R-01:** uma requisição que valida a sessão renova os 15 minutos de inatividade mesmo que depois termine em erro de negócio. Inclua verificações de sucesso e erro."
- "**R-02:** login e todas as respostas de rotas autenticadas enviam `Cache-Control: no-store`."
- "**R-03:** defina a lista de campos dos logs de recusa. Registre apenas `code` e `amountCents`; nunca grave cookies, identificadores de sessão, senhas, hashes, `Idempotency-Key` ou números completos de conta."
- "**R-04:** complete a tabela de rastreabilidade, indicando quais itens ficam para NFR Design, Geração de Código e Build and Test, sem contrato próprio."
- "**R-05:** ao entrar com sucesso em outra conta, invalide também a sessão válida enviada no cookie e a sessão anterior da conta de destino antes de criar a nova."

Onde cada decisão entrou em `contract-summary.md`:

| Decisão | Onde entrou |
|---|---|
| R-01 | D2, "Uso que renova", com as verificações |
| R-02 | D2, "Sem cache", e o header `NoStore` no OpenAPI |
| R-03 | D5, "Log de recusa", com a verificação |
| R-04 | Rastreabilidade, tabela dos itens sem contrato próprio |
| R-05 | D2, "Cada login com sucesso", com as verificações |
