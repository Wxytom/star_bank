# User Stories — API de Transferências Bancárias Simulada

## Sources

- [requirements](../requirements-analysis/requirements.md): FR1 a FR8 e NFR1 a NFR9
- [team-practices](../practices-discovery/team-practices.md): validação manual principal (curl, Postman ou interface), testes opcionais sem CI, formato de erro `{ error, code }`
- [personas](personas.md): P1 (Dev) e P2 (Prof)
- Respostas Q1 a Q4 em `user-stories-questions.md`: duas personas, uma história por objetivo, agrupamento por área, histórias próprias para a interface [Q1] [Q2] [Q3] [Q4]
- Correções pedidas pela pessoa na revisão das histórias: US6.1 como Must Have e dependência de US1.2 e US2.1; formas de verificação dos desempates, dos envios simultâneos e do reenvio após falha; critérios separados; grupo US3; notas INVEST; critérios de limite seguro e de CORS na interface
- Segunda rodada de correções da pessoa: separação de AC2.1.1, AC2.1.5 e AC2.1.9 (novos AC2.1.10 a AC2.1.14, sem renumerar os existentes); data de criação fixa e igual para as contas de exemplo (AC6.1.5), pedida pela pessoa para tornar determinística a verificação de AC1.2.3
- Terceira rodada de correções da pessoa: separação de AC1.1.3, AC1.1.4, AC2.1.2, AC2.1.3, AC2.1.4, AC3.1.3 e AC3.1.5 (novos AC1.1.8, AC1.1.9, AC2.1.15 a AC2.1.17, AC3.1.7 e AC3.1.8, sem renumerar os existentes); o `createdAt` fixo em UTC das contas de exemplo passou a constar em FR6.3 (AC6.1.5), e as contas criadas pela API usam a data real (AC6.1.6)

## Plano

- **Personas:** 2 (P1 Dev, P2 Prof).
- **Histórias:** 17, agrupadas por área na ordem dos requisitos.
- **Formato:** "Como [persona], quero [ação], para [benefício]", com critérios de aceitação Given/When/Then. Nas histórias da API (US1 a US6), a resposta de erro e a ausência de efeitos colaterais (saldo inalterado, nenhuma conta ou transferência nova) ficam em critérios separados; os critérios separados receberam IDs novos e os existentes foram mantidos. Nas histórias da interface (US7), alguns critérios ainda juntam a mensagem mostrada com "a API não é chamada" ou "os campos continuam preenchidos" (AC7.1.2, AC7.1.3, AC7.1.5, AC7.4.7 e AC7.4.8).
- **Prioridade:** MoSCoW, seguindo o escopo aprovado; o limite do MVP é decidido em Delivery Planning.
- **Como verificar:** a verificação principal é manual (curl, Postman ou a interface). Onde um critério exige um passo especial, a linha **Como verificar** diz qual. Testes automatizados são opcionais e não há CI.

---

## US1 — Contas

### US1.1 Criar uma conta fictícia

Como Dev, quero criar uma conta com nome do titular e saldo inicial, para ter contas com que testar transferências.

- **Prioridade:** Must Have
- **Requisitos:** FR1.1, FR1.2, FR1.3, FR1.6, NFR2
- **Depende de:** nenhuma

**Critérios de aceitação**
- **AC1.1.1** Given nenhum login, When envio `POST /accounts` com nome `Ana` e saldo `10000`, Then recebo 201 com a conta, um UUID novo, saldo `10000` e a data de criação.
- **AC1.1.2** Given uma conta com nome `Ana` já existe, When crio outra com o mesmo nome, Then recebo 201 e uma conta com outro identificador.
- **AC1.1.3** Given um nome vazio ou só com espaços, When crio a conta, Then recebo 400 `VALIDATION_ERROR`.
- **AC1.1.8** Given a recusa de AC1.1.3, When listo as contas, Then nenhuma conta nova aparece.
- **AC1.1.4** Given um nome com mais de 100 caracteres, When crio a conta, Then recebo 400 `VALIDATION_ERROR`.
- **AC1.1.9** Given a recusa de AC1.1.4, When listo as contas, Then nenhuma conta nova aparece.
- **AC1.1.5** Given um saldo inicial `"100"` (texto), When crio a conta, Then recebo 400 `VALIDATION_ERROR`.
- **AC1.1.6** Given um saldo inicial `10.5`, `-1` ou acima de `Number.MAX_SAFE_INTEGER`, When crio a conta, Then recebo 400 `INVALID_AMOUNT`.
- **AC1.1.7** Given um saldo inicial `0`, When crio a conta, Then recebo 201 e a conta tem saldo `0`.

