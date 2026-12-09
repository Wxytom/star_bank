# Requisitos — Encerrar conta (Star Bank)

## Sources

- Initial description: pedido da pessoa em `project-description.json` [desc]
- Workflow-selected scope: express, profundidade Minimal [scope]
- Revisão pedida pela pessoa no Build and Test (Request Changes de 2026-12-09): esconder "Criar conta fictícia" na sessão de conta encerrada; estado vazio na tela de encerramento sem contas ativas [rev1]
- Código atual: [business-overview](../../../../codekb/transferencias-api/business-overview.md), [architecture](../../../../codekb/transferencias-api/architecture.md), [code-structure](../../../../codekb/transferencias-api/code-structure.md) e a varredura em [developer-scan](../reverse-engineering/developer-scan.md)
- Regras do projeto em `memory/project.md` e `memory/team.md`: dados fictícios e locais, sem autenticação, formato de erro `{ error, code }`, centavos inteiros, testes unitários opcionais, sem testes de integração HTTP

## Análise da intenção

A pessoa quer encerrar contas fictícias do caixa eletrônico Star Bank sem perder o histórico. É uma mudança nova e separada da interface já entregue: toca o backend (modelo de conta, serviços, rota nova, códigos de erro), a documentação (OpenAPI e README) e a interface em `public/`. Tipo: funcionalidade nova, várias camadas, complexidade baixa a média.

## Requisitos funcionais

### FR1 — Estado da conta

- **FR1.1**: Toda conta tem um estado, `active` ou `closed`, e a data de encerramento `closedAt` (texto ISO 8601, ou `null` enquanto ativa). As 3 contas de exemplo e as contas criadas começam `active` com `closedAt: null` [desc] [assumption].
- **FR1.2**: `GET /accounts` e `GET /accounts/{id}` continuam devolvendo todas as contas, inclusive as encerradas, com `status` e `closedAt` [desc].

### FR2 — Encerrar conta (API)

- **FR2.1**: `POST /accounts/{id}/close`, sem corpo, encerra a conta: muda `status` para `closed`, grava `closedAt` com a data e hora do servidor e responde `200` com a conta atualizada. A conta não é apagada [desc] [assumption].
- **FR2.2**: Só encerra quando o saldo é exatamente zero. Com saldo diferente de zero, responde `422` com `{ "error": "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar.", "code": "BALANCE_NOT_ZERO" }` e nada muda [desc].
- **FR2.3**: Conta já encerrada: responde `409` com `{ "error": "Esta conta já está encerrada.", "code": "ACCOUNT_ALREADY_CLOSED" }` e nada muda (o `closedAt` original fica) [desc] [assumption].
- **FR2.4**: Id que não é UUID responde `400 INVALID_ID`; conta inexistente responde `404 ACCOUNT_NOT_FOUND`, como nas outras rotas. Ordem das verificações: id, existência, já encerrada, saldo [assumption].
- **FR2.5**: A verificação do saldo e a marcação acontecem na mesma operação síncrona, sem estado parcial [desc].

### FR3 — Transferências com conta encerrada

- **FR3.1**: `POST /transfers` recusa com `422` e `{ "error": "...", "code": "ACCOUNT_CLOSED" }` quando a origem ou o destino está encerrado. A mensagem diz qual: "A conta de origem está encerrada." ou "A conta de destino está encerrada." A verificação vem logo depois de "conta de origem/destino existe" e antes de `SAME_ACCOUNT`; nada muda nos saldos e a chave não é registrada [desc] [assumption].
- **FR3.2**: Um reenvio com a mesma `Idempotency-Key` e os mesmos dados de uma transferência já concluída continua devolvendo a transferência original, mesmo que uma das contas tenha sido encerrada depois, porque ele não cria transferência nova [assumption].

### FR4 — Histórico

- **FR4.1**: `GET /accounts/{id}/transfers` continua funcionando para conta encerrada, com as transferências antigas [desc].
- **FR4.2**: No extrato, a outra conta aparece pelo nome mesmo quando está encerrada, com o sufixo " (encerrada)"; a conta encerrada nunca aparece como "Conta não encontrada" [desc].

### FR5 — Interface: encerrar conta

- **FR5.1**: A tela inicial ganha o botão "Encerrar conta", que abre a tela de encerramento sem sessão. Com sessão, o menu também tem "Encerrar conta", com a conta da sessão já escolhida [desc].
- **FR5.2**: A tela de encerramento mostra uma caixa só com as contas ativas e o saldo da conta escolhida. O botão "Encerrar" abre um popup de confirmação Star Bank ("Encerrar a conta <nome>? Ela não poderá mais enviar nem receber transferências. O extrato continua disponível.") com "Confirmar encerramento" e "Cancelar". Nada é enviado antes da confirmação [desc].
- **FR5.3**: Se o saldo da conta escolhida não é zero, o popup de erro (FR8 da tarefa anterior) diz "A conta só pode ser encerrada com saldo zero. Transfira o saldo antes de encerrar." e nada é enviado. Se a API recusar mesmo assim (`BALANCE_NOT_ZERO`, `ACCOUNT_ALREADY_CLOSED`, `ACCOUNT_NOT_FOUND`, outro erro ou falha de comunicação), a mensagem aparece no mesmo popup de erro, e a lista de contas recarrega [desc].
- **FR5.4**: Ao encerrar com sucesso, a tela mostra "Conta encerrada: <nome>." e a lista recarrega. Se a conta encerrada era a da sessão, a sessão continua, mas só com "Consultar saldo", "Ver extrato" e "Encerrar sessão" (FR6.2) [desc] [assumption].
- **FR5.5**: Os popups de confirmação e de erro prendem o foco (Tab e Shift+Tab) e devolvem o foco ao campo ou botão de origem ao fechar, como os popups atuais [desc].

