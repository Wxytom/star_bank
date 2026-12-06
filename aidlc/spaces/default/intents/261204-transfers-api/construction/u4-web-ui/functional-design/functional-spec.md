# Especificação Funcional — U4 `u4-web-ui`

## Sources

- [unit-of-work](../../../inception/units-generation/unit-of-work.md): fronteiras e responsabilidades de U4 (só arquivos estáticos, sem mudar o servidor)
- [unit-of-work-story-map](../../../inception/units-generation/unit-of-work-story-map.md): US7.1 a US7.4 são só de U4
- [stories](../../../inception/user-stories/stories.md): US7.1 (AC7.1.1 a AC7.1.6), US7.2 (AC7.2.1 a AC7.2.4), US7.3 (AC7.3.1 a AC7.3.4), US7.4 (AC7.4.1 a AC7.4.9)
- [requirements](../../../inception/requirements-analysis/requirements.md): FR7.1 a FR7.11, NFR9
- [components](../../../inception/domain-design/components.md): WebUi
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2 e C3 (a API usada) e C6 (pasta estática de U1)
- Respostas Q1 a Q6 em `functional-design-questions.md` [Q1] [Q2] [Q3] [Q4] [Q5] [Q6]
- Desenho de U1: pasta `public/` servida no mesmo endereço da API, sem CORS; desenho de segurança de U2: o nome do titular é exibido como texto
- [frontend-components](frontend-components.md) desta etapa

## Histórias que este Unit implementa

As histórias estão em [stories](../../../inception/user-stories/stories.md).

- **US7.1** (criar uma conta pela tela): todos os critérios.
- **US7.2** (ver as contas e os saldos pela tela): todos os critérios.
- **US7.3** (ver o histórico de uma conta pela tela): todos os critérios.
- **US7.4** (transferir pela tela): todos os critérios.

## Visão geral

- Uma única página, `public/index.html`, com três seções: **Contas** (lista e formulário de criação), **Transferência** e **Histórico** da conta escolhida. [Q1]
- JavaScript simples em módulos ES dentro de `public/`, sem etapa de build. O servidor de U1 já serve a pasta como está, no mesmo endereço da API, então não há CORS (FR7.1). [Q2]
- Toda regra continua validada pela API. A validação da tela é só uma ajuda: ela evita chamadas que a API recusaria por formato de valor (FR7.10).
- Todo texto vindo da API (nome do titular, mensagem `error`) é inserido como texto, nunca como HTML.

## Regras da interface

| ID | Regra |
|---|---|
| UI1 | **Valor em reais para centavos (FR7.6):** remover os espaços das pontas; aceitar só um ou mais dígitos de `0` a `9`, opcionalmente seguidos de vírgula e de 1 ou 2 dígitos (`123`, `123,4`, `123,45`, `007`, `0,50`). Converter direto do texto para centavos inteiros, sem ponto flutuante: parte inteira vezes 100, mais a parte decimal completada com zero à direita, com a conta e a comparação com o limite feitas em `BigInt`, para não perder precisão. Recusar com `INVALID_AMOUNT` o vazio, `,50`, `123,`, três ou mais decimais, pontos, espaços internos, `R$`, sinal negativo e valor acima de 9007199254740991 centavos. Na transferência, todo valor que dá zero centavos (`0`, `00`, `0,0`, `0,00`) também é recusado. |
| UI2 | **Centavos para reais:** mostrar todo valor vindo da API como `R$` seguido do valor com separador de milhar `.` e duas casas depois da vírgula (`12345` vira `R$ 123,45`; `100000` vira `R$ 1.000,00`), calculado a partir do inteiro, sem ponto flutuante. |
| UI3 | **Chamadas à API:** cada chamada tem um tempo limite de 10 segundos [Q6]. Todo `POST` envia o corpo em JSON com o cabeçalho `Content-Type: application/json`; sem ele, U1 responde 400 `INVALID_JSON`. O resultado é um de três: sucesso (status 2xx com corpo JSON), **erro da API** (status 4xx ou 5xx com corpo JSON que tem `error` e `code` em texto) ou **falha de comunicação** (rede indisponível, tempo limite ou qualquer outra resposta, como um corpo que não é JSON ou que não tem esses campos). |
| UI4 | **Três estados de lista (FR7.9):** carregando, lista vazia e erro de comunicação são mensagens diferentes, cada uma dizendo o que aconteceu. Um erro de comunicação oferece um botão "Tentar de novo". |
| UI5 | **Erro de formulário (FR7.8):** um valor recusado por UI1 mostra `INVALID_AMOUNT` perto do campo, sem chamar a API. Um erro da API mostra a mensagem `error` perto do formulário. Nos dois casos, o que a pessoa digitou é mantido. As mensagens de um formulário são apagadas a cada novo envio dele. |
| UI6 | **Envio único (FR7.7):** o botão de envio fica desativado do envio até a resposta, ou até a falha de comunicação. |
| UI7 | **`Idempotency-Key` (FR7.11):** cada transferência nova recebe uma chave nova (`crypto.randomUUID`). A tela guarda, só em memória e só para a tentativa mais recente, a chave junto com origem, destino e valor em centavos. Depois de uma falha de comunicação, um novo envio com os mesmos três dados reutiliza a mesma chave. Uma chave nova é gerada quando origem, destino ou valor mudam, ou quando a tentativa anterior teve resposta definitiva (sucesso ou erro da API). |
| UI8 | **Resposta mais recente vence:** se a pessoa escolhe outra conta para o histórico antes de a anterior responder, só a resposta da última escolha é mostrada. O mesmo vale para recarregar a lista de contas. |
| UI9 | **Teclado (NFR9):** todas as ações usam elementos nativos (`form`, `input`, `select`, `button`) com rótulos visíveis, na ordem natural do Tab. Cada botão "Ver histórico" tem um nome acessível com o nome da conta ("Ver histórico de Ana Souza"). Depois de um envio, o foco fica no botão de envio. As mensagens de estado e de erro ficam em áreas anunciadas por leitores de tela (`aria-live`) e são texto, nunca só cor. |
| UI10 | **Transferência sem contas prontas:** enquanto a lista de contas carrega, está vazia ou com erro, as caixas de origem e destino ficam desativadas com o texto "Carregue as contas primeiro" e o botão de envio fica desativado. Ao recarregar a lista, uma conta escolhida que não existe mais deixa de estar escolhida. Enviar sem origem ou sem destino escolhidos mostra "Escolha a conta de origem e a de destino." perto do formulário, sem chamar a API. |

