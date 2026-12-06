# Requisitos de Segurança — U3 `u3-history`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, NFR2, NFR5, FR1.7, FR4.2, FR4.3, FR5.1, FR5.5
- [rules](../functional-design/rules.md): BR1.1 a BR1.8 de U3
- [contract-summary](../../../inception/contract-design/contract-summary.md): C3, C5 e `u1-http-shared`
- Requisitos já aprovados no U1, que valem para o mesmo processo: `construction/u1-transfer-core/nfr-requirements/security-requirements.md` (escuta só em `127.0.0.1`, sem CORS, erros sem detalhes internos)

## Contexto

U3 acrescenta duas rotas de leitura, `GET /transfers/{id}` e `GET /accounts/{id}/transfers`, ao mesmo servidor de U1. Elas não recebem corpo, não abrem porta nova, não guardam nada e não mexem nas defesas de U1: herdam o endereço local, a ausência de CORS e o tratamento central de erros.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.3 | As duas rotas de U3 não exigem login, token nem cabeçalho de autenticação. | Consultar com curl sem cabeçalho de autenticação. |
| NFR5.7 | O id do caminho é validado com `parseIdParam` antes de qualquer leitura; um id que não é UUID recebe 400 `INVALID_ID` e nunca chega às buscas. | AC4.2.3 e AC4.3.4 com curl, incluindo um id longo e um id com caracteres especiais codificados na URL. |
| NFR5.8 | Toda resposta das duas rotas, inclusive de erro, usa `Content-Type: application/json` e o corpo `{ error, code }` em erro, pelo tratamento central de U1. | `curl -i` num sucesso e num erro de cada rota. |
| NFR4.8 | As consultas só leem: nenhuma rota de U3 muda saldos, transferências ou chaves de idempotência (BR1.7). | Revisão do código; conferir `GET /accounts` antes e depois de consultas. |
| NFR1.10 | U3 não chama nenhum serviço externo e não lê nenhuma variável de ambiente nova. | Revisão do código de U3. |

## Ameaças consideradas

| Ameaça | Tratamento |
|---|---|
| Id malformado ou muito longo no caminho | NFR5.7: `parseIdParam` recusa antes da busca |
| Mudança de dados por uma rota de leitura | NFR4.8: as rotas só usam leituras do contrato C5 |
| Exposição de detalhes internos num erro | NFR5.8: tratamento central de U1, sem stack trace |
| Consultas em sequência para enumerar transferências | Fora do escopo: dados fictícios, uso local e sem rate limiting nesta versão, como decidido nas práticas |

## Assumptions & Open Questions

None.
