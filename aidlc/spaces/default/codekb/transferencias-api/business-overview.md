# Visão geral do negócio
## Propósito
Simulação acadêmica local de transferências bancárias entre contas fictícias. Não há dinheiro real, banco real nem login. Tudo roda na máquina local em `127.0.0.1` (padrão porta 3000), com dados em memória.
## Funcionalidades
- Listar contas e consultar uma conta (saldo em centavos).
- Criar conta com nome do titular e saldo inicial.
- Transferir entre duas contas com o cabeçalho `Idempotency-Key`, de modo que um reenvio não duplique a transferência.
- Consultar o histórico de transferências de uma conta (enviadas e recebidas) e uma transferência por id.
- Interface web em `public/`, um caixa eletrônico "Star Bank" que usa a mesma API. Oito telas (`screen-*` em `public/index.html`): início, escolha da conta, menu, saldo, transferência (formulário, revisão e comprovante na mesma tela), extrato, criar conta e encerrar conta. Há ainda dois popups nativos (`<dialog>`): erro e confirmação de encerramento. Detalhes por tela em [component-inventory.md](component-inventory.md).
- Encerramento de conta: a interface oferece "Encerrar conta" (no início e no menu). Conta encerrada (`status === "closed"`) sai das caixas de transferência, ganha " (encerrada)" no rótulo e a etiqueta "Encerrada", e a sessão dela só consulta saldo e extrato. A interface exige saldo zero antes de enviar o pedido (`POST /accounts/:id/close`). A regra no backend não foi reanalisada nesta varredura.
## Intenção em andamento (atm-ui-refresh)
Renovação visual da interface com Bootstrap v5.3.9 e Bootstrap Icons servidos localmente (sem CDN), mantendo as telas, os fluxos, os ids e os pontos de integração do JavaScript, sem mudar backend, API, `api-client.js`, `money.js` nem `transfer-attempt.js`. Esta varredura só documenta o estado atual, sem propor desenho.
## Regras de negócio relevantes
- Valores sempre em centavos inteiros, de 1 a 9007199254740991 na transferência. A interface converte reais digitados para centavos com BigInt (`money.js`, `amount-input.js`), sem ponto flutuante.
- Débito e crédito são atômicos; recusa de origem igual ao destino, saldo insuficiente e estouro do limite do destino.
- Três contas de exemplo (Ana Souza 100000, Bruno Lima 50000, Carla Dias 0) existem a cada início; reiniciar apaga o resto.
- Criar conta: nome de 1 a 100 caracteres depois de `trim`, saldo inicial inteiro de 0 até 9007199254740991; nomes repetidos são permitidos.
- Na interface, erros aparecem sempre num popup (cenários E1 a E21 em `error-dialogs.js`); parágrafos de mensagem ficam só com sucessos e avisos.
Ver endpoints em [api-documentation.md](api-documentation.md) e componentes em [component-inventory.md](component-inventory.md).