## Fluxo — abrir a página

1. Mostrar "Carregando contas…" na seção Contas (UI4).
2. Chamar `GET /accounts` (UI3).
3. Sucesso com itens: mostrar cada conta com nome, início do UUID (8 caracteres), saldo em reais (UI2) e o botão "Ver histórico" [Q3]; preencher as caixas de origem e destino da transferência [Q4].
4. Sucesso sem itens: mostrar "Nenhuma conta cadastrada." (não acontece com as contas de exemplo, mas a tela trata o caso).
5. Falha de comunicação: mostrar "Não foi possível falar com a API. Confira se o servidor está rodando." com "Tentar de novo".

## Fluxo — criar conta (US7.1)

1. A pessoa preenche nome e saldo inicial em reais e envia (Enter ou botão).
2. Converter o saldo com UI1, aceitando `0`. Se for recusado, mostrar `INVALID_AMOUNT` perto do campo, manter os campos e parar, sem chamar a API.
3. Desativar o botão (UI6) e chamar `POST /accounts` com `{ holderName, initialBalanceCents }`. O nome vai como digitado; a API remove os espaços das pontas e valida.
4. Sucesso (201): mostrar "Conta criada.", limpar o formulário e recarregar a lista de contas e as caixas da transferência.
5. Erro da API: mostrar a mensagem `error` perto do formulário e manter os campos.
6. Falha de comunicação: mostrar "Não foi possível confirmar a criação. Confira a lista de contas antes de enviar de novo, porque a conta pode ter sido criada." perto do formulário, manter os campos e recarregar a lista de contas. `POST /accounts` não tem idempotência, então a tela não reenvia sozinha.
7. Reativar o botão.

## Fluxo — transferir (US7.4)

1. A pessoa escolhe origem e destino nas caixas de seleção, digita o valor em reais e envia. Sem contas prontas ou sem uma das escolhas, vale UI10.
2. Converter o valor com UI1, recusando zero. Se for recusado, mostrar `INVALID_AMOUNT` perto do campo, manter os campos e parar.
3. Escolher a chave com UI7.
4. Desativar o botão (UI6) e chamar `POST /transfers` com o cabeçalho `Idempotency-Key` e `{ fromAccountId, toAccountId, amountCents }`.
5. Sucesso (201): mostrar "Transferência concluída: R$ …", marcar a tentativa como definitiva, recarregar a lista de contas (saldos novos) e, se houver um histórico aberto, recarregá-lo. Os campos ficam como estão, para facilitar outra transferência; o próximo envio usa chave nova.
6. Erro da API (por exemplo `INSUFFICIENT_BALANCE`, `SAME_ACCOUNT`): mostrar a mensagem `error` perto do formulário, manter os campos e marcar a tentativa como definitiva. Com `ACCOUNT_NOT_FOUND` (por exemplo, depois de reiniciar o servidor), também recarregar a lista de contas, para as caixas mostrarem só contas que existem.
7. Falha de comunicação: mostrar "Não foi possível confirmar a transferência. Tente de novo; ela não será duplicada." e manter a chave para os mesmos dados.
8. Reativar o botão.

```mermaid
stateDiagram-v2
  [*] --> SemTentativa
  SemTentativa --> Enviando: envio com dados válidos, chave nova
  Enviando --> Definitiva: sucesso ou erro da API
  Enviando --> FalhaComunicacao: rede, tempo limite ou resposta inesperada
  FalhaComunicacao --> Enviando: mesmo origem, destino e valor, mesma chave
  FalhaComunicacao --> Enviando: dados mudaram, chave nova
  Definitiva --> Enviando: novo envio, chave nova
```