**INVEST:** independente (não precisa de outra história); negociável nos limites do nome; valiosa por dar contas para testar; estimável e pequena (um endpoint); testável por curl.

### US1.2 Listar as contas

Como Dev, quero listar todas as contas com seus saldos, para escolher origem e destino das transferências.

- **Prioridade:** Must Have
- **Requisitos:** FR1.4
- **Depende de:** US6.1 (contas de exemplo)

**Critérios de aceitação**
- **AC1.2.1** Given as contas de exemplo, When envio `GET /accounts`, Then recebo 200 com todas as contas e seus saldos, sem paginação.
- **AC1.2.2** Given contas criadas em momentos diferentes, When listo, Then elas aparecem da mais antiga para a mais recente.
- **AC1.2.3** Given duas contas com a mesma data de criação, When listo, Then a de menor identificador aparece primeiro.

**Como verificar AC1.2.3 (determinístico, com curl):** as contas de exemplo têm UUIDs fixos e a mesma data de criação fixa (AC6.1.5), então o empate existe sempre que a aplicação inicia.
1. Iniciar ou reiniciar a aplicação, sem criar contas.
2. Rodar `curl -s http://localhost:<porta>/accounts`.
3. Conferir que todas as contas de exemplo trazem a mesma data de criação.
4. Conferir que elas aparecem em ordem crescente de UUID, comparando os UUIDs retornados nessa mesma resposta de `GET /accounts`, sem depender do README.

Um teste unitário é opcional.

**INVEST:** depende só dos dados de exemplo; negociável na ordem; valiosa para escolher contas; pequena; testável por curl.

### US1.3 Consultar uma conta

Como Dev, quero consultar uma conta pelo identificador, para ver o saldo atual depois de uma transferência.

- **Prioridade:** Must Have
- **Requisitos:** FR1.5, FR1.7
- **Depende de:** nenhuma

**Critérios de aceitação**
- **AC1.3.1** Given uma conta existente, When envio `GET /accounts/{id}`, Then recebo 200 com a conta e o saldo atual.
- **AC1.3.2** Given um UUID bem formado que não existe, When consulto, Then recebo 404 `ACCOUNT_NOT_FOUND`.
- **AC1.3.3** Given um identificador mal formado (por exemplo `abc` ou com caracteres especiais), When consulto, Then recebo 400 `INVALID_ID`.

**INVEST:** independente; negociável no corpo da resposta; valiosa para conferir saldos; pequena; testável por curl.

---

## US2 — Transferências

### US2.1 Transferir entre duas contas

Como Dev, quero transferir um valor em centavos de uma conta para outra, para que o débito e o crédito aconteçam juntos e as regras de saldo sejam respeitadas.

- **Prioridade:** Must Have
- **Requisitos:** FR2.1, FR2.2, FR2.3, FR2.4, FR2.5, FR2.6, FR2.7, FR2.8, FR2.9, FR1.7, NFR3
- **Depende de:** US6.1 (contas de exemplo)

