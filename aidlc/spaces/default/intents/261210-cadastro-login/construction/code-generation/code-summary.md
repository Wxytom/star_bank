# Resumo do código: cadastro, login e sessão

Os 12 passos do plano aprovado foram construídos. Nada foi commitado nem enviado.

## Dependência

- `argon2` ^0.45.2 em `dependencies` (`package.json` e `package-lock.json`). Instalou e carregou no Node.js 22.
- O `npm install` avisou que `esbuild` e `argon2` têm scripts de instalação fora de `allowScripts`. O binário funcionou e nenhuma configuração do npm foi alterada.

## Arquivos

**Removidos:** `src/models/seed-accounts.ts`, `src/controllers/account-controller.ts`, `src/controllers/history-controller.ts`, `src/controllers/account-closing-controller.ts`.

**Novos no backend:**
- `src/services/password-hasher.ts`, `src/services/session-service.ts`, `src/services/auth-service.ts`;
- `src/http/session-middleware.ts`;
- `src/controllers/session-controller.ts`, `src/controllers/me-controller.ts`;
- `src/routes/session-routes.ts`.

**Alterados no backend:**
- `src/models/account.ts`, `src/models/idempotency-record.ts`, `src/errors/domain-error.ts`;
- `src/services/account-service.ts`, `account-creation-service.ts`, `account-closing-service.ts`, `transfer-service.ts`, `history-service.ts`, `logger.ts`;
- `src/http/shared.ts`;
- `src/controllers/account-creation-controller.ts`, `transfer-controller.ts`;
- `src/routes/core-routes.ts`, `account-routes.ts`, `history-routes.ts`;
- `src/app.ts`, `src/server.ts`.

**Testes do backend:** novos `password-hasher.test.ts`, `session-service.test.ts`, `auth-service.test.ts`, `src/http/session-middleware.test.ts`, `src/http/shared.test.ts`, `src/app.test.ts`. Os 5 testes atuais passaram a criar os próprios dados.

**Interface:** novo `public/password-rules.js`. Alterados `public/index.html`, `app.js`, `api-client.js`, `error-dialogs.js`, `transfer-accounts.js`, `account-status.js`, `account-labels.js`, `atm-format.js` e `styles.css` (só a regra `#login-notice`).

**Testes da interface:** novo `tests/web/password-rules.test.js`. Alterados `error-dialogs.test.js`, `markup-integration.test.js`, `transfer-accounts.test.js`, `account-status.test.js`, `atm-format.test.js`, `account-labels.test.js`.

**Roteiro e documentação:** `scripts/concurrency-check.ts`, `docs/openapi.yaml` (versão 2.0.0, `NoStore` em todas as respostas do login e das rotas autenticadas), `README.md` (pedido em FR9.2).

## Decisões de implementação

- **`POST /transfers`:** campos do corpo, depois a `Idempotency-Key`, depois a revalidação da sessão sem renovar, depois `transfer()`. A revalidação, `transfer()` e a resposta rodam num único bloco síncrono, sem `await`.
- **Log de erro 500:** tira a mensagem inteira da pilha antes de filtrar as linhas `at ...`, para que uma mensagem que imite uma linha de pilha não vaze.
- **Pontos injetáveis para os testes:** relógio e gerador de sessão, sorteador do número da conta e verificador de senha (`setPasswordVerifier` em `auth-service`).
- **Encerramento com sucesso:** não gera mais log, porque a linha antiga levava o UUID. As recusas registram só `code`.
- **Código sem uso removido:** `listAccounts`, a rota pública de transferências e `ACCOUNT_NOT_FOUND`.
- **Abertura da página:** a interface chama `GET /me`. Com um cookie válido, vai direto ao menu. Sem sessão, fica no login sem mensagem.
- **`api-client.js`:** trata a 204 de `DELETE /session` como sucesso e separa a 401 `UNAUTHENTICATED` da 401 `INVALID_CREDENTIALS` do login.
- **`transfer-attempt.js`:** não mudou. A interface usa o número da conta da sessão só para decidir quando reaproveitar a chave. O corpo do pedido nunca leva a origem.
- **`accountLabels`:** ficou sem uso na interface. Foi mantido com o seu teste, e `accountLine` foi acrescentado.
- **README:** a última linha do arquivo era um `# star_bank` solto, gravado em UTF-16. Ela saiu na reescrita.

## Testes

| Execução | Resultado |
|---|---|
| Base do backend, antes das mudanças (5 arquivos) | 27 de 27 passaram |
| Base da interface, antes das mudanças (10 arquivos) | 60 de 60 passaram |
| Backend final (11 arquivos, comando de `unit-test-instructions.md`) | 92 de 92 passaram, em 12 suítes |
| Interface final (11 arquivos) | 78 de 78 passaram, em 15 suítes |
| `npm run build` | código de saída 0 |
| `npm run lint` | código de saída 0, sem avisos |

- O teste de NFR1 confere os parâmetros reais do hash (m=19456, t=2, p=1, salt de 16 bytes) e um tempo abaixo de 1 s. Nenhum valor foi relaxado.
- **Verificação rápida feita pelo desenvolvedor**, com o servidor na porta 3917:
  - `npm run check:concurrency` manteve a soma em 300000 e não deixou saldo negativo. As 100 respostas foram 201, com 100 transferências novas;
  - `GET /me` sem cookie deu 401 com `Cache-Control: no-store` e o cookie apagado;
  - `GET /accounts` deu 404.

## Testes não executados nesta etapa

- **Ficam para o Build and Test**, como passos manuais previstos no plano:
  - a lista completa de curl de FR9.6, com todas as rotas sem cookie, com cookie inválido, com sessão de outra conta e com `Content-Type` errado;
  - a conferência de que reiniciar o servidor apaga os dados;
  - a passada no navegador com Edge headless;
  - a revisão das linhas de log contra `observability-design.md`.
- **Não escritos:**
  - um teste da falha de inicialização em `src/server.ts` (o processo sai com código diferente de zero quando `initPasswordHasher` falha). Ele exigiria subir o processo, o que vai além de um teste unitário;
  - testes automatizados de DOM dos fluxos de `app.js`, porque a prática da equipe não usa navegador em teste unitário. A marcação está coberta por `markup-integration.test.js`.
- `docs/openapi.yaml` foi lido só pelo Prettier, sem um validador de OpenAPI. A conferência fica para o Build and Test.

## Desvios do plano

Nenhum desvio no escopo. O item "Visual mantido" foi marcado porque os estilos atuais foram reaproveitados. A confirmação visual fica para o Build and Test.
