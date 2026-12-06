## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | public/app.js > transferForm submit handler, bloco finally (transferSubmit.focus()) | Depois de uma transferência concluída ou de um erro ACCOUNT_NOT_FOUND, a lista de contas é recarregada. Se esse recarregamento falhar (falha de comunicação), as contas ficam "não prontas" e o botão Transferir permanece desativado. A chamada focus() num botão desativado não faz nada e o foco se perde no corpo da página. O caso feliz, em que o botão é reativado antes do focus(), funciona. | Opcional: se o botão estiver desativado ao fim do envio, mover o foco para o botão "Tentar de novo" das contas (accounts-retry). | New |
| R-02 | Minor | public/money.js > parseReaisToCents (texto.trim()) | O trim() do JavaScript também remove espaços Unicode (por exemplo, espaço sem quebra) e quebras de linha, e a regra UI1 fala só em "espaços das pontas". O efeito é aceitar um pouco mais do que o especificado, e o valor convertido continua correto e validado pela API. | Opcional: trocar por um corte só de espaço e tabulação, ou registrar que o trim() nativo é aceito. | New |
| R-03 | Minor | public/app.js > showMessage e os submits de createForm e transferForm | A mensagem é apagada e escrita de novo no mesmo ciclo quando o mesmo erro se repete (por exemplo, INVALID_AMOUNT duas vezes seguidas). Alguns leitores de tela não anunciam de novo um texto idêntico na região aria-live. | Opcional: apagar a mensagem e escrever a nova em passos separados (por exemplo, com requestAnimationFrame) ou aceitar o comportamento. | New |
| R-04 | Minor | public/app.js > loadAccounts | Depois de cada transferência, a lista de contas é esvaziada e mostra "Carregando contas…" até a resposta chegar. Isso pisca a lista e faz o leitor de tela anunciar o carregamento depois de "Transferência concluída". O comportamento segue UI4, mas é incômodo. | Opcional: manter a lista antiga visível durante recarregamentos que não sejam o primeiro. | New |
| R-05 | Minor | construction/u4-web-ui/code-generation/code-summary.md > Resultados | A página nunca foi aberta num navegador. Os identificadores de elementos, as importações e os endpoints foram conferidos por leitura e batem. O roteiro manual de "Como verificar" da especificação funcional ainda precisa ser executado pela pessoa (é a validação principal aprovada). | Executar o roteiro manual com npm run dev antes de dar o Unit por concluído, em especial o tempo limite de 10 segundos e a mesma Idempotency-Key no reenvio. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| node --test "tests/web/*.test.js" | PASS: 13 de 13 (executado por mim nesta revisão) | Cobre UI1, UI2 e UI7. Os testes têm asserções reais e incluem o limite de 9007199254740991 e o zero. |
| npm run build / npm run lint | Exit 0 (relatado pelo desenvolvedor e confirmado pela pessoa; não repeti) | Sem erro de tipos nem de lint. O global Option declarado no eslint.config.js é usado por app.js. |

### Summary

A tela segue UI1 a UI10 e o contrato (C1 a C3). Verifiquei os pontos pedidos e não achei defeito bloqueante.

- **Dinheiro:** UI1 usa regex ancorada e BigInt, recusa o que está acima do limite e o zero na transferência (a criação aceita zero). UI2 usa BigInt, sem ponto flutuante.
- **Idempotency-Key (UI7):** a chave só é reutilizada após falha de comunicação com os mesmos origem, destino e valor. Resposta definitiva zera a tentativa.
- **Chamadas (UI3):** o temporizador de 10 segundos só é cancelado depois de response.text(), então cobre a leitura do corpo. Content-Type vai em todo POST. As três classes de resultado estão corretas.
- **XSS:** não há innerHTML nem equivalente. O texto da API entra por textContent, new Option e setAttribute, e os ids vão com encodeURIComponent.
- **Respostas antigas e UI10:** contadores de requisição descartam respostas antigas de contas e de histórico. UI10 desativa os controles, limpa a escolha que sumiu e mostra a mensagem de escolha de contas.
- **HTML, endpoints e payload:** todos os ids de app.js existem em index.html. Endpoints e campos (holderName, initialBalanceCents, fromAccountId, toAccountId, amountCents, items, balanceCents, createdAt) batem com os controllers de src/.
- **Escopo de arquivos:** só eslint.config.js foi alterado em U1. Os arquivos de src/ têm data anterior à de public/ e de tests/web/, e o manifesto lista só os arquivos de U4 mais esse.
- **Desvios relatados:** o quinto teste, o global Option, a recusa de caminhos começando com "//" e o foco depois do recarregamento são aceitáveis.

Os achados são Minor e opcionais. O que falta é a verificação manual no navegador.