**Critérios de aceitação**
- **AC2.1.1** Given a origem com saldo `10000` e o destino com saldo `0`, When envio `POST /transfers` com valor `2500` e uma `Idempotency-Key` nova, Then recebo 201 com a transferência registrada.
- **AC2.1.10** Given a transferência de AC2.1.1 concluída, When consulto as duas contas, Then a origem tem saldo `7500` e o destino tem saldo `2500`.
- **AC2.1.11** Given a transferência de AC2.1.1 concluída, When consulto o histórico, Then ela aparece uma vez.
- **AC2.1.2** Given um valor `"100"` (texto), When transfiro, Then recebo 400 `VALIDATION_ERROR`.
- **AC2.1.15** Given a recusa de AC2.1.2, When consulto as contas envolvidas, Then os saldos são os mesmos de antes do pedido.
- **AC2.1.3** Given um valor `10.5`, `-3`, `0` ou acima de `Number.MAX_SAFE_INTEGER`, When transfiro, Then recebo 400 `INVALID_AMOUNT`.
- **AC2.1.16** Given a recusa de AC2.1.3, When consulto as contas envolvidas, Then os saldos são os mesmos de antes do pedido.
- **AC2.1.4** Given origem igual ao destino, When transfiro, Then recebo 422 `SAME_ACCOUNT`.
- **AC2.1.17** Given a recusa de AC2.1.4, When consulto a conta, Then o saldo é o mesmo de antes do pedido.
- **AC2.1.5** Given a origem com saldo menor que o valor, When transfiro, Then recebo 422 `INSUFFICIENT_BALANCE`.
- **AC2.1.12** Given a recusa de AC2.1.5, When consulto as duas contas, Then os saldos são os mesmos de antes do pedido.
- **AC2.1.13** Given a recusa de AC2.1.5, When consulto o histórico, Then nenhuma transferência nova aparece.
- **AC2.1.6** Given uma conta de origem ou destino que não existe (UUID bem formado), When transfiro, Then recebo 404 `ACCOUNT_NOT_FOUND`.
- **AC2.1.7** Given um identificador de conta mal formado no corpo, When transfiro, Then recebo 400 `INVALID_ID`.
- **AC2.1.8** Given um pedido com origem igual ao destino e saldo insuficiente, When transfiro, Then recebo o erro da primeira verificação na ordem de FR2.9, que é `SAME_ACCOUNT`.
- **AC2.1.9** Given um crédito que deixaria o saldo do destino acima de `Number.MAX_SAFE_INTEGER`, When transfiro, Then recebo 422 `BALANCE_LIMIT_EXCEEDED`.
- **AC2.1.14** Given a recusa de AC2.1.9, When consulto as duas contas, Then os saldos são os mesmos de antes do pedido.

**Como verificar AC2.1.9:** criar uma conta com saldo inicial perto de `Number.MAX_SAFE_INTEGER` (US1.1) e transferir para ela a partir de uma conta de exemplo.

**INVEST:** depende só dos dados de exemplo; negociável nas mensagens; valiosa por ser a regra central; é a maior história, mas estimável porque os erros seguem a ordem fixa de FR2.9; testável por curl.

---

## US3 — Idempotência

### US3.1 Reenviar uma transferência sem duplicar

Como Dev, quero reenviar o mesmo pedido de transferência com a mesma `Idempotency-Key`, para que uma repetição não crie uma segunda transferência.

- **Prioridade:** Must Have
- **Requisitos:** FR3.1, FR3.2, FR3.3, FR3.4, FR3.5
- **Depende de:** US2.1

**Critérios de aceitação**
- **AC3.1.1** Given um pedido sem o cabeçalho `Idempotency-Key`, When transfiro, Then recebo 400 `IDEMPOTENCY_KEY_REQUIRED`.
- **AC3.1.2** Given uma `Idempotency-Key` vazia ou com mais de 255 caracteres, When transfiro, Then recebo 400 `VALIDATION_ERROR`.
- **AC3.1.3** Given uma transferência concluída com a chave `K1`, When reenvio o mesmo pedido com `K1`, Then recebo 201 com o mesmo corpo da original.
- **AC3.1.7** Given o reenvio de AC3.1.3, When consulto as duas contas, Then os saldos são os mesmos de depois da transferência original.
- **AC3.1.4** Given uma transferência concluída com `K1` e um saldo da origem que mudou depois dela, When reenvio o mesmo pedido com `K1`, Then recebo a resposta original, sem nova verificação de saldo.
- **AC3.1.5** Given uma transferência concluída com `K1`, When envio `K1` com outro valor ou outras contas, Then recebo 409 `IDEMPOTENCY_KEY_CONFLICT`.
- **AC3.1.8** Given o conflito de AC3.1.5, When consulto o histórico, Then nenhuma transferência nova aparece.
- **AC3.1.6** Given um pedido com a chave `K2` recusado por saldo insuficiente, When envio de novo com `K2` depois de corrigir o pedido, Then a chave é aceita como nova.

**INVEST:** depende de US2.1 por natureza (só existe reenvio de uma transferência); negociável no formato da chave; valiosa por evitar duplicidade; pequena; testável por curl repetindo o mesmo comando.

---

## US4 — Histórico

### US4.1 Ver todas as transferências

Como Dev, quero listar todas as transferências concluídas, para conferir o histórico completo.

- **Prioridade:** Should Have
- **Requisitos:** FR4.1, FR4.4
- **Depende de:** US2.1

