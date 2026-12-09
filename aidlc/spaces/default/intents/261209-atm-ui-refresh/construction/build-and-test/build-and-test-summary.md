# Resumo de Build and Test: renovação visual do Star Bank

## Situação geral

- **Build:** sucesso. `npm run build` passou, o ESLint deu 0 erros e o Prettier não encontrou diferenças.
- **Pré-requisitos:** Node 22 ou mais novo e `npm install`. Os arquivos do Bootstrap já estão em `public/vendor/`.

## Tipos de teste

- Unitários (`node:test`): 60 da interface e 27 do backend, todos passando. Na interface, 5 testes são de marcação e 3 são de `transferDestinations` (revisão 2).
- Verificação num navegador real: Microsoft Edge 158 headless, motor Chromium, dirigido pelo DevTools Protocol, sem dependência nova. Cobriu recursos, larguras, alvos, foco, contraste, movimento reduzido e um fluxo com cliques.
- Estratégia Minimal: não foram gerados arquivos de testes de integração, desempenho ou segurança.

## Cobertura esperada

Não há cobertura mínima (prática da equipe e do projeto). Esta mudança não tem Units. A meta é um teste ou verificação por requisito.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| RA-NFR1 | requirements.md, NFR1 | Sem rolagem horizontal em 320, 375, 768, 1024 e 1280 px | `scrollWidth <= innerWidth` em todas as 8 telas, nas 3 visões e nos 2 popups | test-results.md, navegador real (Edge 158 headless) | build-and-test | Met |
| RA-NFR2 | requirements.md, NFR2 | Botões, campos e selects com pelo menos 48 px de altura, e botões com pelo menos 48 px de largura | Nenhum elemento visível abaixo de 48 px, nas 5 larguras | test-results.md, navegador real (Edge 158 headless) | build-and-test | Met |
| RA-NFR3 | requirements.md, NFR3, e o ajuste pedido na aprovação da Geração de Código | Foco visível de pelo menos 3 px, com pelo menos 3:1, em âmbar e com halo | Anel âmbar `#ffb703` de 3 px entre halos `#0f1f4a` de 2 px. Âmbar contra o halo cerca de 9,2:1, halo contra os fundos claros cerca de 15:1 | test-results.md, navegador real (Edge 158 headless) e cálculo WCAG | build-and-test | Met |
| RA-NFR4 | requirements.md, NFR4 | Texto normal com pelo menos 4,5:1 e texto grande com pelo menos 3:1 | Menor contraste de texto visível: 6,57:1 | test-results.md, navegador real (Edge 158 headless) | build-and-test | Met |
| RA-NFR5 | requirements.md, NFR5 | Transições e animações desligadas com `prefers-reduced-motion: reduce` | Maior duração na página: 0 s; `scroll-behavior: auto` | test-results.md, navegador real (Edge 158 headless) | build-and-test | Met |
| RA-FR1.2 | requirements.md, FR1.2 | Nenhuma requisição fora de `127.0.0.1:3000` | 0 requisições externas | test-results.md (Edge) e teste 3 (Node) | build-and-test | Met |
| RA-FR6.1 | requirements.md, FR6.1 (revisão 2) | Origem em texto somente leitura, sem seletor, com `tabindex="-1"`, e foco dos popups com chave `from` chegando nela | `<p id="from-account" tabindex="-1">` com a conta da sessão; depois de E21 e Esc, `activeElement` é `from-account` | test-results.md, Fluxos A e C, navegador real (Edge 158 headless), e teste de marcação (Node) | build-and-test | Met |
| RA-FR6.4 | requirements.md, FR6.4 (revisão 2) | Sem destino possível: só a opção vazia "Não há outra conta ativa para receber"; Revisar abre E1 com foco no destino, sem chamar a API | Opção única exibida; E1 aberto com "Escolha uma conta de destino." (texto pedido pela pessoa); 0 `POST /transfers`; foco em `to-account` | test-results.md, Fluxo D, navegador real (Edge 158 headless), e testes de `transferDestinations` (Node) | build-and-test | Met |
| RA-FR6.5 | requirements.md, FR6.5 (revisão 2) | Fluxo e idempotência iguais, com `fromAccountId` igual ao id da conta da sessão | Corpo `{ fromAccountId (Ana), toAccountId, amountCents }`, cabeçalho `Idempotency-Key` presente, comprovante exibido; 5/5 testes de `transfer-attempt` | test-results.md, Fluxo A, navegador real (Edge 158 headless), e testes de idempotência (Node) | build-and-test | Met |

## Prontidão

- **Build:** pronto.
- **Testes:** prontos. Todos os comandos passaram e todos os alvos foram atingidos.
- **Implantação:** não se aplica, porque o projeto roda só na máquina local.

## Limitações e pendências

- **FR6.6:** a origem fixa na conta da sessão é só regra da interface. Sem autenticação, uma chamada direta a `POST /transfers` pode usar qualquer origem ativa. O backend não mudou.
- A pedido da pessoa, o popup E1 passou a dizer "Escolha uma conta de destino." quando só o destino falta. A mudança está em `public/error-dialogs.js` e no teste dele, e foi verificada de novo no navegador real.
- Os testes deixaram dados no servidor em memória (Ana com R$ 999,00, Bruno com R$ 501,00 e a conta encerrada "Conta Foco Origem"). Reiniciar o servidor limpa.

- Criar conta, extrato, comprovante de uma transferência que dá certo, encerrar conta e a sessão de uma conta encerrada não foram percorridos com cliques no navegador. As telas foram medidas (larguras, alvos, contraste), e a lógica delas não mudou. Vale uma passada manual, conforme `unit-test-instructions.md`, seção "Verificação manual".
- A verificação no navegador foi feita no Edge (motor Chromium). Firefox e Safari não foram testados.
- O contraste de texto foi calculado contra o fundo opaco mais próximo. Fundos com gradiente ou imagem não entram no cálculo; a interface usa cores sólidas.
