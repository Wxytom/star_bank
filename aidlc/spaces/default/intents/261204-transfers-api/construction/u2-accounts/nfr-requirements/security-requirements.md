# Requisitos de Segurança — U2 `u2-accounts`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, NFR2, NFR5, FR1.2, FR1.3, FR5.2, FR5.3, FR5.5
- [rules](../functional-design/rules.md): BR1.1 a BR1.7 de U2
- [contract-summary](../../../inception/contract-design/contract-summary.md): C2 e `u1-http-shared`
- Requisitos já aprovados no U1, que valem para o mesmo processo: `construction/u1-transfer-core/nfr-requirements/security-requirements.md` (escuta só em `127.0.0.1`, sem CORS, limite de 100 kB, erros sem detalhes internos)

## Contexto

U2 acrescenta uma única rota, `POST /accounts`, ao mesmo servidor de U1. Ele não abre porta nova, não guarda nada fora da memória e não mexe nas defesas de U1: herda o endereço local, o limite de 100 kB, a ausência de CORS e o tratamento central de erros.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.2 | `POST /accounts` não exige login, token nem cabeçalho de autenticação. | Criar uma conta com curl sem cabeçalho de autenticação. |
| NFR5.4 | `POST /accounts` usa o leitor compartilhado `jsonBody()`: só aceita `Content-Type: application/json`, no máximo 100 kB, e corpo vazio, JSON inválido ou corpo grande demais recebem 400 `INVALID_JSON`. | curl sem `Content-Type`, com corpo vazio e com corpo de 200 kB. |
| NFR5.5 | Toda entrada de `POST /accounts` é validada antes de criar a conta: campos exatos e tipos (`validateFields`), nome e saldo inicial (BR1.2 a BR1.4). Campos a mais são recusados com `VALIDATION_ERROR`. | Critérios AC1.1.3 a AC1.1.7 com curl. |
| NFR5.6 | Toda resposta de `POST /accounts`, inclusive de erro, usa `Content-Type: application/json` e o corpo `{ error, code }` em erro, pelo tratamento central de U1. | `curl -i` num sucesso e num erro. |
| NFR1.6 | U2 não chama nenhum serviço externo e não lê nenhuma variável de ambiente nova. | Revisão do código de U2. |

## Ameaças consideradas

| Ameaça | Tratamento |
|---|---|
| Nome muito longo para ocupar memória | NFR5.5: no máximo 100 caracteres; NFR5.4: corpo até 100 kB |
| Campos extras ou de tipo errado | NFR5.5: validação na fronteira |
| Muitas contas criadas em sequência | Fora do escopo: sem rate limiting nesta versão, como decidido nas práticas |

## Assumptions & Open Questions

None.
