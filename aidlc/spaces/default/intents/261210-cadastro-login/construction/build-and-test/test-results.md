# Resultados do build e dos testes

Data: 2026-12-11, em Windows com Node.js v26.14.0.

## Build e conferências

| Comando | Resultado |
|---|---|
| `npm run build` | código de saída 0 |
| `npm run lint` | código de saída 0, sem avisos |

## Testes unitários

Os dois comandos de `construction/code-generation/unit-test-instructions.md` rodaram uma vez cada.

| Comando | Total | Passaram | Falharam | Ignorados |
|---|---|---|---|---|
| Backend: `node --import tsx --test` com os 11 arquivos | 92 em 12 suítes | 92 | 0 | 0 |
| Interface: `node --test` com os 11 arquivos de `tests/web/` | 78 em 15 suítes | 78 | 0 | 0 |

- O teste de NFR1 mediu um hash real abaixo de 1 s, com m=19456, t=2, p=1 e salt de 16 bytes.
- Não há meta de cobertura (prática da equipe), então nenhum relatório de cobertura foi gerado.

## Verificações por HTTP (FR9.6)

Foram feitas com um roteiro temporário em Node (`fetch`), no lugar de `curl`, contra o servidor rodando com `npm run dev`. O roteiro foi apagado depois. **80 de 80 verificações passaram.**

| Grupo | Verificações | Resultado |
|---|---|---|
| Rotas antigas | as 6 rotas por UUID e as listas públicas dão 404 `NOT_FOUND` | OK |
| Início vazio | login com servidor recém-iniciado dá 401 | OK |
| Cadastro | 201 sem senha, hash, UUID nem `Set-Cookie`; número de 8 dígitos e agência `000-1`; 400 `INVALID_PASSWORD`, 400 `PASSWORD_MISMATCH`, campo `agency` recusado com 400 `VALIDATION_ERROR` | OK |
| Login | três falhas (formato, número inexistente, senha errada) com status e corpo idênticos e `no-store`; sucesso 200 com `no-store`; `Set-Cookie` com `HttpOnly`, `SameSite=Strict` e `Path=/`, sem `Secure` e sem `Max-Age`; identificador de 43 caracteres | OK |
| NFR7 | `POST /accounts`, `POST /session` e `POST /transfers`, este com sessão válida, sem `Content-Type`, com `text/plain` e com `application/x-www-form-urlencoded`: 400 `INVALID_JSON`, sem mudar saldo | OK (9 casos) |
| Sem sessão | as 7 rotas autenticadas sem cookie, com cookie inválido e com cookie `sb_session` duplicado: 401 `UNAUTHENTICATED`, `Cache-Control: no-store` e cookie apagado (`Max-Age=0`) | OK (21 casos) |
| Busca de destino | 200 só com titular, agência e número; 400 `INVALID_ACCOUNT_NUMBER`; 422 `SAME_ACCOUNT`; 404 `DESTINATION_UNAVAILABLE` com corpo idêntico para inexistente e encerrado | OK |
| Transferência | 400 sem `Idempotency-Key` com `no-store`; campo de origem recusado; 201 com `TransferView` sem UUID de conta; reenvio idempotente devolve a mesma transferência e não debita de novo; 409 com dados diferentes; mesma chave em outra conta é chave nova; 422 `INSUFFICIENT_BALANCE` com `no-store`; destino encerrado e inexistente com corpo idêntico | OK |
| Extrato e isolamento | extrato só da conta da sessão; detalhe de transferência alheia igual ao de inexistente (404); id mal formado dá 400 `INVALID_ID` com `no-store` | OK |
| Encerramento | 422 `BALANCE_NOT_ZERO` com `no-store`; encerramento com saldo zero ignora o corpo enviado; sessão continua em modo somente leitura; 409 ao repetir; 422 `ACCOUNT_CLOSED` ao transferir; conta encerrada consegue entrar | OK |
| Sessão única | novo login de C invalida a sessão anterior de C; login de B com o cookie de A apaga a sessão de A e a anterior de B | OK |
| Sair | `DELETE /session` 204 com `no-store` e cookie apagado; o cookie reaproveitado depois dá 401 | OK |

- `Cache-Control: no-store` foi conferido em respostas de sucesso e de erro de todas as rotas autenticadas e do login (respostas 200, 201, 204, 400, 401, 404, 409 e 422).
- `POST /accounts` não leva `no-store`. A pessoa aceitou isso como intencional na aprovação da Geração de Código.
- Sessão expirada: o relógio simulado dos testes de `session-service` cobre os limites de 15 minutos e 8 horas. A verificação por HTTP não espera 15 minutos reais.

## Linhas de log (NFR5)

As linhas que o servidor gravou durante as verificações por HTTP foram conferidas contra `observability-design.md`:
- `Login recusado {"code":...}` e `Cadastro recusado {"code":...}`, só com `code`;
- `Transferência recusada {"code":...,"amountCents":...}`, inclusive com `amountCents` igual a `null` quando o corpo não chegou;
- `Transferência concluída {"id":...,"amountCents":...}`, sem UUID de conta;
- `Encerramento recusado { code: ... }`.

