# Componentes Lógicos — U4 `u4-web-ui`

## Sources

- [frontend-components](../functional-design/frontend-components.md): módulos e estados
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): NFR6.12, NFR6.13, NFR7.4, NFR8.8, NFR9.1, NFR9.2
- [contract-summary](../../../inception/contract-design/contract-summary.md): C6 (pasta `public/` servida por U1)

## Inventário

| Componente lógico | Onde fica | O que faz | Padrões de NFR |
|---|---|---|---|
| Página | `public/index.html`, `public/styles.css` | marcação das três seções com rótulos, áreas `aria-live` e estilo mínimo | NFR9.2 |
| Conversão de valores | `public/money.js` | reais para centavos e centavos para reais, sem acesso à página | NFR3.5 |
| Regra da chave | `public/transfer-attempt.js` | guarda a tentativa e decide se a chave é nova ou reutilizada, sem acesso à página | NFR4.11, NFR1.15 |
| Cliente da API | `public/api-client.js` | `fetch` na mesma origem, `Content-Type`, tempo limite de 10 segundos e classificação da resposta | NFR1.12, NFR1.14, NFR5.10 |
| Montagem da tela | `public/app.js` | estados das listas, formulários, histórico, descarte de respostas antigas, inserção de texto com `textContent` | NFR1.13, NFR5.9, NFR9.2 |
| Testes opcionais | `tests/web/money.test.js`, `tests/web/transfer-attempt.test.js` | `node:test` importando os dois módulos de `public/` | NFR7.4 |
| Configuração do lint (U1) | `eslint.config.js` | um bloco novo para `public/**/*.js` e `tests/web/**/*.js` com os globais do navegador e do Node usados | NFR6.13 |

## Tecnologia e compatibilidade

| Requisito | Desenho |
|---|---|
| NFR6.12 | Módulos ES carregados por `<script type="module" src="app.js">`, sem framework, sem dependência nova e sem build. |
| NFR6.13 | O bloco do `eslint.config.js` só acrescenta `languageOptions.globals` para esses arquivos; as regras de U1 continuam iguais. Os arquivos de `public/` e `tests/web/` são formatados pelo Prettier, como o resto do projeto. |
| NFR7.4 | Os testes ficam fora de `public/`, para o servidor não os servir; o comando é `node --test "tests/web/*.test.js"`, com o padrão entre aspas, que funciona do Node 22 em diante. |
| NFR8.8 | Nenhum `console.log` no código da interface; o que a pessoa precisa saber aparece na tela. |
| NFR9.1 | Só recursos presentes nas versões atuais do Chrome, do Firefox e do Edge: `fetch`, `AbortController`, `crypto.randomUUID`, módulos ES, `BigInt`, `Intl.DateTimeFormat`. A página não tem caminho alternativo para navegadores antigos. |
| NFR9.2 | Elementos nativos (`form`, `label`, `input`, `select`, `button`), sem `tabindex` positivo e sem atalhos próprios. |

## Domínio de falha e recursos compartilhados

A página depende só da API no mesmo endereço. Se a API cair, cada seção mostra a falha de comunicação e oferece "Tentar de novo"; a página não quebra. U4 não muda o servidor; a única alteração fora de `public/` e `tests/web/` é o bloco do `eslint.config.js`.

## Assumptions & Open Questions

None.
