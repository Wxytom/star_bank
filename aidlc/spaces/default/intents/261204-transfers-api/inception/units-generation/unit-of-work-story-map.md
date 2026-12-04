# Mapa de Histórias por Unit — API de Transferências Bancárias Simulada

## Sources

- [stories](../user-stories/stories.md): US1.1 a US8.2
- [unit-of-work](unit-of-work.md): U1 a U5

## Mapa

| Story | Unit ID | Directory | Reached through |
|---|---|---|---|
| US1.1 | U2 | u2-accounts | |
| US1.2 | U1; U2 | u1-transfer-core; u2-accounts | |
| US1.3 | U1 | u1-transfer-core | |
| US2.1 | U1; U2 | u1-transfer-core; u2-accounts | |
| US3.1 | U1 | u1-transfer-core | |
| US4.1 | U1 | u1-transfer-core | |
| US4.2 | U3 | u3-history | |
| US4.3 | U3 | u3-history | |
| US5.1 | U1 | u1-transfer-core | |
| US5.2 | U1 | u1-transfer-core | |
| US6.1 | U1; U2 | u1-transfer-core; u2-accounts | |
| US7.1 | U4 | u4-web-ui | |
| US7.2 | U4 | u4-web-ui | |
| US7.3 | U4 | u4-web-ui | |
| US7.4 | U4 | u4-web-ui | |
| US8.1 | U5 | u5-docs | interface |
| US8.2 | U5 | u5-docs | interface |

US8.1 e US8.2 são alcançadas por quem lê a documentação, que é desenvolvedor ou avaliador. O `README.md` e a especificação OpenAPI ainda não existem: são criados por U5.

## Critérios por Unit nas histórias divididas

Nas histórias que aparecem em mais de um Unit, cada critério fica com o Unit cujo código e cujas dependências o fazem passar. U1 não recebe critério que dependa de criar contas ou do histórico por conta.

| Story | U1 | U2 |
|---|---|---|
| US1.2 | AC1.2.1, AC1.2.3 | AC1.2.2 (precisa de contas criadas em momentos diferentes) |
| US2.1 | AC2.1.1 a AC2.1.8, AC2.1.10 a AC2.1.13, AC2.1.15 a AC2.1.17 | AC2.1.9 e AC2.1.14 (precisam de uma conta criada com saldo perto do limite; a regra de limite está no código de U1 e é verificada depois de U2) |
| US6.1 | AC6.1.1, AC6.1.2, AC6.1.4, AC6.1.5 | AC6.1.3 (precisa criar contas antes de reiniciar), AC6.1.6 (`createdAt` real de conta criada pela API) |

Nas demais histórias, todos os critérios ficam com o único Unit da linha.

## Histórias que cruzam Units

- **US5.1 (erros padronizados):** U1 constrói o formato de erro, a leitura de JSON, a validação de campos, o 404 e o 500. U2 e U3 usam esse mesmo tratamento para os próprios erros, sem reimplementá-lo.
- **US7.1 a US7.4 (interface):** U4 constrói os arquivos e os comportamentos das telas, servidos pela rota estática de U1 e ligados aos endpoints de U1, U2 e U3.
- **US8.1 e US8.2 (documentação):** U5 cria o README e a especificação OpenAPI sobre os endpoints de U1, U2 e U3.

## Ordem de implementação dentro de cada Unit

- **U1:** estrutura do projeto e scripts; servidor, formato de erro e rota estática com o 404; contas de exemplo, `GET /accounts` e `GET /accounts/{id}`; `POST /transfers` com a ordem de FR2.9, operação atômica e idempotência; `GET /transfers`; registro em console; verificação com os passos curl do skeleton e com o roteiro de envios simultâneos.
- **U2:** `POST /accounts` com as regras de criação; verificação dos critérios que precisam de contas criadas.
- **U3:** `GET /transfers/{id}`; `GET /accounts/{id}/transfers`.
- **U4:** cliente da API (chave e conversão de valores); tela de contas; tela de histórico; tela de transferência.
- **U5:** README com os exemplos de curl; especificação OpenAPI.

## Verificação de cobertura

- As 17 histórias têm pelo menos um Unit.
- Todos os cinco Units têm histórias: U1 (US1.2, US1.3, US2.1, US3.1, US4.1, US5.1, US5.2, US6.1), U2 (US1.1, US1.2, US2.1, US6.1), U3 (US4.2, US4.3), U4 (US7.1 a US7.4) e U5 (US8.1, US8.2).
- As histórias de U5, que é do tipo `spec`, dizem por onde são alcançadas na coluna Reached through.

## Assumptions & Open Questions

None.