Nenhuma linha trouxe senha, hash, identificador de sessão, `Idempotency-Key`, número de conta nem UUID de conta.

## Roteiro de concorrência (FR9.3)

`npm run check:concurrency` rodou contra o servidor:
- soma dos saldos 300000 antes e 300000 depois;
- nenhum saldo negativo;
- 100 de 100 respostas 201 e 100 transferências novas no extrato;
- tempo total de 37 ms.

## Reinício (FR1.2)

- Uma conta criada antes do reinício (número 94840873) recebeu 401 `INVALID_CREDENTIALS` no login depois de reiniciar o servidor.
- O servidor voltou a subir vazio.

## Falha de inicialização (R-01 da revisão da Geração de Código)

- **Como foi feita:** o servidor subiu com um módulo temporário carregado antes dele, que faz o `argon2.hash` lançar um erro. A mensagem do erro trazia uma senha e um hash fictícios.
- **Saída do processo:** saiu com **código 1**, sem a linha "Servidor escutando".
- **O que o console gravou:** uma única linha `Erro interno {"code":"INTERNAL_ERROR","name":"Error","frames":[...]}`, só com as linhas `at ...` da pilha. A senha, o hash e a mensagem não apareceram.
- O módulo temporário foi apagado.

## OpenAPI (R-02 da revisão da Geração de Código)

- **Como foi conferido:** `docs/openapi.yaml` foi lido com o analisador de YAML que o Prettier já traz, por um roteiro temporário, sem dependência nova. **65 de 65 conferências passaram.**
- **O que passou:**
  - `openapi: 3.1.0` e versão 2.0.0;
  - as 74 `$ref` locais resolvem;
  - as 9 operações existem e as rotas antigas não aparecem;
  - todas as respostas (200, 201, 204, 400, 401, 404, 409, 422 e 500) das 8 operações do login e das rotas autenticadas declaram `Cache-Control` `no-store`;
  - as 7 rotas autenticadas exigem `sessionCookie`;
  - os 6 códigos novos estão no `enum` de `Error`, e `ACCOUNT_NOT_FOUND` saiu.
- **O que ficou de fora:** a validação completa contra o esquema oficial do OpenAPI 3.1, porque ela exige instalar um validador (por exemplo `@redocly/cli`), que o plano não previa.

## Navegador (Edge headless, motor Chromium real)

Rodou com um roteiro temporário controlando o Microsoft Edge headless pelo protocolo de depuração, contra `http://127.0.0.1:3000/`. **51 de 51 verificações passaram.** O roteiro e o perfil temporário foram apagados. As capturas de tela ficaram em `construction/build-and-test/screenshots/`, para o login, o menu e a revisão em 320 e 1280 px.

| Grupo | Verificações | Resultado |
|---|---|---|
| Login | é a tela inicial; agência `000-1` e o link "Não tem conta? Criar conta"; botão de mostrar e ocultar senha troca o `type` e o `aria-pressed` | OK |
| Cadastro | agência e data como informação; popups de senha fora do formato e de confirmação diferente com o foco de volta ao campo certo; número de 8 dígitos e agência mostrados depois do cadastro, de volta ao login; campos de senha limpos | OK |
| Login com falha e com sucesso | popup com "Número da conta ou senha inválidos."; menu com a conta da sessão; senha limpa; nada em `localStorage`, `sessionStorage` ou `document.cookie`; menu sem "Criar conta" | OK |
| Saldo e transferência | saldo da conta da sessão; origem fixa; revisão com titular, agência, número e valor; "Cancelar" volta sem mudar o saldo; "Confirmar" mostra o comprovante e debita uma vez | OK |
| Erros da transferência | mesmo destino, destino inexistente e destino encerrado com a mensagem certa e foco no destino; saldo insuficiente com foco no valor | OK |
| Extrato | mostra a transferência pelo nome e número, sem UUID | OK |
| Sessão terminada | saída em outra aba e depois uma ação: volta ao login com "Sua sessão terminou. Entre de novo." | OK |
| Encerramento | só a conta da sessão; confirmação antes; depois, menu só com saldo, extrato e sair; "Sair" volta ao login | OK |
| Visual | sem rolagem horizontal a 320, 768 e 1280 px no login, cadastro, menu e revisão; alvos de pelo menos 48 px no login, cadastro e menu; anel de foco `solid 3px rgb(255, 183, 3)` ao navegar pelo teclado; transições desligadas com `prefers-reduced-motion: reduce` | OK |

- **Contraste da regra nova `#login-notice`:** usa o par já existente `--sb-on-mint` (#064e3b) sobre `--sb-mint-soft` (#dcf7ee). A razão calculada é de cerca de 8,6:1, acima do AA (4,5:1). As outras cores não mudaram.

## Falhas

Nenhuma falha de build, de teste ou de verificação.