### FR6 — Interface: contas ativas e encerradas

- **FR6.1**: Na escolha de conta, cada conta encerrada aparece com a etiqueta "Encerrada" (texto, não só cor) e o rótulo com " (encerrada)". O botão continua "Usar esta conta", para consultar saldo e extrato [desc] [assumption].
- **FR6.2**: Com uma conta encerrada na sessão, o menu esconde "Fazer transferência", "Encerrar conta" e "Criar conta fictícia", oferecendo só "Consultar saldo", "Ver extrato" e "Encerrar sessão", e mostra o aviso "Conta encerrada: só consulta de saldo e extrato." [desc] [assumption] [rev1].
- **FR5.6**: Na tela de encerramento, se não houver nenhuma conta ativa, a caixa de contas fica vazia e desativada, o botão "Encerrar" fica desativado e a tela mostra, em `role="status"`, "Não há contas ativas para encerrar."; nenhum popup pede para escolher uma conta [rev1].
- **FR6.3**: As caixas de origem e de destino da transferência mostram só contas ativas [desc].
- **FR6.4**: Se a API recusar uma transferência com `ACCOUNT_CLOSED`, a mensagem da API aparece no popup de erro e a lista de contas recarrega [desc].

## Requisitos não funcionais

- **NFR1**: Toda resposta de erro nova segue `{ error, code }`; os códigos novos `BALANCE_NOT_ZERO` (422), `ACCOUNT_ALREADY_CLOSED` (409) e `ACCOUNT_CLOSED` (422) entram em `ErrorCode` e na tabela de status HTTP [desc].
- **NFR2**: O OpenAPI em `docs/` documenta a rota nova, os campos `status` e `closedAt` no schema `Account`, os códigos novos e a recusa `ACCOUNT_CLOSED` em `POST /transfers`; o README documenta a rota, os códigos e a regra [desc].
- **NFR3**: Sem dependências novas, sem autenticação, dados só em memória e fictícios [desc].
- **NFR4**: Testes unitários opcionais ao lado do código (`*.test.ts`), sem testes de integração HTTP: encerramento com saldo zero, recusa com saldo, recusa de conta já encerrada, transferência recusada com origem ou destino encerrado e histórico de conta encerrada. Na interface, um teste unitário do filtro de contas ativas e do rótulo " (encerrada)". As suítes existentes continuam passando [desc].
- **NFR5**: A interface continua acessível como hoje: botões de 48 px, foco visível, etiqueta de estado em texto, sem rolagem horizontal de 320 a 1280 px [desc].

## Restrições

- Mudar só o necessário em `src/`, `docs/`, `README.md`, `public/` e testes; não mexer no que a tarefa anterior entregou além dos pontos acima.
- Sem commit e sem push.

## Assumptions & Open Questions

Escolhas de detalhe que o pedido deixou abertas, para a pessoa aprovar ou mudar:

- A1 [assumption]: o estado fica em dois campos, `status` (`active` ou `closed`) e `closedAt`. Alternativa rejeitada: só `closedAt` (mais difícil de ler na API).
- A2 [assumption]: a rota é `POST /accounts/{id}/close`. Alternativas rejeitadas: `DELETE /accounts/{id}` (sugere apagar, e o encerramento é lógico) e `PATCH /accounts/{id}` com `status` (abre edição genérica).
- A3 [assumption]: encerrar de novo uma conta encerrada responde `409 ACCOUNT_ALREADY_CLOSED`, sem mudar nada. Alternativa rejeitada: `200` idempotente (esconderia o engano).
- A4 [assumption]: transferência com conta encerrada responde `422 ACCOUNT_CLOSED`, checada antes de `SAME_ACCOUNT`.
- A5 [assumption]: um reenvio idempotente de transferência antiga continua devolvendo a original (FR3.2).
- A6 [assumption]: uma conta encerrada pode ser escolhida para consultar saldo e extrato; a sessão fica só de consulta.
- Fora deste pedido, registrado: a seção "Interface web" do README está desatualizada e o arquivo termina com o texto solto `#   s t a r _ b a n k`. Só a parte de API é atualizada; o resto fica como está, a menos que a pessoa peça.

## Fora do escopo

- Reabrir conta encerrada.
- Apagar contas ou transferências.
- Persistência em disco ou banco.
- Testes de integração HTTP e de navegador.
