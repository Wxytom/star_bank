# Requisitos de Segurança — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, NFR2, NFR5, NFR8, FR5.3, FR5.5, FR7.1
- [rules](../functional-design/rules.md): BR2.1 a BR2.3, BR4.3, BR4.4
- [contract-summary](../../../inception/contract-design/contract-summary.md): pedidos estritos e formato `{ error, code }`
- Regras do projeto em `memory/project.md`: sem banco real, sem login, CORS nunca com `*`
- Respostas Q2 e Q4 em `nfr-requirements-questions.md` [Q2] [Q4]

## Contexto

O U1 é uma simulação acadêmica local: dados fictícios, sem dinheiro real, sem credenciais e sem login. Os requisitos abaixo protegem a máquina de quem roda o projeto e evitam vazar detalhes internos nas respostas. Não há rate limiting, `helmet` nem threat modelling nesta versão, como decidido nas práticas.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR1.1 | A aplicação não chama nenhum serviço externo, banco real ou API de terceiros. | Iniciar e usar todos os endpoints com a rede externa desligada (AC6.1.4). |
| NFR1.2 | O servidor escuta só no endereço local da máquina (`127.0.0.1`), na porta 3000 ou na porta da variável `PORT`. [Q2] | Tentar acessar a porta a partir de outra máquina da rede e conferir que não responde. |
| NFR1.3 | Nenhuma credencial, chave ou segredo aparece no código; `.env` é opcional e nunca guarda credenciais. | Revisão do código e do repositório. |
| NFR2.1 | Nenhum endpoint exige login, token ou cabeçalho de autenticação. | Chamar todos os endpoints sem cabeçalho de autenticação. |
| NFR5.1 | Toda resposta de `/accounts` e `/transfers`, inclusive de erro, usa `Content-Type: application/json`, para que o navegador nunca interprete uma resposta da API como página. | `curl -i` num sucesso e num erro (AC5.1.2). |
| NFR5.2 | O corpo de um pedido tem no máximo 100 kB; um corpo maior recebe 400 `INVALID_JSON`, sem ler o resto. [Q4] | Enviar um corpo de 200 kB com curl e conferir 400 `INVALID_JSON`. |
| NFR5.3 | Toda entrada é validada no servidor antes de chegar às regras de negócio: JSON e `Content-Type`, campos exatos e tipos, `Idempotency-Key`, formato dos UUIDs (BR2.1 a BR2.5). Campos desconhecidos são recusados. | Critérios AC2.1.2, AC2.1.7, AC3.1.1, AC3.1.2, AC5.1.3 e AC5.1.4 com curl. |
| NFR8.2 | Uma resposta de erro nunca traz stack trace, caminho de arquivo ou mensagem interna; a causa de um 500 vai só para `console.error` (BR4.3). | Revisão do tratamento central de erros (AC5.1.6). |
| NFR8.3 | O registro no console usa só dados fictícios e nunca grava o corpo bruto do pedido. | Revisão do código de registro. |
| NFR1.4 | Nenhuma resposta envia cabeçalhos CORS, porque a interface usa o mesmo endereço (BR4.4); CORS com `*` é proibido. | `curl -i` em qualquer endpoint e conferir que não há `Access-Control-Allow-Origin`. |

## Ameaças consideradas

| Ameaça | Tratamento |
|---|---|
| Acesso por outra máquina da rede | NFR1.2: só `127.0.0.1` |
| Corpo enorme para travar o processo | NFR5.2: limite de 100 kB |
| Dados mal formados chegando às regras | NFR5.3: validação na fronteira |
| Vazamento de detalhes internos em erro | NFR8.2 |

## Assumptions & Open Questions

- [assumption] Escutar só em `127.0.0.1` decorre de NFR1 ("roda só na máquina local"); não foi perguntado à parte.