Texto alternativo: uma transferência começa sem tentativa; cada envio vai para "enviando". Uma resposta definitiva encerra a tentativa e o próximo envio usa chave nova. Uma falha de comunicação mantém a chave, que é reutilizada se o próximo envio tiver os mesmos dados; se os dados mudaram, a chave é nova.

## Fluxo — ver histórico (US7.3)

1. A pessoa aperta "Ver histórico" numa linha da lista de contas [Q3].
2. A seção Histórico mostra o nome da conta e "Carregando histórico…" (UI4).
3. Chamar `GET /accounts/{id}/transfers` e aplicar só a resposta da última escolha (UI8).
4. Sucesso com itens: uma linha por transferência, na ordem da API (mais recente primeiro), com "Enviada para" ou "Recebida de", o nome da outra conta com o início do UUID, o valor em reais e a data e hora no fuso do navegador, em português [Q5]. Se a outra conta não estiver na lista carregada, mostrar só o início do UUID.
5. Sucesso sem itens: "Esta conta ainda não tem transferências."
6. Erro da API (por exemplo `ACCOUNT_NOT_FOUND` depois de reiniciar o servidor): mostrar a mensagem `error`.
7. Falha de comunicação: a mensagem de comunicação, com "Tentar de novo".

## Estados de cada seção

```mermaid
stateDiagram-v2
  [*] --> Carregando
  Carregando --> ComItens: sucesso com itens
  Carregando --> Vazia: sucesso sem itens
  Carregando --> ErroComunicacao: falha de comunicação
  ErroComunicacao --> Carregando: Tentar de novo
  ComItens --> Carregando: recarregar
  Vazia --> Carregando: recarregar
```

Texto alternativo: a lista de contas e o histórico começam carregando e terminam com itens, vazios ou com erro de comunicação; o erro oferece tentar de novo, e um recarregamento volta a carregar.

## Como verificar

Com `npm run dev`, abrir `http://127.0.0.1:3000/` no Chrome, no Firefox e no Edge:

- **AC7.1.1, AC7.1.4:** criar `Teste` com `123,45` (lista mostra `R$ 123,45`) e com ` 007 ` (lista mostra `R$ 7,00`).
- **AC7.1.2, AC7.1.3, AC7.4.8:** com a aba de rede aberta, tentar `,50`, `123,`, `1.000`, `R$ 10`, `1 0`, `99999999999999999` e, na transferência, `0`; ver `INVALID_AMOUNT` perto do campo, nenhum pedido na aba de rede e o texto mantido.
- **AC7.1.5, AC7.4.7:** criar conta com nome só de espaços; transferir de Carla (saldo 0) para Ana; ver a mensagem `error` e os campos mantidos.
- **AC7.2.1 a AC7.2.4:** conferir os saldos em reais; com a limitação de rede, ver "Carregando contas…"; parar o servidor e recarregar a página para ver o erro de comunicação (a página não abre sem o servidor, então parar o servidor com a página aberta e apertar "Tentar de novo"); conferir na aba de rede que as respostas não têm `Access-Control-Allow-Origin`.
- **AC7.3.1 a AC7.3.4:** transferir e abrir o histórico das duas contas; abrir o de Carla logo ao iniciar (vazio); com a limitação de rede e parando o servidor, ver o carregamento e o erro de comunicação.
- **AC7.4.1, AC7.4.2:** transferir `25,00` e ver os saldos atualizados; clicar duas vezes rápido e conferir em `GET /transfers` uma só transferência.
- **Tempo limite (UI3, Q6):** na aba de rede, usar uma limitação de rede personalizada com latência acima de 10 segundos, enviar uma transferência e ver, depois de 10 segundos, a mensagem de falha de comunicação; tirar a limitação, enviar de novo os mesmos dados e conferir a mesma `Idempotency-Key` nos dois pedidos.
- **UI10:** recarregar a página com o servidor parado e conferir as caixas da transferência e o botão desativados.
- **AC7.4.3 a AC7.4.6:** seguir o roteiro de "Como verificar" de US7.4 em [stories](../../../inception/user-stories/stories.md), com a aba de rede em modo offline e de volta online.
- **AC7.1.6, AC7.4.9:** fazer tudo só com Tab, Shift+Tab, Enter, espaço e as setas das caixas de seleção.

## Assumptions & Open Questions

- [assumption] Depois de criar uma conta com sucesso, o formulário é limpo; depois de uma transferência concluída, os campos ficam preenchidos. Os requisitos só dizem o que acontece em caso de erro.
- [assumption] Escolher a mesma conta como origem e destino não é bloqueado pela tela: a API responde `SAME_ACCOUNT` e a mensagem aparece perto do formulário (FR7.10).
- [assumption] Uma resposta que não é o JSON esperado é tratada como falha de comunicação. Numa transferência, isso mantém a chave, e o reenvio é seguro pela idempotência da API.
- [assumption] `crypto.randomUUID` está disponível porque a página é aberta em `http://127.0.0.1`, que o navegador trata como contexto seguro.