**Critérios de aceitação**
- **AC4.1.1** Given transferências concluídas, When envio `GET /transfers`, Then recebo 200 com todas, da mais recente para a mais antiga, sem paginação.
- **AC4.1.2** Given duas transferências com a mesma data de criação, When listo, Then a inserida por último aparece primeiro.
- **AC4.1.3** Given uma tentativa recusada, When listo, Then ela não aparece.

**Como verificar AC4.1.2:** enviar duas transferências em sequência rápida pelo roteiro de envios simultâneos (US5.2) e, quando duas saírem com a mesma data, conferir que a de inserção posterior vem primeiro. Se as datas nunca coincidirem localmente, o critério fica verificado por revisão do código de ordenação; um teste unitário com relógio fixo é opcional.

**INVEST:** depende de US2.1 para ter dados; negociável nos campos; valiosa para auditoria; pequena; testável por curl.

### US4.2 Ver uma transferência

Como Dev, quero buscar uma transferência pelo identificador, para conferir seus dados.

- **Prioridade:** Should Have
- **Requisitos:** FR4.2, FR1.7
- **Depende de:** US2.1

**Critérios de aceitação**
- **AC4.2.1** Given uma transferência existente, When envio `GET /transfers/{id}`, Then recebo 200 com contas, valor e data.
- **AC4.2.2** Given um UUID bem formado que não existe, When busco, Then recebo 404 `TRANSFER_NOT_FOUND`.
- **AC4.2.3** Given um identificador mal formado, When busco, Then recebo 400 `INVALID_ID`.

**INVEST:** depende de US2.1 para ter dados; negociável nos campos; valiosa para conferir um caso; pequena; testável por curl.

### US4.3 Ver o histórico de uma conta

Como Dev, quero ver as transferências de uma conta, como origem ou destino, para entender como o saldo chegou ao valor atual.

- **Prioridade:** Should Have
- **Requisitos:** FR4.3, FR4.4
- **Depende de:** US2.1

**Critérios de aceitação**
- **AC4.3.1** Given transferências em que a conta foi origem e outras em que foi destino, When envio `GET /accounts/{id}/transfers`, Then recebo 200 com as duas, da mais recente para a mais antiga.
- **AC4.3.2** Given uma conta sem transferências, When consulto, Then recebo 200 com lista vazia.
- **AC4.3.3** Given um UUID bem formado de conta que não existe, When consulto, Then recebo 404 `ACCOUNT_NOT_FOUND`.
- **AC4.3.4** Given um identificador de conta mal formado, When consulto, Then recebo 400 `INVALID_ID`.

**INVEST:** depende de US2.1 para ter dados; negociável nos campos; valiosa para explicar o saldo; pequena; testável por curl.

---

## US5 — Erros e consistência

### US5.1 Receber erros padronizados

Como Prof, quero que todo erro venha no mesmo formato, com código HTTP e código de erro, para avaliar cada regra sem ler o código-fonte.

- **Prioridade:** Must Have
- **Requisitos:** FR5.1, FR5.2, FR5.3, FR5.4, FR5.5, NFR5
- **Depende de:** nenhuma

**Critérios de aceitação**
- **AC5.1.1** Given qualquer erro da API, When recebo a resposta, Then o corpo é JSON `{ error, code }`, com `error` em português e `code` em UPPER_SNAKE_CASE.
- **AC5.1.2** Given qualquer resposta da API, When a recebo, Then o `Content-Type` é `application/json`.
- **AC5.1.3** Given um corpo que não é JSON válido, When envio o pedido, Then recebo 400 `INVALID_JSON`.
- **AC5.1.4** Given um campo desconhecido ou ausente, When envio o pedido, Then recebo 400 `VALIDATION_ERROR` com o nome do campo na mensagem.
- **AC5.1.5** Given uma rota inexistente, When chamo, Then recebo 404 `NOT_FOUND`.
- **AC5.1.6** Given um erro inesperado no servidor, When chamo, Then recebo 500 `INTERNAL_ERROR` sem stack trace nem caminho de arquivo.

**Como verificar AC5.1.6:** por revisão do tratamento central de erros, porque um erro inesperado não é provocado pela API pública; um teste unitário que force um erro é opcional.

**INVEST:** independente; negociável nas mensagens; valiosa para a avaliação; pequena; testável por curl.

### US5.2 Confirmar que os saldos não se perdem com envios simultâneos

