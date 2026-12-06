## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-05
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/nfr-design/performance-design.md > NFR1.12 | O `clearTimeout` acontece "quando a resposta chega". Se isso for no recebimento dos cabeçalhos, a leitura do corpo (`text()`) fica sem limite e pode travar além dos 10 segundos, contra NFR1.12 e UI3. | Dizer que o cronômetro só é cancelado depois de o corpo ser lido por inteiro (ou no `finally` da chamada), e que um aborto durante a leitura do corpo também vira falha de comunicação. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/nfr-design/security-design.md > NFR5.9 | A regra diz que todo texto da API entra por `textContent` ou `new Option`. UI9 exige o nome da conta no nome acessível do botão "Ver histórico de Ana Souza", o que normalmente é um atributo (`aria-label`), e o desenho não cobre esse caminho. Atribuir por `setAttribute` ou propriedade é seguro, mas a regra como escrita seria quebrada ou deixaria a decisão para o código. | Acrescentar que atributos com texto da API (`aria-label`, `title`) são atribuídos só por `setAttribute` ou pela propriedade do elemento, nunca por montagem de marcação, ou montar o nome acessível com texto dentro do botão. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/nfr-design/security-design.md > NFR3.5 | O desenho da conversão não cita a recusa de valor zero na transferência (UI1), que é a única diferença entre criar conta (aceita `0`) e transferir. O módulo `money.js` pode ficar sem esse ponto definido. | Registrar se `money.js` recebe um parâmetro de "aceita zero" ou se a recusa de zero fica em `app.js`, e que o resultado é `INVALID_AMOUNT`. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/nfr-design/logical-components.md > NFR7.4 | O comando `node --test tests/web/` (diretório como argumento) funcionou no Node 26 desta máquina, mas `engines` aceita Node 22, onde um diretório pode não ser expandido pelo executor de testes. Não há script `test` no `package.json` e o ponto é opcional pela regra do projeto. | Usar `node --test "tests/web/*.test.js"` (padrão de arquivos) no desenho, para valer em qualquer Node aceito por `engines`. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261204-transfers-api/construction/u4-web-ui/nfr-design/security-design.md > NFR5.9 | A proibição de `innerHTML`, `insertAdjacentHTML` e `document.write` depende só de revisão. O bloco do ESLint (NFR6.13) é restrito a globais, então nada falha se o código a quebrar. | Opcional: registrar que a conferência é manual (Como verificar de NFR5.9), ou permitir no bloco do ESLint uma regra `no-restricted-properties` só para `public/**/*.js`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability.json (16 NFRx.y de U4) | PASS (conferido à mão contra security-requirements, performance-requirements e tech-stack-decisions) | Os 16 IDs têm cobertura OK com alvo concreto, sem órfãos. |
| tsconfig.json | `include` é só `src/**/*.ts`, `rootDir` é `src`, sem `allowJs` | O `tsc` não pega `public/` nem `tests/web/`. A afirmação do desenho se confirma. |
| eslint.config.js | `ignores` cobre só `dist/`, `node_modules/`, `.kiro/` e `aidlc/`; `eslint .` lê `public/` e `tests/web/`. Arquivos `.js` são módulos ES (`"type": "module"`) | O bloco extra de globais é necessário e suficiente, porque `no-undef` pegaria `document` e `fetch`. O pacote `globals` não está no `package.json`, então a lista precisa ser escrita à mão, como o desenho diz. |
| src/app.ts e src/http/shared.ts | `express.static` serve `public/` sem CORS; `jsonBody` exige `application/json` e devolve `INVALID_JSON` | Consistente com NFR1.14 e NFR5.10. `tests/web/` fica fora de `public/`, então o servidor não o serve. |
| node --test com diretório (Node 26) | PASS | Base do achado Minor sobre o Node 22. |

### Summary

O desenho cobre os 16 requisitos com decisões concretas e não contradiz o desenho funcional: a conversão de dinheiro (regex ancorada, `BigInt`, limite 9007199254740991, sem `toFixed`) bate com FR7.6 e UI1, a classificação de respostas e a regra da chave batem com UI3 e UI7, e a configuração de ESLint e de testes funciona com `tsconfig.json` e `eslint.config.js` atuais. Há só pontos Minor de precisão (cronômetro durante a leitura do corpo, atributos com texto da API, recusa de zero, comando de teste), nenhum bloqueia a implementação.