Como Prof, quero enviar muitas transferências ao mesmo tempo e conferir os saldos, para verificar que a atomicidade funciona.

- **Prioridade:** Must Have
- **Requisitos:** NFR4, FR2.7
- **Depende de:** US2.1

**Roteiro local (sem CI):** um script local, rodado à mão contra a API iniciada na máquina, (1) lê as contas e soma os saldos com `BigInt`; (2) dispara 100 pedidos `POST /transfers` ao mesmo tempo entre contas de exemplo, cada um com uma `Idempotency-Key` diferente; (3) espera todas as respostas e conta quantas foram 201; (4) lê as contas e o histórico de novo. O script é um apoio de verificação manual, não um teste obrigatório.

**Critérios de aceitação**
- **AC5.2.1** Given a soma de todos os saldos calculada com `BigInt` antes do roteiro, When os 100 envios terminam, Then a soma calculada com `BigInt` depois é igual à de antes.
- **AC5.2.2** Given os 100 envios simultâneos, When terminam, Then nenhum saldo fica negativo.
- **AC5.2.3** Given os 100 envios simultâneos, When terminam, Then o número de transferências novas no histórico é igual ao número de respostas 201.

**INVEST:** depende de US2.1; negociável no número de envios; valiosa por provar a atomicidade; pequena; testável pelo roteiro local.

---

## US6 — Dados iniciais

### US6.1 Começar com contas de exemplo

Como Prof, quero que a aplicação já inicie com contas de exemplo de identificadores fixos, para testar com os comandos do README sem criar contas antes.

- **Prioridade:** Must Have
- **Requisitos:** FR6.1, FR6.2, FR6.3, NFR1
- **Depende de:** nenhuma

**Critérios de aceitação**
- **AC6.1.1** Given a aplicação acabou de iniciar, When listo as contas, Then vejo as contas de exemplo com nomes e saldos fictícios.
- **AC6.1.2** Given a aplicação foi reiniciada, When listo as contas, Then as contas de exemplo têm os mesmos UUIDs de antes.
- **AC6.1.3** Given criei contas e transferências antes de reiniciar, When reinicio, Then esses dados sumiram e só restam as contas de exemplo com os saldos iniciais.
- **AC6.1.4** Given a rede externa desligada, When inicio e uso a aplicação, Then tudo funciona.
- **AC6.1.5** Given a aplicação acabou de iniciar, When listo as contas, Then todas as contas de exemplo têm o mesmo `createdAt` fixo em UTC, igual a cada reinício (FR6.3).
- **AC6.1.6** Given crio uma conta pela API, When a consulto, Then o `createdAt` dela é a data real da criação, não a data fixa das contas de exemplo.

**INVEST:** independente; negociável nos nomes e saldos; valiosa por permitir testar logo; pequena; testável por curl. É Must Have porque US1.2, US2.1 e US8.1 partem dessas contas.

---

## US7 — Interface web de demonstração

### US7.1 Criar uma conta pela tela

Como Prof, quero criar uma conta fictícia pela interface, para ver a demonstração sem usar o curl.

- **Prioridade:** Should Have
- **Requisitos:** FR7.1, FR7.2, FR7.6, FR7.8, FR7.10, NFR9
- **Depende de:** US1.1

**Critérios de aceitação**
- **AC7.1.1** Given abro a interface no mesmo endereço da API, When preencho nome e saldo `123,45` e envio, Then a conta é criada com saldo `12345` centavos e aparece na lista.
- **AC7.1.2** Given um saldo `,50`, `123,`, `1.000`, `R$ 10` ou com espaço interno, When envio, Then vejo `INVALID_AMOUNT` perto do campo, a API não é chamada e o que digitei é mantido.
- **AC7.1.3** Given um saldo que convertido passa de `Number.MAX_SAFE_INTEGER` centavos, When envio, Then vejo `INVALID_AMOUNT` perto do campo e a API não é chamada.
- **AC7.1.4** Given um saldo ` 007 ` (com espaços nas pontas), When envio, Then a conta é criada com `700` centavos.
- **AC7.1.5** Given a API recusa o pedido (por exemplo nome vazio), When envio, Then vejo a mensagem `error` perto do formulário e os campos continuam preenchidos.
- **AC7.1.6** Given uso só o teclado, When preencho e envio o formulário, Then consigo criar a conta.

**Como verificar AC7.1.2 e AC7.1.3:** na aba de rede do navegador, conferir que nenhum pedido sai quando o valor é recusado.

**INVEST:** depende de US1.1 (endpoint que usa); negociável no layout, que fica para depois; valiosa para a demonstração; pequena; testável no navegador.

### US7.2 Ver as contas e os saldos pela tela

Como Prof, quero ver a lista de contas com os saldos em reais, para acompanhar o efeito das transferências.

- **Prioridade:** Should Have
- **Requisitos:** FR7.1, FR7.3, FR7.6, FR7.9
- **Depende de:** US1.2

**Critérios de aceitação**
- **AC7.2.1** Given contas existentes, When abro a tela, Then vejo cada conta com o saldo formatado em reais (por exemplo `R$ 123,45` para `12345` centavos).
- **AC7.2.2** Given a lista está carregando, When espero, Then vejo um estado de carregamento distinto da lista vazia.
- **AC7.2.3** Given a API não responde, When abro a tela, Then vejo uma mensagem de erro de comunicação, distinta da lista vazia.
- **AC7.2.4** Given a interface e a API no mesmo servidor, When a tela chama a API, Then a resposta não traz cabeçalhos CORS (`Access-Control-Allow-Origin`), porque o CORS não é habilitado.

**Como verificar AC7.2.2 e AC7.2.3:** usar a limitação de rede do navegador para ver o carregamento, e parar o servidor da API com a página aberta para ver o erro de comunicação. **Como verificar AC7.2.4:** conferir os cabeçalhos da resposta na aba de rede do navegador ou com `curl -i`.

**INVEST:** depende de US1.2; negociável no layout; valiosa para a demonstração; pequena; testável no navegador.

### US7.3 Ver o histórico de uma conta pela tela

Como Prof, quero escolher uma conta e ver suas transferências, para conferir o histórico na demonstração.

- **Prioridade:** Should Have
- **Requisitos:** FR7.4, FR7.9
- **Depende de:** US4.3

**Critérios de aceitação**
- **AC7.3.1** Given uma conta com transferências, When a escolho, Then vejo as transferências da mais recente para a mais antiga, com valores em reais.
- **AC7.3.2** Given o histórico está carregando, When espero, Then vejo um estado de carregamento distinto da lista vazia.
- **AC7.3.3** Given uma conta sem transferências, When a escolho, Then vejo uma mensagem de lista vazia.
- **AC7.3.4** Given a API não responde, When escolho a conta, Then vejo uma mensagem de erro de comunicação.

**Como verificar AC7.3.2 e AC7.3.4:** como em US7.2, com a limitação de rede do navegador e parando o servidor da API.

**INVEST:** depende de US4.3; negociável no layout; valiosa para a demonstração; pequena; testável no navegador.

### US7.4 Transferir pela tela

Como Prof, quero fazer uma transferência pela interface, para demonstrar as regras sem usar o curl.

- **Prioridade:** Should Have
- **Requisitos:** FR7.5, FR7.6, FR7.7, FR7.8, FR7.10, FR7.11, NFR9
- **Depende de:** US2.1, US3.1

**Critérios de aceitação**
- **AC7.4.1** Given duas contas e um valor `25,00`, When envio a transferência, Then ela é concluída com `2500` centavos e os saldos na tela são atualizados.
- **AC7.4.2** Given envio a transferência, When clico duas vezes no botão, Then o botão fica desativado até a resposta e só uma transferência é criada.
- **AC7.4.3** Given a resposta não chega por falha de comunicação, When tento de novo sem mudar os dados, Then o pedido é reenviado com a mesma `Idempotency-Key`.
- **AC7.4.4** Given o reenvio de AC7.4.3 chega a uma transferência já concluída, When a API responde, Then não existe uma segunda transferência no histórico.
- **AC7.4.5** Given mudo origem, destino ou valor, When envio, Then uma `Idempotency-Key` nova é usada.
- **AC7.4.6** Given a tentativa anterior teve resposta definitiva (sucesso ou erro da API), When envio de novo, Then uma `Idempotency-Key` nova é usada.
- **AC7.4.7** Given a API responde `INSUFFICIENT_BALANCE`, When envio, Then vejo a mensagem perto do formulário e os campos continuam preenchidos.
- **AC7.4.8** Given um valor `0` ou que convertido passa de `Number.MAX_SAFE_INTEGER` centavos, When envio, Then vejo `INVALID_AMOUNT` perto do campo e a API não é chamada.
- **AC7.4.9** Given uso só o teclado, When preencho e envio a transferência, Then consigo concluí-la.

**Como verificar AC7.4.3 a AC7.4.6 (sem teste automatizado obrigatório):** (1) com a página aberta, colocar a aba de rede do navegador em modo offline, enviar a transferência e ver a mensagem de erro de comunicação; (2) voltar ao modo online e tentar de novo sem mudar os dados; (3) na aba de rede, conferir que os dois pedidos levam o mesmo cabeçalho `Idempotency-Key`; (4) listar as transferências pelo curl e conferir que há uma só. Para simular a perda da resposta depois que o servidor processou o pedido, parar o servidor logo depois do envio não serve, porque os dados são em memória; nesse caso a verificação de AC7.4.4 fica coberta por AC3.1.3 no curl. Para AC7.4.5 e AC7.4.6, mudar um campo ou concluir uma tentativa e conferir na aba de rede que a chave mudou.

**INVEST:** depende de US2.1 e US3.1 (endpoints que usa); negociável no layout; valiosa para a demonstração; é a maior história da interface, mas estimável; testável no navegador.

---

## US8 — Documentação

### US8.1 Rodar e testar pelo README

Como Prof, quero um README com instalação, execução e exemplos de curl, para testar o projeto sem instrução adicional.

- **Prioridade:** Must Have
- **Requisitos:** FR8.1, NFR1
- **Depende de:** US6.1

**Critérios de aceitação**
- **AC8.1.1** Given um clone novo do repositório, When sigo o README, Then consigo instalar e iniciar a aplicação localmente.
- **AC8.1.2** Given a aplicação rodando, When copio os exemplos de curl do README, Then eles funcionam com os UUIDs fixos das contas de exemplo.
- **AC8.1.3** Given o README, When procuro como usar a `Idempotency-Key`, Then encontro um exemplo de transferência e de reenvio.

**INVEST:** depende de US6.1 para os UUIDs dos exemplos; negociável na estrutura; valiosa para a avaliação; pequena; testável seguindo o texto.

### US8.2 Consultar a especificação OpenAPI

Como Prof, quero uma especificação OpenAPI de todos os endpoints, para conferir pedidos, respostas e códigos de erro.

- **Prioridade:** Must Have
- **Requisitos:** FR8.2
- **Depende de:** nenhuma

**Critérios de aceitação**
- **AC8.2.1** Given a especificação, When a abro, Then encontro todos os endpoints de contas e transferências.
- **AC8.2.2** Given cada endpoint, When o consulto, Then vejo o corpo do pedido, o corpo da resposta e os códigos de erro possíveis.
- **AC8.2.3** Given o endpoint de transferência, When o consulto, Then vejo o cabeçalho `Idempotency-Key` como obrigatório.

**INVEST:** independente; negociável no formato (arquivo ou página); valiosa para a avaliação; pequena; testável abrindo a especificação.

---

## Dependências

```mermaid
graph TD
  US6_1["US6.1"] --> US1_2["US1.2"]
  US6_1 --> US2_1["US2.1"]
  US6_1 --> US8_1["US8.1"]
  US2_1 --> US3_1["US3.1"]
  US2_1 --> US4_1["US4.1"]
  US2_1 --> US4_2["US4.2"]
  US2_1 --> US4_3["US4.3"]
  US2_1 --> US5_2["US5.2"]
  US1_1["US1.1"] --> US7_1["US7.1"]
  US1_2 --> US7_2["US7.2"]
  US4_3 --> US7_3["US7.3"]
  US2_1 --> US7_4["US7.4"]
  US3_1 --> US7_4
```

Texto alternativo: US1.2, US2.1 e US8.1 dependem de US6.1. US3.1, US4.1, US4.2, US4.3 e US5.2 dependem de US2.1. As histórias da interface dependem das histórias de API que usam: US7.1 de US1.1, US7.2 de US1.2, US7.3 de US4.3 e US7.4 de US2.1 e US3.1. US1.1, US1.3, US5.1, US6.1 e US8.2 não têm dependência.

## Requisitos sem história própria

- **NFR6 (organização do código):** prática de construção; tratado em Functional Design e Code Generation.
- **NFR7 (testes opcionais):** postura de testes; tratado em Build and Test.
- **NFR8 (registro em console):** tratado em NFR Requirements.

## Assumptions & Open Questions

None.
